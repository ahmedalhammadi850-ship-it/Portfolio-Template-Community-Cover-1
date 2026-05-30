import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import type { Project, Contact } from "@shared/schema";

const ADMIN_KEY_STORAGE = "ah_admin_key";

export default function Admin() {
  const [key, setKey] = useState(() => localStorage.getItem(ADMIN_KEY_STORAGE) || "");
  const [keyInput, setKeyInput] = useState("");
  const [authed, setAuthed] = useState(() => !!localStorage.getItem(ADMIN_KEY_STORAGE));
  const [tab, setTab] = useState<"projects" | "contacts">("projects");
  const { toast } = useToast();

  function login(e: React.FormEvent) {
    e.preventDefault();
    localStorage.setItem(ADMIN_KEY_STORAGE, keyInput);
    setKey(keyInput);
    setAuthed(true);
  }

  function logout() {
    localStorage.removeItem(ADMIN_KEY_STORAGE);
    setKey("");
    setAuthed(false);
  }

  const headers = { "x-admin-key": key };

  const { data: projects = [], isLoading: loadingProjects, refetch: refetchProjects } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
    enabled: authed,
  });

  const { data: contacts = [], isLoading: loadingContacts } = useQuery<Contact[]>({
    queryKey: ["/api/contacts"],
    queryFn: () =>
      fetch("/api/contacts", { headers }).then((r) => {
        if (!r.ok) throw new Error("Unauthorized");
        return r.json();
      }),
    enabled: authed,
    retry: false,
  });

  const deleteProject = useMutation({
    mutationFn: (id: number) =>
      fetch(`/api/projects/${id}`, { method: "DELETE", headers }).then((r) => {
        if (!r.ok) throw new Error("Failed");
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({ title: "Project deleted" });
    },
    onError: () => toast({ title: "Error deleting project", variant: "destructive" }),
  });

  const [form, setForm] = useState({
    title: "", titleAr: "", description: "", descriptionAr: "",
    techStack: "", projectUrl: "", githubUrl: "",
  });

  const addProject = useMutation({
    mutationFn: () =>
      fetch("/api/projects", {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          titleAr: form.titleAr,
          description: form.description,
          descriptionAr: form.descriptionAr,
          techStack: form.techStack.split(",").map((s) => s.trim()).filter(Boolean),
          projectUrl: form.projectUrl || null,
          githubUrl: form.githubUrl || null,
          imageUrl: null,
        }),
      }).then((r) => {
        if (!r.ok) throw new Error("Failed");
        return r.json();
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      setForm({ title: "", titleAr: "", description: "", descriptionAr: "", techStack: "", projectUrl: "", githubUrl: "" });
      toast({ title: "Project added!" });
    },
    onError: () => toast({ title: "Error adding project", variant: "destructive" }),
  });

  if (!authed) {
    return (
      <div className="min-h-screen bg-[#070711] flex items-center justify-center grid-bg" style={{ fontFamily: "'Oxanium', sans-serif" }}>
        <div className="cyber-card rounded-2xl p-10 w-full max-w-md mx-4">
          <div className="text-center mb-8">
            <p className="gradient-text text-3xl font-extrabold tracking-widest mb-2">AH<span className="text-[#00d4ff]">.</span></p>
            <h1 className="text-xl font-bold text-white mb-1">Admin Access</h1>
            <p className="text-[rgba(255,255,255,0.4)] text-sm font-mono">Enter your admin key to continue</p>
          </div>
          <form onSubmit={login} className="space-y-4">
            <div>
              <label className="block text-sm text-[rgba(255,255,255,0.5)] mb-2 font-mono">Admin Key</label>
              <input
                data-testid="input-admin-key"
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="••••••••••"
                className="input-cyber w-full px-4 py-3 rounded-lg text-sm"
                autoFocus
              />
            </div>
            <button
              data-testid="btn-admin-login"
              type="submit"
              disabled={!keyInput}
              className="cyber-btn w-full py-3 rounded-lg font-semibold bg-[#00d4ff] text-[#070711] hover:bg-[rgba(0,212,255,0.85)] disabled:opacity-50 transition-all"
            >
              Access Dashboard
            </button>
          </form>
          <Link href="/">
            <p className="text-center mt-6 text-sm text-[rgba(255,255,255,0.3)] hover:text-[#00d4ff] cursor-pointer transition-colors">
              ← Back to Portfolio
            </p>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070711] text-white" style={{ fontFamily: "'Oxanium', sans-serif" }}>
      {/* Top Bar */}
      <header className="border-b border-[rgba(0,212,255,0.1)] bg-[rgba(7,7,17,0.9)] backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="gradient-text font-bold text-xl tracking-widest">AH<span className="text-[#00d4ff]">.</span></span>
            <span className="text-[rgba(255,255,255,0.2)]">/</span>
            <span className="text-[rgba(255,255,255,0.6)] text-sm font-mono">Admin Dashboard</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/">
              <span className="text-sm text-[rgba(255,255,255,0.4)] hover:text-[#00d4ff] cursor-pointer transition-colors font-mono">
                ← Portfolio
              </span>
            </Link>
            <button
              data-testid="btn-logout"
              onClick={logout}
              className="px-4 py-1.5 rounded-lg text-sm border border-[rgba(255,50,50,0.3)] text-[rgba(255,100,100,0.8)] hover:bg-[rgba(255,50,50,0.1)] transition-all font-mono"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Projects", value: projects.length, color: "#00d4ff" },
            { label: "Total Messages", value: contacts.length, color: "#8b5cf6" },
            { label: "Unread", value: contacts.length, color: "#f59e0b" },
            { label: "Status", value: "Live", color: "#10b981" },
          ].map((stat) => (
            <div key={stat.label} className="cyber-card rounded-xl p-5">
              <p className="text-xs text-[rgba(255,255,255,0.4)] font-mono uppercase tracking-wider mb-2">{stat.label}</p>
              <p className="text-3xl font-bold" style={{ color: stat.color, textShadow: `0 0 20px ${stat.color}60` }}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-[rgba(0,212,255,0.1)]">
          {(["projects", "contacts"] as const).map((t) => (
            <button
              key={t}
              data-testid={`tab-${t}`}
              onClick={() => setTab(t)}
              className={`px-6 py-3 font-mono text-sm capitalize transition-all border-b-2 -mb-px ${
                tab === t
                  ? "border-[#00d4ff] text-[#00d4ff]"
                  : "border-transparent text-[rgba(255,255,255,0.4)] hover:text-white"
              }`}
            >
              {t === "projects" ? `Projects (${projects.length})` : `Messages (${contacts.length})`}
            </button>
          ))}
        </div>

        {/* ── PROJECTS TAB ── */}
        {tab === "projects" && (
          <div className="space-y-6">
            {/* Add Project Form */}
            <div className="cyber-card rounded-xl p-6">
              <h2 className="text-lg font-bold text-[#00d4ff] mb-5 font-mono">+ Add New Project</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[rgba(255,255,255,0.5)] mb-1.5 font-mono">Title (English)</label>
                  <input
                    data-testid="input-project-title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Project title"
                    className="input-cyber w-full px-3 py-2.5 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[rgba(255,255,255,0.5)] mb-1.5 font-mono">Title (Arabic)</label>
                  <input
                    data-testid="input-project-title-ar"
                    value={form.titleAr}
                    onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
                    placeholder="عنوان المشروع"
                    dir="rtl"
                    className="input-cyber w-full px-3 py-2.5 rounded-lg text-sm"
                    style={{ fontFamily: "'Cairo', sans-serif" }}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs text-[rgba(255,255,255,0.5)] mb-1.5 font-mono">Description (English)</label>
                  <textarea
                    data-testid="input-project-desc"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Project description..."
                    rows={2}
                    className="input-cyber w-full px-3 py-2.5 rounded-lg text-sm resize-none"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs text-[rgba(255,255,255,0.5)] mb-1.5 font-mono">Description (Arabic)</label>
                  <textarea
                    data-testid="input-project-desc-ar"
                    value={form.descriptionAr}
                    onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })}
                    placeholder="وصف المشروع..."
                    rows={2}
                    dir="rtl"
                    className="input-cyber w-full px-3 py-2.5 rounded-lg text-sm resize-none"
                    style={{ fontFamily: "'Cairo', sans-serif" }}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[rgba(255,255,255,0.5)] mb-1.5 font-mono">Tech Stack (comma-separated)</label>
                  <input
                    data-testid="input-project-tech"
                    value={form.techStack}
                    onChange={(e) => setForm({ ...form, techStack: e.target.value })}
                    placeholder="React, Node.js, MySQL"
                    className="input-cyber w-full px-3 py-2.5 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[rgba(255,255,255,0.5)] mb-1.5 font-mono">GitHub URL (optional)</label>
                  <input
                    data-testid="input-project-github"
                    value={form.githubUrl}
                    onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                    placeholder="https://github.com/..."
                    className="input-cyber w-full px-3 py-2.5 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[rgba(255,255,255,0.5)] mb-1.5 font-mono">Live URL (optional)</label>
                  <input
                    data-testid="input-project-url"
                    value={form.projectUrl}
                    onChange={(e) => setForm({ ...form, projectUrl: e.target.value })}
                    placeholder="https://..."
                    className="input-cyber w-full px-3 py-2.5 rounded-lg text-sm"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    data-testid="btn-add-project"
                    onClick={() => addProject.mutate()}
                    disabled={addProject.isPending || !form.title || !form.description}
                    className="cyber-btn w-full py-2.5 rounded-lg font-semibold bg-[#00d4ff] text-[#070711] hover:bg-[rgba(0,212,255,0.85)] disabled:opacity-50 transition-all"
                  >
                    {addProject.isPending ? "Adding..." : "Add Project"}
                  </button>
                </div>
              </div>
            </div>

            {/* Projects List */}
            <div className="space-y-3">
              {loadingProjects ? (
                <div className="text-center py-10 text-[rgba(255,255,255,0.3)] font-mono">Loading projects...</div>
              ) : projects.length === 0 ? (
                <div className="text-center py-10 text-[rgba(255,255,255,0.3)] font-mono">No projects yet.</div>
              ) : (
                projects.map((project) => (
                  <div
                    key={project.id}
                    data-testid={`admin-project-${project.id}`}
                    className="cyber-card rounded-xl p-5 flex items-start justify-between gap-4"
                  >
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-white truncate">{project.title}</h3>
                      {project.titleAr && (
                        <p className="text-[rgba(255,255,255,0.4)] text-sm" style={{ fontFamily: "'Cairo', sans-serif" }}>
                          {project.titleAr}
                        </p>
                      )}
                      <p className="text-[rgba(255,255,255,0.45)] text-sm mt-1 line-clamp-2">{project.description}</p>
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {(project.techStack || []).map((tech) => (
                          <span key={tech} className="tech-tag">{tech}</span>
                        ))}
                      </div>
                    </div>
                    <button
                      data-testid={`btn-delete-project-${project.id}`}
                      onClick={() => {
                        if (confirm(`Delete "${project.title}"?`)) deleteProject.mutate(project.id);
                      }}
                      className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs border border-[rgba(255,50,50,0.3)] text-[rgba(255,100,100,0.8)] hover:bg-[rgba(255,50,50,0.15)] transition-all font-mono"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ── CONTACTS TAB ── */}
        {tab === "contacts" && (
          <div>
            {loadingContacts ? (
              <div className="text-center py-10 text-[rgba(255,255,255,0.3)] font-mono">Loading messages...</div>
            ) : contacts.length === 0 ? (
              <div className="cyber-card rounded-xl p-12 text-center">
                <p className="text-4xl mb-3">📭</p>
                <p className="text-[rgba(255,255,255,0.4)] font-mono">No messages yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {contacts.map((contact) => (
                  <div
                    key={contact.id}
                    data-testid={`contact-card-${contact.id}`}
                    className="cyber-card rounded-xl p-5"
                  >
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <p className="font-bold text-white">{contact.name}</p>
                        <a
                          href={`mailto:${contact.email}`}
                          className="text-[#00d4ff] text-sm hover:underline font-mono"
                        >
                          {contact.email}
                        </a>
                      </div>
                      <p className="text-xs text-[rgba(255,255,255,0.3)] font-mono flex-shrink-0">
                        {contact.createdAt
                          ? new Date(contact.createdAt).toLocaleDateString("en-US", {
                              month: "short", day: "numeric", year: "numeric",
                            })
                          : "—"}
                      </p>
                    </div>
                    <p className="text-[rgba(255,255,255,0.6)] text-sm leading-relaxed border-t border-[rgba(255,255,255,0.06)] pt-3">
                      {contact.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
