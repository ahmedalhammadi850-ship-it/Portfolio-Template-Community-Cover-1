import type { Express, Request, Response, NextFunction } from "express";
import { type Server } from "http";
import { storage } from "./storage";
import { insertProjectSchema, insertContactSchema } from "@shared/schema";

const ADMIN_KEY = process.env.ADMIN_KEY || "admin2024";

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const key = req.headers["x-admin-key"];
  if (key !== ADMIN_KEY) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

async function fireN8nWebhook(contact: {
  name: string;
  email: string;
  message: string;
  id: number;
  createdAt: Date | null;
}) {
  try {
    const webhookUrl = await storage.getSetting("n8n_webhook_url");
    if (!webhookUrl) return { fired: false, reason: "No webhook URL configured" };

    const payload = {
      event: "new_contact",
      timestamp: new Date().toISOString(),
      data: {
        id: contact.id,
        name: contact.name,
        email: contact.email,
        message: contact.message,
        receivedAt: contact.createdAt,
        portfolio: "Ahmed Al-Hammadi",
      },
    };

    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });

    return { fired: true, status: res.status, ok: res.ok };
  } catch (err: any) {
    console.error("[n8n webhook]", err?.message);
    return { fired: false, reason: err?.message };
  }
}

async function seedProjects() {
  const existing = await storage.getProjects();
  if (existing.length > 0) return;

  const samples = [
    {
      title: "E-Commerce Platform",
      titleAr: "منصة التجارة الإلكترونية",
      description:
        "A full-stack e-commerce solution with React frontend, Node.js backend, and MySQL database. Features include product management, cart system, and Stripe payment integration.",
      descriptionAr:
        "حل متكامل للتجارة الإلكترونية يتضمن واجهة React وخادم Node.js وقاعدة بيانات MySQL. يشمل إدارة المنتجات وسلة التسوق وتكامل Stripe للدفع.",
      techStack: ["React", "Node.js", "MySQL", "Stripe", "Tailwind CSS"],
      imageUrl: null,
      projectUrl: null,
      githubUrl: "https://github.com",
    },
    {
      title: "Real-time Chat Application",
      titleAr: "تطبيق الدردشة الفورية",
      description:
        "A real-time messaging app built with WebSockets. Supports user authentication, group chats, private messaging, and media sharing.",
      descriptionAr:
        "تطبيق مراسلة فوري مبني باستخدام WebSockets. يدعم مصادقة المستخدم والدردشة الجماعية والرسائل الخاصة ومشاركة الوسائط.",
      techStack: ["React", "WebSocket", "Node.js", "MongoDB"],
      imageUrl: null,
      projectUrl: null,
      githubUrl: "https://github.com",
    },
    {
      title: "Portfolio & Admin Dashboard",
      titleAr: "المحفظة ولوحة التحكم",
      description:
        "A bilingual Arabic/English portfolio with an admin dashboard. Features project management, contact form submissions, and a cyber dark UI design.",
      descriptionAr:
        "محفظة ثنائية اللغة عربي/إنجليزي مع لوحة تحكم. تتضمن إدارة المشاريع ونماذج الاتصال وتصميم واجهة داكن.",
      techStack: ["React", "TypeScript", "Express", "PostgreSQL", "Tailwind CSS"],
      imageUrl: null,
      projectUrl: null,
      githubUrl: "https://github.com",
    },
    {
      title: "Task Management System",
      titleAr: "نظام إدارة المهام",
      description:
        "A collaborative project management tool with drag-and-drop kanban boards, task assignments, deadlines, and real-time collaboration features.",
      descriptionAr:
        "أداة إدارة مشاريع تعاونية مع لوحات كانبان بالسحب والإفلات، وتعيين المهام، والمواعيد النهائية، وميزات التعاون الفوري.",
      techStack: ["React", "Redux", "Node.js", "PostgreSQL"],
      imageUrl: null,
      projectUrl: null,
      githubUrl: "https://github.com",
    },
  ];

  for (const project of samples) {
    await storage.insertProject(project);
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await seedProjects();

  // ── PROJECTS ──
  app.get("/api/projects", async (_req, res) => {
    try {
      res.json(await storage.getProjects());
    } catch {
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.post("/api/projects", requireAdmin, async (req, res) => {
    const parsed = insertProjectSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ message: "Invalid data", errors: parsed.error.flatten() });
    try {
      res.status(201).json(await storage.insertProject(parsed.data));
    } catch {
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  app.delete("/api/projects/:id", requireAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    try {
      await storage.deleteProject(id);
      res.status(204).send();
    } catch {
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // ── CONTACTS ──
  app.post("/api/contacts", async (req, res) => {
    const parsed = insertContactSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ message: "Invalid data", errors: parsed.error.flatten() });
    try {
      const contact = await storage.insertContact(parsed.data);
      // Fire n8n webhook asynchronously — don't block response
      fireN8nWebhook(contact).catch(() => {});
      res.status(201).json(contact);
    } catch {
      res.status(500).json({ message: "Failed to save contact" });
    }
  });

  app.get("/api/contacts", requireAdmin, async (_req, res) => {
    try {
      res.json(await storage.getContacts());
    } catch {
      res.status(500).json({ message: "Failed to fetch contacts" });
    }
  });

  // ── SETTINGS (n8n + other automation) ──
  app.get("/api/settings", requireAdmin, async (_req, res) => {
    try {
      const all = await storage.getAllSettings();
      const obj: Record<string, string> = {};
      for (const s of all) obj[s.key] = s.value;
      res.json(obj);
    } catch {
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.post("/api/settings", requireAdmin, async (req, res) => {
    const { key, value } = req.body;
    if (typeof key !== "string" || typeof value !== "string")
      return res.status(400).json({ message: "key and value required" });
    try {
      await storage.setSetting(key, value);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ message: "Failed to save setting" });
    }
  });

  // Test n8n webhook — sends a test payload
  app.post("/api/settings/test-webhook", requireAdmin, async (_req, res) => {
    const result = await fireN8nWebhook({
      id: 0,
      name: "Test User",
      email: "test@example.com",
      message: "This is a test ping from Ahmed's portfolio admin panel.",
      createdAt: new Date(),
    });
    res.json(result);
  });

  return httpServer;
}
