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

  app.get("/api/projects", async (_req, res) => {
    try {
      const result = await storage.getProjects();
      res.json(result);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.post("/api/contacts", async (req, res) => {
    const parsed = insertContactSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid data", errors: parsed.error.flatten() });
    }
    try {
      const contact = await storage.insertContact(parsed.data);
      res.status(201).json(contact);
    } catch (err) {
      res.status(500).json({ message: "Failed to save contact" });
    }
  });

  app.get("/api/contacts", requireAdmin, async (_req, res) => {
    try {
      const result = await storage.getContacts();
      res.json(result);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch contacts" });
    }
  });

  app.post("/api/projects", requireAdmin, async (req, res) => {
    const parsed = insertProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid data", errors: parsed.error.flatten() });
    }
    try {
      const project = await storage.insertProject(parsed.data);
      res.status(201).json(project);
    } catch (err) {
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  app.delete("/api/projects/:id", requireAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    try {
      await storage.deleteProject(id);
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  return httpServer;
}
