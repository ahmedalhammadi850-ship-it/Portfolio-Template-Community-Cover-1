import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import type { Project } from "@shared/schema";

const EN = {
  nav: {
    home: "Home", about: "About", projects: "Projects", contact: "Contact", admin: "Admin",
  },
  hero: {
    greeting: "Hello, I'm",
    name: "Ahmed Al-Hammadi",
    role: "Web Developer & Designer",
    sub: "Building modern, fast, and beautiful web experiences with clean code and thoughtful design.",
    cta1: "View Projects", cta2: "Contact Me",
  },
  about: {
    title: "About Me",
    body: "I'm a passionate web developer and designer with expertise in building full-stack applications. I specialize in React, Node.js, and database-driven solutions. I love turning complex ideas into elegant, user-friendly interfaces.",
    skills: "Tech Stack",
  },
  projects: { title: "My Projects", sub: "A showcase of work built with modern technologies." },
  contact: {
    title: "Get In Touch",
    sub: "Have a project in mind? Let's work together.",
    name: "Your Name", email: "Your Email", message: "Your Message",
    send: "Send Message", sending: "Sending...", sent: "Message Sent!",
    errorName: "Name is required", errorEmail: "Valid email is required", errorMsg: "Message is required",
  },
  footer: { rights: "All rights reserved." },
};

const AR = {
  nav: {
    home: "الرئيسية", about: "عني", projects: "المشاريع", contact: "اتصل بي", admin: "الإدارة",
  },
  hero: {
    greeting: "مرحباً، أنا",
    name: "أحمد الحمادي",
    role: "مطور ومصمم ويب",
    sub: "أبني تجارب ويب حديثة وسريعة وجميلة بكود نظيف وتصميم مدروس.",
    cta1: "عرض المشاريع", cta2: "تواصل معي",
  },
  about: {
    title: "عني",
    body: "أنا مطور ويب ومصمم شغوف بخبرة في بناء تطبيقات متكاملة. أتخصص في React وNode.js والحلول المبنية على قواعد البيانات. أحب تحويل الأفكار المعقدة إلى واجهات أنيقة وسهلة الاستخدام.",
    skills: "التقنيات المستخدمة",
  },
  projects: { title: "مشاريعي", sub: "عرض للأعمال المبنية بتقنيات حديثة." },
  contact: {
    title: "تواصل معي",
    sub: "هل لديك مشروع في ذهنك؟ لنعمل معاً.",
    name: "اسمك", email: "بريدك الإلكتروني", message: "رسالتك",
    send: "إرسال الرسالة", sending: "جارٍ الإرسال...", sent: "تم الإرسال!",
    errorName: "الاسم مطلوب", errorEmail: "البريد الإلكتروني غير صحيح", errorMsg: "الرسالة مطلوبة",
  },
  footer: { rights: "جميع الحقوق محفوظة." },
};

const SKILLS = [
  "React", "TypeScript", "Node.js", "Express", "MySQL",
  "PostgreSQL", "Tailwind CSS", "REST APIs", "Git", "Figma",
];

const NAV_LINKS = [
  { id: "home", href: "#hero" },
  { id: "about", href: "#about" },
  { id: "projects", href: "#projects" },
  { id: "contact", href: "#contact" },
];

export default function Home() {
  const [lang, setLang] = useState<"en" | "ar">("en");
  const t = lang === "en" ? EN : AR;
  const isAr = lang === "ar";
  const { toast } = useToast();

  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const { data: projects = [], isLoading: loadingProjects } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const contactMutation = useMutation({
    mutationFn: (data: { name: string; email: string; message: string }) =>
      apiRequest("POST", "/api/contacts", data),
    onSuccess: () => {
      setSubmitted(true);
      setForm({ name: "", email: "", message: "" });
      toast({ title: t.contact.sent, description: isAr ? "شكراً لتواصلك!" : "Thanks for reaching out!" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to send message. Please try again.", variant: "destructive" });
    },
  });

  function validateForm() {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = t.contact.errorName;
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errs.email = t.contact.errorEmail;
    if (!form.message.trim()) errs.message = t.contact.errorMsg;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateForm()) return;
    contactMutation.mutate(form);
  }

  function scrollTo(id: string) {
    document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="min-h-screen bg-[#070711] text-white overflow-x-hidden"
      style={{ fontFamily: isAr ? "'Cairo', sans-serif" : "'Oxanium', sans-serif" }}
    >
      {/* ── NAV ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[rgba(0,212,255,0.1)] bg-[rgba(7,7,17,0.85)] backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <span
            data-testid="nav-logo"
            className="gradient-text font-bold text-xl tracking-widest cursor-pointer"
            onClick={() => scrollTo("#hero")}
          >
            AH<span className="text-[#00d4ff]">.</span>
          </span>

          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((l) => (
              <button
                key={l.id}
                data-testid={`nav-${l.id}`}
                onClick={() => scrollTo(l.href)}
                className="nav-link bg-transparent border-none cursor-pointer"
              >
                {t.nav[l.id as keyof typeof t.nav]}
              </button>
            ))}
            <Link href="/admin">
              <span data-testid="nav-admin" className="nav-link cursor-pointer text-[rgba(139,92,246,0.8)] hover:text-[#8b5cf6]">
                {t.nav.admin}
              </span>
            </Link>
          </div>

          <button
            data-testid="lang-toggle"
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
            className="cyber-btn px-4 py-1.5 rounded-full text-sm font-semibold border border-[rgba(0,212,255,0.4)] text-[#00d4ff] hover:bg-[rgba(0,212,255,0.1)] transition-all"
          >
            {lang === "en" ? "عربي" : "English"}
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section
        id="hero"
        className="relative min-h-screen flex items-center justify-center hero-gradient grid-bg"
      >
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[rgba(0,212,255,0.04)] blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-[rgba(139,92,246,0.05)] blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        </div>

        <div className="relative max-w-6xl mx-auto px-6 py-32 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[rgba(0,212,255,0.3)] bg-[rgba(0,212,255,0.06)] text-[#00d4ff] text-sm mb-8 font-mono">
            <span className="w-2 h-2 rounded-full bg-[#00d4ff] animate-pulse" />
            {isAr ? "متاح للعمل" : "Available for work"}
          </div>

          <p className="text-[rgba(255,255,255,0.55)] text-lg mb-3 tracking-widest uppercase font-light">
            {t.hero.greeting}
          </p>

          <h1 data-testid="hero-name" className="text-5xl md:text-7xl font-extrabold mb-2 glow-text text-[#00d4ff] tracking-tight leading-tight">
            {lang === "en" ? "Ahmed" : "أحمد"}
          </h1>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-white tracking-tight">
            {lang === "en" ? "Al-Hammadi" : "الحمادي"}
          </h1>

          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#00d4ff]" />
            <p data-testid="hero-role" className="gradient-text text-xl md:text-2xl font-semibold">
              {t.hero.role}
            </p>
            <div className="h-px w-12 bg-gradient-to-l from-transparent to-[#00d4ff]" />
          </div>

          <p className="text-[rgba(255,255,255,0.5)] text-base md:text-lg max-w-xl mx-auto mb-10 leading-relaxed">
            {t.hero.sub}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
            <button
              data-testid="hero-cta-projects"
              onClick={() => scrollTo("#projects")}
              className="cyber-btn px-8 py-3 rounded-lg font-semibold bg-[#00d4ff] text-[#070711] hover:bg-[rgba(0,212,255,0.85)] transition-all glow-border"
            >
              {t.hero.cta1}
            </button>
            <button
              data-testid="hero-cta-contact"
              onClick={() => scrollTo("#contact")}
              className="cyber-btn px-8 py-3 rounded-lg font-semibold border border-[rgba(0,212,255,0.4)] text-[#00d4ff] hover:bg-[rgba(0,212,255,0.08)] transition-all"
            >
              {t.hero.cta2}
            </button>
          </div>

          <div className="flex items-center justify-center gap-6 text-sm text-[rgba(255,255,255,0.4)] font-mono">
            <a href="mailto:devahmedabduallah@gmail.com" data-testid="hero-email" className="hover:text-[#00d4ff] transition-colors flex items-center gap-2">
              <span className="text-[#00d4ff]">✉</span> devahmedabduallah@gmail.com
            </a>
            <span className="hidden md:block text-[rgba(255,255,255,0.15)]">|</span>
            <a href="tel:770722520" data-testid="hero-phone" className="hover:text-[#00d4ff] transition-colors flex items-center gap-2">
              <span className="text-[#00d4ff]">☎</span> 770722520
            </a>
          </div>
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
          <div className="w-px h-10 bg-gradient-to-b from-transparent to-[#00d4ff]" />
          <div className="w-1.5 h-1.5 rounded-full bg-[#00d4ff]" />
        </div>
      </section>

      <div className="section-divider" />

      {/* ── ABOUT ── */}
      <section id="about" className="py-24 max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-[#00d4ff] text-sm font-mono uppercase tracking-widest mb-3">// about_me</p>
            <h2 data-testid="about-title" className="section-title mb-6">{t.about.title}</h2>
            <p className="text-[rgba(255,255,255,0.6)] leading-relaxed text-lg mb-6">{t.about.body}</p>
            <div className="flex flex-wrap gap-2 text-sm text-[rgba(255,255,255,0.5)] font-mono">
              <span>📧 devahmedabduallah@gmail.com</span>
            </div>
          </div>

          <div>
            <p className="text-[#8b5cf6] text-sm font-mono uppercase tracking-widest mb-4">// {t.about.skills}</p>
            <div className="grid grid-cols-2 gap-3">
              {SKILLS.map((skill) => (
                <div
                  key={skill}
                  data-testid={`skill-${skill}`}
                  className="cyber-card rounded-lg px-4 py-3 flex items-center gap-3 group cursor-default"
                >
                  <span className="w-2 h-2 rounded-full bg-[#00d4ff] group-hover:shadow-[0_0_8px_#00d4ff] transition-shadow" />
                  <span className="font-medium text-sm">{skill}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ── PROJECTS ── */}
      <section id="projects" className="py-24 bg-[rgba(0,212,255,0.01)]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-[#00d4ff] text-sm font-mono uppercase tracking-widest mb-3">// my_projects</p>
            <h2 data-testid="projects-title" className="section-title mb-4">{t.projects.title}</h2>
            <p className="text-[rgba(255,255,255,0.45)] max-w-md mx-auto">{t.projects.sub}</p>
          </div>

          {loadingProjects ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="cyber-card rounded-xl p-6 h-52 animate-pulse bg-[rgba(255,255,255,0.02)]" />
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} isAr={isAr} />
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="section-divider" />

      {/* ── CONTACT ── */}
      <section id="contact" className="py-24 max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-[#00d4ff] text-sm font-mono uppercase tracking-widest mb-3">// contact</p>
            <h2 data-testid="contact-title" className="section-title mb-4">{t.contact.title}</h2>
            <p className="text-[rgba(255,255,255,0.45)]">{t.contact.sub}</p>
          </div>

          {submitted ? (
            <div className="cyber-card rounded-xl p-10 text-center glow-border">
              <div className="text-5xl mb-4">✅</div>
              <h3 className="text-xl font-bold text-[#00d4ff] mb-2">{t.contact.sent}</h3>
              <p className="text-[rgba(255,255,255,0.5)]">{isAr ? "سأتواصل معك قريباً!" : "I'll get back to you soon!"}</p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-6 text-sm text-[rgba(255,255,255,0.4)] hover:text-[#00d4ff] underline transition-colors"
              >
                {isAr ? "إرسال رسالة أخرى" : "Send another message"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="cyber-card rounded-xl p-8 space-y-5">
              <div>
                <label className="block text-sm text-[rgba(255,255,255,0.6)] mb-2 font-mono">{t.contact.name}</label>
                <input
                  data-testid="input-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={t.contact.name}
                  className="input-cyber w-full px-4 py-3 rounded-lg text-sm"
                />
                {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm text-[rgba(255,255,255,0.6)] mb-2 font-mono">{t.contact.email}</label>
                <input
                  data-testid="input-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder={t.contact.email}
                  className="input-cyber w-full px-4 py-3 rounded-lg text-sm"
                />
                {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-sm text-[rgba(255,255,255,0.6)] mb-2 font-mono">{t.contact.message}</label>
                <textarea
                  data-testid="input-message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder={t.contact.message}
                  className="input-cyber w-full px-4 py-3 rounded-lg text-sm resize-none"
                />
                {errors.message && <p className="text-red-400 text-xs mt-1">{errors.message}</p>}
              </div>

              <button
                data-testid="btn-send"
                type="submit"
                disabled={contactMutation.isPending}
                className="cyber-btn w-full py-3.5 rounded-lg font-semibold bg-[#00d4ff] text-[#070711] hover:bg-[rgba(0,212,255,0.85)] disabled:opacity-60 disabled:cursor-not-allowed transition-all glow-border"
              >
                {contactMutation.isPending ? t.contact.sending : t.contact.send}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-[rgba(0,212,255,0.1)] py-8 text-center text-sm text-[rgba(255,255,255,0.3)]">
        <p className="font-mono">
          © 2024 <span className="text-[#00d4ff]">Ahmed Al-Hammadi</span> · {t.footer.rights}
        </p>
      </footer>
    </div>
  );
}

function ProjectCard({ project, isAr }: { project: Project; isAr: boolean }) {
  const title = isAr && project.titleAr ? project.titleAr : project.title;
  const description = isAr && project.descriptionAr ? project.descriptionAr : project.description;

  return (
    <div
      data-testid={`project-card-${project.id}`}
      className="cyber-card rounded-xl p-6 flex flex-col gap-4"
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-lg font-bold text-white leading-snug">{title}</h3>
        <div className="flex gap-2 flex-shrink-0 mt-0.5">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`project-github-${project.id}`}
              className="text-[rgba(255,255,255,0.4)] hover:text-[#00d4ff] transition-colors text-lg"
              title="GitHub"
            >
              ⌥
            </a>
          )}
          {project.projectUrl && (
            <a
              href={project.projectUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`project-link-${project.id}`}
              className="text-[rgba(255,255,255,0.4)] hover:text-[#00d4ff] transition-colors text-lg"
              title="Live Demo"
            >
              ↗
            </a>
          )}
        </div>
      </div>

      <p className="text-[rgba(255,255,255,0.5)] text-sm leading-relaxed flex-1">{description}</p>

      <div className="flex flex-wrap gap-2">
        {(project.techStack || []).map((tech) => (
          <span key={tech} className="tech-tag">{tech}</span>
        ))}
      </div>
    </div>
  );
}
