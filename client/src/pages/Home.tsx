import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import type { Project } from "@shared/schema";

const T = {
  en: {
    nav: { about: "About", projects: "Projects", services: "Services", contact: "Contact", admin: "Admin" },
    hero: {
      tag: "Web Developer & Designer",
      h1a: "Making Complex",
      h1b: "Digital Products",
      sub: "Agency provides a full service range including technical skills, design, business understanding and aesthetics.",
      cta1: "View My Work", cta2: "Get In Touch",
    },
    stats: [
      { value: "5+", label: "Years of\nExperience" },
      { value: "73+", label: "Projects\nDone" },
      { value: "100%", label: "Client\nSatisfaction" },
      { value: "50+", label: "Happy\nClients" },
    ],
    services: {
      label: "What I Offer",
      title: "Full Service\nRange",
      items: [
        { n: "01", title: "Full-Stack Development", desc: "End-to-end web application development with modern frameworks and databases." },
        { n: "02", title: "UI/UX Design", desc: "Crafting intuitive, beautiful interfaces that users love to interact with." },
        { n: "03", title: "API & Backend Systems", desc: "Robust, scalable APIs and backend architecture built for performance." },
        { n: "04", title: "Database Architecture", desc: "Optimized MySQL & PostgreSQL database design and management." },
      ],
    },
    skills: {
      label: "My Skills",
      title: "Tech Stack I\nWork With",
    },
    projects: {
      label: "Latest Work",
      title: "Making Your Projects\nLook Awesome",
      sub: "A showcase of real-world projects built with modern technologies.",
      view: "View Project",
    },
    contact: {
      label: "Get In Touch",
      title: "Let's Work\nTogether",
      sub: "Have a project in mind? I'd love to hear about it. Send me a message and let's get started.",
      name: "Your name", email: "Email address", message: "Tell me about your project...",
      send: "Send Message", sending: "Sending...",
    },
    footer: { copy: "All rights reserved." },
  },
  ar: {
    nav: { about: "عني", projects: "المشاريع", services: "الخدمات", contact: "اتصل بي", admin: "الإدارة" },
    hero: {
      tag: "مطور ومصمم ويب",
      h1a: "نبني منتجات",
      h1b: "رقمية معقدة",
      sub: "أقدم خدمة متكاملة تشمل المهارات التقنية والتصميم وفهم الأعمال والجماليات.",
      cta1: "عرض أعمالي", cta2: "تواصل معي",
    },
    stats: [
      { value: "+5", label: "سنوات\nخبرة" },
      { value: "+73", label: "مشروع\nمنجز" },
      { value: "100%", label: "رضا\nالعملاء" },
      { value: "+50", label: "عميل\nسعيد" },
    ],
    services: {
      label: "ما أقدمه",
      title: "خدمات\nمتكاملة",
      items: [
        { n: "01", title: "تطوير متكامل", desc: "تطوير تطبيقات ويب متكاملة باستخدام أحدث الأطر والقواعد." },
        { n: "02", title: "تصميم واجهات", desc: "تصميم واجهات جميلة وبديهية يحبها المستخدمون." },
        { n: "03", title: "أنظمة API والخادم", desc: "واجهات برمجية قابلة للتوسع مبنية للأداء العالي." },
        { n: "04", title: "هندسة قواعد البيانات", desc: "تصميم وإدارة قواعد بيانات MySQL وPostgreSQL محسّنة." },
      ],
    },
    skills: {
      label: "مهاراتي",
      title: "التقنيات التي\nأعمل بها",
    },
    projects: {
      label: "أحدث الأعمال",
      title: "نجعل مشاريعك\nتبدو رائعة",
      sub: "عرض لمشاريع حقيقية مبنية بتقنيات حديثة.",
      view: "عرض المشروع",
    },
    contact: {
      label: "تواصل معي",
      title: "لنعمل\nمعاً",
      sub: "هل لديك مشروع في ذهنك؟ أحب سماعه. أرسل لي رسالة ولنبدأ.",
      name: "اسمك", email: "البريد الإلكتروني", message: "أخبرني عن مشروعك...",
      send: "إرسال الرسالة", sending: "جارٍ الإرسال...",
    },
    footer: { copy: "جميع الحقوق محفوظة." },
  },
};

const SKILLS = ["React", "TypeScript", "Node.js", "Express", "MySQL", "PostgreSQL", "Tailwind CSS", "REST APIs", "Git", "Figma", "Next.js", "MongoDB"];

const PROJECT_COLORS = [
  "bg-[#7C3AED]", "bg-[#F97316]", "bg-[#1C1A18]", "bg-[#F59E0B]",
];

function scrollTo(id: string) {
  document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });
}

export default function Home() {
  const [lang, setLang] = useState<"en" | "ar">("en");
  const t = T[lang];
  const isAr = lang === "ar";
  const { toast } = useToast();

  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const { data: projects = [], isLoading } = useQuery<Project[]>({ queryKey: ["/api/projects"] });

  const contactMut = useMutation({
    mutationFn: (d: typeof form) => apiRequest("POST", "/api/contacts", d),
    onSuccess: () => {
      setSent(true);
      setForm({ name: "", email: "", message: "" });
      toast({ title: isAr ? "تم الإرسال!" : "Message sent!", description: isAr ? "سأتواصل معك قريباً" : "I'll get back to you soon." });
    },
    onError: () => toast({ title: "Error", description: "Please try again.", variant: "destructive" }),
  });

  function validate() {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = isAr ? "الاسم مطلوب" : "Name required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = isAr ? "بريد غير صحيح" : "Valid email required";
    if (!form.message.trim()) e.message = isAr ? "الرسالة مطلوبة" : "Message required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (validate()) contactMut.mutate(form);
  }

  const dir = isAr ? "rtl" : "ltr";
  const fontFamily = isAr ? "'Cairo', sans-serif" : "'Plus Jakarta Sans', sans-serif";

  return (
    <div dir={dir} className="min-h-screen bg-[#F2F0EB] text-[#1C1A18]" style={{ fontFamily }}>

      {/* ── NAV ── */}
      <nav className="sticky top-0 z-50 bg-[#F2F0EB]/90 backdrop-blur-md border-b border-black/5">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <button onClick={() => scrollTo("#hero")} className="font-extrabold text-xl tracking-tight text-[#1C1A18]">
            Ahmed<span className="text-[#7C3AED]">.</span>
          </button>

          <div className="hidden md:flex items-center gap-7">
            {(["about","services","projects","contact"] as const).map((k) => (
              <button
                key={k}
                data-testid={`nav-${k}`}
                onClick={() => scrollTo(`#${k}`)}
                className="text-sm font-600 text-[#1C1A18]/60 hover:text-[#1C1A18] transition-colors capitalize"
              >
                {t.nav[k]}
              </button>
            ))}
            <Link href="/admin">
              <span data-testid="nav-admin" className="text-sm font-600 text-[#7C3AED]/70 hover:text-[#7C3AED] transition-colors cursor-pointer">
                {t.nav.admin}
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <button
              data-testid="lang-toggle"
              onClick={() => setLang(lang === "en" ? "ar" : "en")}
              className="pill pill-purple"
            >
              {lang === "en" ? "عربي" : "EN"}
            </button>
            <button onClick={() => scrollTo("#contact")} className="btn-primary !py-2 !px-5 !text-sm">
              {isAr ? "تواصل" : "Hire Me"}
            </button>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section id="hero" className="max-w-6xl mx-auto px-6 pt-16 pb-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div className={isAr ? "order-2" : ""}>
            <div className="pill pill-purple mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]" />
              {t.hero.tag}
            </div>

            <h1 data-testid="hero-name" className="font-extrabold text-[#1C1A18] leading-[1.08] tracking-tight mb-6" style={{ fontSize: "clamp(2.5rem, 6vw, 4rem)" }}>
              {t.hero.h1a}<br />
              <span className="text-[#7C3AED]">{t.hero.h1b}</span>
            </h1>

            <p className="text-[#1C1A18]/55 text-base leading-relaxed mb-8 max-w-sm">
              {t.hero.sub}
            </p>

            <div className="flex flex-wrap gap-3 mb-10">
              <button data-testid="hero-cta-projects" onClick={() => scrollTo("#projects")} className="btn-primary">
                {t.hero.cta1} <span>→</span>
              </button>
              <button data-testid="hero-cta-contact" onClick={() => scrollTo("#contact")} className="btn-outline">
                {t.hero.cta2}
              </button>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#1C1A18]/50 font-medium">
              <a href="mailto:devahmedabduallah@gmail.com" data-testid="hero-email" className="hover:text-[#7C3AED] transition-colors flex items-center gap-1.5">
                <span>✉</span> devahmedabduallah@gmail.com
              </a>
              <a href="tel:770722520" data-testid="hero-phone" className="hover:text-[#7C3AED] transition-colors flex items-center gap-1.5">
                <span>☎</span> 770722520
              </a>
            </div>
          </div>

          {/* Right — Avatar + floating chips */}
          <div className={`flex justify-center relative ${isAr ? "order-1" : ""}`}>
            <div className="avatar-blob animate-float">
              <span style={{ fontSize: "4.5rem" }}>👨‍💻</span>
            </div>
            {/* floating tags */}
            <div className="absolute top-4 right-4 agency-card shadow-lg px-4 py-2.5 animate-float-delay">
              <p className="text-xs font-bold text-[#7C3AED]">React / Node.js</p>
            </div>
            <div className="absolute bottom-8 left-2 agency-card shadow-lg px-4 py-2.5 animate-float">
              <p className="text-xs font-bold text-[#F97316]">Full Stack Dev ✓</p>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16">
          {t.stats.map((s) => (
            <div key={s.value} className="stat-card shadow-sm text-center py-6">
              <p className="text-3xl md:text-4xl font-extrabold text-[#7C3AED] mb-1">{s.value}</p>
              <p className="text-xs text-[#1C1A18]/50 font-semibold whitespace-pre-line leading-snug">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section id="services" className="bg-[#1C1A18] rounded-[2rem] mx-4 md:mx-8 py-20 px-6 md:px-16 mb-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-16 items-start">
          <div>
            <p className="text-[#7C3AED] text-xs font-bold uppercase tracking-widest mb-4">{t.services.label}</p>
            <h2 className="text-[#F2F0EB] font-extrabold leading-tight whitespace-pre-line tracking-tight mb-6" style={{ fontSize: "clamp(2rem, 4.5vw, 3rem)" }}>
              {t.services.title}
            </h2>
            <p className="text-[#F2F0EB]/45 text-sm leading-relaxed">
              {t.hero.sub}
            </p>
          </div>

          <div>
            {t.services.items.map((item, i) => (
              <div key={i} className="service-item border-[rgba(242,240,235,0.1)]">
                <div className="w-8 h-8 rounded-full bg-[rgba(124,58,237,0.15)] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-[#7C3AED] font-bold text-xs">{item.n}</span>
                </div>
                <div>
                  <h3 className="font-bold text-[#F2F0EB] text-base mb-0.5">{item.title}</h3>
                  <p className="text-[#F2F0EB]/45 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SKILLS ── */}
      <section id="about" className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <p className="section-label mb-3">{t.skills.label}</p>
          <h2 className="section-heading whitespace-pre-line">{t.skills.title}</h2>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {SKILLS.map((skill) => (
            <span key={skill} data-testid={`skill-${skill}`} className="tech-chip py-2.5 px-5 text-sm font-semibold hover:bg-white hover:shadow-md transition-all cursor-default rounded-xl">
              {skill}
            </span>
          ))}
        </div>
      </section>

      {/* ── PROJECTS ── */}
      <section id="projects" className="max-w-6xl mx-auto px-6 pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="section-label mb-3">{t.projects.label}</p>
            <h2 className="section-heading whitespace-pre-line">{t.projects.title}</h2>
          </div>
          <p className="text-[#1C1A18]/50 text-sm max-w-xs">{t.projects.sub}</p>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="agency-card h-56 animate-pulse bg-white/60" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {projects.map((p, i) => (
              <ProjectCard key={p.id} project={p} isAr={isAr} colorClass={PROJECT_COLORS[i % PROJECT_COLORS.length]} viewLabel={t.projects.view} />
            ))}
          </div>
        )}
      </section>

      {/* ── CONTACT ── */}
      <section id="contact" className="mx-4 md:mx-8 mb-8">
        <div className="bg-[#7C3AED] rounded-[2rem] px-6 md:px-16 py-20">
          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-16 items-start">
            {/* Left */}
            <div>
              <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-4">{t.contact.label}</p>
              <h2 className="text-white font-extrabold whitespace-pre-line leading-tight tracking-tight mb-6" style={{ fontSize: "clamp(2rem, 4.5vw, 3rem)" }}>
                {t.contact.title}
              </h2>
              <p className="text-white/60 text-sm leading-relaxed mb-8">{t.contact.sub}</p>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-lg">✉</div>
                  <div>
                    <p className="text-white/50 text-xs font-semibold uppercase">Email</p>
                    <p className="text-white font-semibold text-sm">devahmedabduallah@gmail.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-lg">☎</div>
                  <div>
                    <p className="text-white/50 text-xs font-semibold uppercase">Phone</p>
                    <p className="text-white font-semibold text-sm">770722520</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right — Form */}
            <div>
              {sent ? (
                <div className="bg-white rounded-2xl p-10 text-center">
                  <div className="text-5xl mb-4">🎉</div>
                  <h3 className="text-xl font-extrabold text-[#1C1A18] mb-2">{isAr ? "تم الإرسال!" : "Message Sent!"}</h3>
                  <p className="text-[#1C1A18]/50 text-sm mb-5">{isAr ? "سأتواصل معك قريباً" : "I'll get back to you soon."}</p>
                  <button onClick={() => setSent(false)} className="text-[#7C3AED] text-sm font-bold hover:underline">
                    {isAr ? "إرسال رسالة أخرى" : "Send another"}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <input
                      data-testid="input-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder={t.contact.name}
                      className="input-field bg-white"
                    />
                    {errors.name && <p className="text-yellow-200 text-xs mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <input
                      data-testid="input-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder={t.contact.email}
                      className="input-field bg-white"
                    />
                    {errors.email && <p className="text-yellow-200 text-xs mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <textarea
                      data-testid="input-message"
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder={t.contact.message}
                      className="input-field bg-white resize-none"
                    />
                    {errors.message && <p className="text-yellow-200 text-xs mt-1">{errors.message}</p>}
                  </div>
                  <button
                    data-testid="btn-send"
                    type="submit"
                    disabled={contactMut.isPending}
                    className="w-full py-4 rounded-2xl font-bold text-[#7C3AED] bg-white hover:bg-[#F2F0EB] disabled:opacity-60 transition-all text-sm"
                  >
                    {contactMut.isPending ? t.contact.sending : t.contact.send}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-[#1C1A18]/40">
        <p className="font-extrabold text-[#1C1A18] text-lg">
          Ahmed<span className="text-[#7C3AED]">.</span>
        </p>
        <p>© 2024 Ahmed Al-Hammadi · {t.footer.copy}</p>
        <div className="flex gap-4">
          <Link href="/admin"><span className="hover:text-[#7C3AED] cursor-pointer transition-colors">{t.nav.admin}</span></Link>
        </div>
      </footer>
    </div>
  );
}

function ProjectCard({
  project, isAr, colorClass, viewLabel,
}: {
  project: Project; isAr: boolean; colorClass: string; viewLabel: string;
}) {
  const title = isAr && project.titleAr ? project.titleAr : project.title;
  const description = isAr && project.descriptionAr ? project.descriptionAr : project.description;
  const isLight = colorClass === "bg-[#F59E0B]";

  return (
    <div
      data-testid={`project-card-${project.id}`}
      className={`${colorClass} rounded-2xl p-7 flex flex-col justify-between min-h-[220px] group transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl`}
    >
      <div>
        <div className="flex flex-wrap gap-1.5 mb-4">
          {(project.techStack || []).slice(0, 3).map((tech) => (
            <span
              key={tech}
              className={`text-xs font-bold px-3 py-1 rounded-full ${isLight ? "bg-black/10 text-[#1C1A18]" : "bg-white/15 text-white"}`}
            >
              {tech}
            </span>
          ))}
        </div>
        <h3 className={`text-xl font-extrabold leading-snug mb-2 ${isLight ? "text-[#1C1A18]" : "text-white"}`}>
          {title}
        </h3>
        <p className={`text-sm leading-relaxed line-clamp-2 ${isLight ? "text-[#1C1A18]/60" : "text-white/60"}`}>
          {description}
        </p>
      </div>

      <div className="flex items-center justify-between mt-5">
        <div className="flex gap-2">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`project-github-${project.id}`}
              className={`text-xs font-bold px-4 py-2 rounded-full border ${isLight ? "border-[#1C1A18]/20 text-[#1C1A18] hover:bg-black/10" : "border-white/30 text-white hover:bg-white/10"} transition-colors`}
            >
              GitHub ↗
            </a>
          )}
          {project.projectUrl && (
            <a
              href={project.projectUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`project-link-${project.id}`}
              className={`text-xs font-bold px-4 py-2 rounded-full ${isLight ? "bg-[#1C1A18] text-white" : "bg-white text-[#1C1A18]"} transition-colors`}
            >
              {viewLabel} ↗
            </a>
          )}
        </div>
        <span className={`text-2xl opacity-20 group-hover:opacity-40 transition-opacity ${isLight ? "" : ""}`}>⬡</span>
      </div>
    </div>
  );
}
