import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import type { Project, Contact } from "@shared/schema";

const ADMIN_KEY_STORAGE = "ah_admin_key";

type Tab = "projects" | "contacts" | "automation";

export default function Admin() {
  const [key, setKey] = useState(() => localStorage.getItem(ADMIN_KEY_STORAGE) || "");
  const [keyInput, setKeyInput] = useState("");
  const [authed, setAuthed] = useState(() => !!localStorage.getItem(ADMIN_KEY_STORAGE));
  const [tab, setTab] = useState<Tab>("projects");
  const { toast } = useToast();

  const adminHeaders = { "x-admin-key": key };

  function login(e: React.FormEvent) {
    e.preventDefault();
    localStorage.setItem(ADMIN_KEY_STORAGE, keyInput);
    setKey(keyInput);
    setAuthed(true);
  }

  function logout() {
    localStorage.removeItem(ADMIN_KEY_STORAGE);
    setKey(""); setAuthed(false);
  }

  // ── Data queries ──
  const { data: projects = [], isLoading: loadingProjects } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
    enabled: authed,
  });

  const { data: contacts = [], isLoading: loadingContacts } = useQuery<Contact[]>({
    queryKey: ["/api/contacts"],
    queryFn: () => fetch("/api/contacts", { headers: adminHeaders }).then(r => {
      if (!r.ok) throw new Error("Unauthorized");
      return r.json();
    }),
    enabled: authed,
    retry: false,
  });

  const { data: settings = {}, refetch: refetchSettings } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
    queryFn: () => fetch("/api/settings", { headers: adminHeaders }).then(r => r.json()),
    enabled: authed,
    retry: false,
  });

  // ── Project mutations ──
  const deleteProject = useMutation({
    mutationFn: (id: number) =>
      fetch(`/api/projects/${id}`, { method: "DELETE", headers: adminHeaders }).then(r => {
        if (!r.ok) throw new Error("Failed");
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({ title: "Project deleted" });
    },
    onError: () => toast({ title: "Error deleting project", variant: "destructive" }),
  });

  const [projectForm, setProjectForm] = useState({
    title: "", titleAr: "", description: "", descriptionAr: "",
    techStack: "", projectUrl: "", githubUrl: "",
  });

  const addProject = useMutation({
    mutationFn: () =>
      fetch("/api/projects", {
        method: "POST",
        headers: { ...adminHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({
          title: projectForm.title,
          titleAr: projectForm.titleAr,
          description: projectForm.description,
          descriptionAr: projectForm.descriptionAr,
          techStack: projectForm.techStack.split(",").map(s => s.trim()).filter(Boolean),
          projectUrl: projectForm.projectUrl || null,
          githubUrl: projectForm.githubUrl || null,
          imageUrl: null,
        }),
      }).then(r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      setProjectForm({ title: "", titleAr: "", description: "", descriptionAr: "", techStack: "", projectUrl: "", githubUrl: "" });
      toast({ title: "Project added!" });
    },
    onError: () => toast({ title: "Error adding project", variant: "destructive" }),
  });

  // ── n8n webhook mutations ──
  const [webhookInput, setWebhookInput] = useState("");
  const [testResult, setTestResult] = useState<{ ok?: boolean; fired?: boolean; status?: number; reason?: string } | null>(null);
  const [testing, setTesting] = useState(false);

  const saveWebhook = useMutation({
    mutationFn: (url: string) =>
      fetch("/api/settings", {
        method: "POST",
        headers: { ...adminHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ key: "n8n_webhook_url", value: url }),
      }).then(r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),
    onSuccess: () => {
      refetchSettings();
      toast({ title: "Webhook URL saved ✓" });
    },
    onError: () => toast({ title: "Failed to save webhook", variant: "destructive" }),
  });

  const clearWebhook = useMutation({
    mutationFn: () =>
      fetch("/api/settings", {
        method: "POST",
        headers: { ...adminHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ key: "n8n_webhook_url", value: "" }),
      }).then(r => r.json()),
    onSuccess: () => {
      refetchSettings();
      setTestResult(null);
      toast({ title: "Webhook cleared" });
    },
  });

  async function testWebhook() {
    setTesting(true);
    setTestResult(null);
    try {
      const r = await fetch("/api/settings/test-webhook", {
        method: "POST",
        headers: adminHeaders,
      });
      const data = await r.json();
      setTestResult(data);
    } catch {
      setTestResult({ fired: false, reason: "Network error" });
    } finally {
      setTesting(false);
    }
  }

  const webhookUrl = settings["n8n_webhook_url"] || "";
  const webhookActive = !!webhookUrl;

  // ── Login gate ──
  if (!authed) {
    return (
      <div className="min-h-screen bg-[#F2F0EB] flex items-center justify-center" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        <div className="bg-white rounded-2xl shadow-xl p-10 w-full max-w-md mx-4">
          <div className="text-center mb-8">
            <p className="font-extrabold text-2xl text-[#1C1A18] mb-1">Ahmed<span className="text-[#7C3AED]">.</span></p>
            <h1 className="text-xl font-bold text-[#1C1A18] mb-1">Admin Dashboard</h1>
            <p className="text-[#1C1A18]/40 text-sm">Enter your admin key to continue</p>
          </div>
          <form onSubmit={login} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#1C1A18]/50 mb-2 uppercase tracking-wider">Admin Key</label>
              <input
                data-testid="input-admin-key"
                type="password"
                value={keyInput}
                onChange={e => setKeyInput(e.target.value)}
                placeholder="••••••••••"
                className="w-full px-4 py-3 rounded-xl border-2 border-[#F2F0EB] focus:border-[#7C3AED] outline-none text-sm transition-colors"
                autoFocus
              />
            </div>
            <button
              data-testid="btn-admin-login"
              type="submit"
              disabled={!keyInput}
              className="w-full py-3 rounded-xl font-bold bg-[#7C3AED] text-white hover:bg-[#6D28D9] disabled:opacity-50 transition-all text-sm"
            >
              Access Dashboard
            </button>
          </form>
          <Link href="/">
            <p className="text-center mt-6 text-sm text-[#1C1A18]/35 hover:text-[#7C3AED] cursor-pointer transition-colors">
              ← Back to Portfolio
            </p>
          </Link>
        </div>
      </div>
    );
  }

  // ── Dashboard ──
  return (
    <div className="min-h-screen bg-[#F2F0EB]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* Header */}
      <header className="bg-white border-b border-[#F2F0EB] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-extrabold text-xl text-[#1C1A18]">Ahmed<span className="text-[#7C3AED]">.</span></span>
            <span className="text-[#1C1A18]/20">/</span>
            <span className="text-[#1C1A18]/50 text-sm font-semibold">Admin Dashboard</span>
          </div>
          <div className="flex items-center gap-4">
            {webhookActive && (
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 border border-green-200 text-green-700 text-xs font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                n8n Connected
              </div>
            )}
            <Link href="/">
              <span className="text-sm text-[#1C1A18]/40 hover:text-[#7C3AED] cursor-pointer transition-colors font-semibold">← Portfolio</span>
            </Link>
            <button
              data-testid="btn-logout"
              onClick={logout}
              className="px-4 py-2 rounded-xl text-sm border-2 border-red-100 text-red-500 hover:bg-red-50 transition-all font-semibold"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Projects", value: projects.length, color: "#7C3AED", bg: "bg-[#7C3AED]/8" },
            { label: "Total Messages", value: contacts.length, color: "#F97316", bg: "bg-[#F97316]/8" },
            { label: "n8n Status", value: webhookActive ? "Active" : "—", color: "#16a34a", bg: "bg-green-50" },
            { label: "Admin Key", value: "****" + key.slice(-4), color: "#1C1A18", bg: "bg-[#F2F0EB]" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl p-5 shadow-sm">
              <p className="text-xs text-[#1C1A18]/40 font-bold uppercase tracking-wider mb-2">{s.label}</p>
              <p className="text-2xl font-extrabold" style={{ color: s.color }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-white rounded-2xl p-1.5 w-fit shadow-sm">
          {([
            { id: "projects", label: `Projects (${projects.length})`, icon: "⬡" },
            { id: "contacts", label: `Messages (${contacts.length})`, icon: "✉" },
            { id: "automation", label: "Automation", icon: "⚡" },
          ] as const).map(t => (
            <button
              key={t.id}
              data-testid={`tab-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center gap-2 ${
                tab === t.id
                  ? "bg-[#7C3AED] text-white shadow-sm"
                  : "text-[#1C1A18]/50 hover:text-[#1C1A18]"
              }`}
            >
              <span>{t.icon}</span> {t.label}
            </button>
          ))}
        </div>

        {/* ── PROJECTS TAB ── */}
        {tab === "projects" && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-base font-extrabold text-[#1C1A18] mb-5 flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#7C3AED]/10 flex items-center justify-center text-[#7C3AED] text-sm">+</span>
                Add New Project
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { key: "title", label: "Title (English)", placeholder: "Project title", dir: "ltr" },
                  { key: "titleAr", label: "Title (Arabic)", placeholder: "عنوان المشروع", dir: "rtl" },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-xs font-bold text-[#1C1A18]/40 mb-1.5 uppercase tracking-wider">{f.label}</label>
                    <input
                      data-testid={`input-project-${f.key}`}
                      value={projectForm[f.key as keyof typeof projectForm]}
                      onChange={e => setProjectForm({ ...projectForm, [f.key]: e.target.value })}
                      placeholder={f.placeholder}
                      dir={f.dir}
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-[#F2F0EB] focus:border-[#7C3AED] outline-none text-sm transition-colors"
                      style={f.dir === "rtl" ? { fontFamily: "'Cairo', sans-serif" } : {}}
                    />
                  </div>
                ))}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#1C1A18]/40 mb-1.5 uppercase tracking-wider">Description (English)</label>
                  <textarea
                    data-testid="input-project-desc"
                    value={projectForm.description}
                    onChange={e => setProjectForm({ ...projectForm, description: e.target.value })}
                    placeholder="Project description..."
                    rows={2}
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-[#F2F0EB] focus:border-[#7C3AED] outline-none text-sm resize-none transition-colors"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#1C1A18]/40 mb-1.5 uppercase tracking-wider">Description (Arabic)</label>
                  <textarea
                    data-testid="input-project-desc-ar"
                    value={projectForm.descriptionAr}
                    onChange={e => setProjectForm({ ...projectForm, descriptionAr: e.target.value })}
                    placeholder="وصف المشروع..."
                    rows={2}
                    dir="rtl"
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-[#F2F0EB] focus:border-[#7C3AED] outline-none text-sm resize-none transition-colors"
                    style={{ fontFamily: "'Cairo', sans-serif" }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1C1A18]/40 mb-1.5 uppercase tracking-wider">Tech Stack (comma-separated)</label>
                  <input
                    data-testid="input-project-tech"
                    value={projectForm.techStack}
                    onChange={e => setProjectForm({ ...projectForm, techStack: e.target.value })}
                    placeholder="React, Node.js, MySQL"
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-[#F2F0EB] focus:border-[#7C3AED] outline-none text-sm transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1C1A18]/40 mb-1.5 uppercase tracking-wider">GitHub URL</label>
                  <input
                    data-testid="input-project-github"
                    value={projectForm.githubUrl}
                    onChange={e => setProjectForm({ ...projectForm, githubUrl: e.target.value })}
                    placeholder="https://github.com/..."
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-[#F2F0EB] focus:border-[#7C3AED] outline-none text-sm transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1C1A18]/40 mb-1.5 uppercase tracking-wider">Live URL</label>
                  <input
                    data-testid="input-project-url"
                    value={projectForm.projectUrl}
                    onChange={e => setProjectForm({ ...projectForm, projectUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-[#F2F0EB] focus:border-[#7C3AED] outline-none text-sm transition-colors"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    data-testid="btn-add-project"
                    onClick={() => addProject.mutate()}
                    disabled={addProject.isPending || !projectForm.title || !projectForm.description}
                    className="w-full py-2.5 rounded-xl font-bold bg-[#7C3AED] text-white hover:bg-[#6D28D9] disabled:opacity-50 transition-all text-sm"
                  >
                    {addProject.isPending ? "Adding..." : "Add Project"}
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {loadingProjects ? (
                <div className="text-center py-10 text-[#1C1A18]/30 text-sm">Loading...</div>
              ) : projects.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center text-[#1C1A18]/30 text-sm">No projects yet.</div>
              ) : projects.map(p => (
                <div key={p.id} data-testid={`admin-project-${p.id}`} className="bg-white rounded-2xl p-5 flex items-start justify-between gap-4 shadow-sm">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#1C1A18]">{p.title}</p>
                    {p.titleAr && <p className="text-[#1C1A18]/40 text-sm" style={{ fontFamily: "'Cairo', sans-serif" }}>{p.titleAr}</p>}
                    <p className="text-[#1C1A18]/50 text-sm mt-1 line-clamp-1">{p.description}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {(p.techStack || []).map(t => (
                        <span key={t} className="text-xs font-semibold bg-[#F2F0EB] text-[#1C1A18]/60 px-2.5 py-0.5 rounded-full">{t}</span>
                      ))}
                    </div>
                  </div>
                  <button
                    data-testid={`btn-delete-project-${p.id}`}
                    onClick={() => { if (confirm(`Delete "${p.title}"?`)) deleteProject.mutate(p.id); }}
                    className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs border-2 border-red-100 text-red-400 hover:bg-red-50 transition-all font-semibold"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── CONTACTS TAB ── */}
        {tab === "contacts" && (
          <div className="space-y-3">
            {loadingContacts ? (
              <div className="text-center py-10 text-[#1C1A18]/30 text-sm">Loading messages...</div>
            ) : contacts.length === 0 ? (
              <div className="bg-white rounded-2xl p-16 text-center shadow-sm">
                <p className="text-4xl mb-3">📭</p>
                <p className="text-[#1C1A18]/30 text-sm font-semibold">No messages yet.</p>
              </div>
            ) : contacts.map(c => (
              <div key={c.id} data-testid={`contact-card-${c.id}`} className="bg-white rounded-2xl p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <p className="font-extrabold text-[#1C1A18]">{c.name}</p>
                    <a href={`mailto:${c.email}`} className="text-[#7C3AED] text-sm hover:underline font-semibold">{c.email}</a>
                  </div>
                  <p className="text-xs text-[#1C1A18]/30 font-semibold flex-shrink-0">
                    {c.createdAt ? new Date(c.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}
                  </p>
                </div>
                <p className="text-[#1C1A18]/60 text-sm leading-relaxed border-t border-[#F2F0EB] pt-3">{c.message}</p>
              </div>
            ))}
          </div>
        )}

        {/* ── AUTOMATION / n8n TAB ── */}
        {tab === "automation" && (
          <div className="space-y-5">
            {/* Header card */}
            <div className="bg-[#1C1A18] rounded-2xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EA4B71] flex items-center justify-center">
                    <span className="text-white font-extrabold text-lg">n</span>
                  </div>
                  <div>
                    <h2 className="text-white font-extrabold text-lg">n8n Automation</h2>
                    <p className="text-white/40 text-xs font-semibold">Workflow automation integration</p>
                  </div>
                </div>
                <p className="text-white/50 text-sm leading-relaxed max-w-lg">
                  Connect your portfolio to n8n to automate actions when contact form messages arrive — send email notifications, add to Google Sheets, post to Slack, and more.
                </p>
              </div>
              <div className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold ${webhookActive ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-white/10 text-white/40 border border-white/10"}`}>
                <span className={`w-2 h-2 rounded-full ${webhookActive ? "bg-green-400 animate-pulse" : "bg-white/30"}`} />
                {webhookActive ? "Webhook Active" : "Not Connected"}
              </div>
            </div>

            {/* How it works */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="font-extrabold text-[#1C1A18] mb-5 flex items-center gap-2">
                <span className="text-[#7C3AED]">①</span> How It Works
              </h3>
              <div className="grid md:grid-cols-4 gap-3">
                {[
                  { step: "1", icon: "📝", title: "Visitor Submits", desc: "Someone fills out your contact form" },
                  { step: "2", icon: "⚡", title: "Webhook Fires", desc: "Portfolio sends data to your n8n webhook URL" },
                  { step: "3", icon: "🔄", title: "n8n Processes", desc: "Your n8n workflow triggers with the contact data" },
                  { step: "4", icon: "🚀", title: "Actions Run", desc: "Email alert, Slack message, Google Sheet row — anything!" },
                ].map((s, i) => (
                  <div key={i} className="bg-[#F2F0EB] rounded-xl p-4 text-center">
                    <div className="text-2xl mb-2">{s.icon}</div>
                    <p className="font-extrabold text-[#1C1A18] text-sm mb-1">{s.title}</p>
                    <p className="text-[#1C1A18]/50 text-xs leading-snug">{s.desc}</p>
                  </div>
                ))}
              </div>

              {/* Arrow connector — desktop only */}
              <div className="hidden md:flex items-center justify-between px-6 -mt-[3.5rem] mb-4 pointer-events-none">
                {[0,1,2].map(i => (
                  <div key={i} className="flex-1 flex justify-center">
                    <span className="text-[#7C3AED] text-lg font-bold">→</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Webhook Configuration */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="font-extrabold text-[#1C1A18] mb-2 flex items-center gap-2">
                <span className="text-[#7C3AED]">②</span> Webhook Configuration
              </h3>
              <p className="text-[#1C1A18]/40 text-sm mb-5">
                Paste your n8n Webhook URL from the <strong>Webhook node</strong> in your n8n workflow.
              </p>

              {webhookActive && (
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-green-50 border border-green-200 mb-4">
                  <span className="text-green-500 text-lg">✓</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-green-700 font-bold text-sm">Webhook is active</p>
                    <p className="text-green-600/70 text-xs font-mono truncate">{webhookUrl}</p>
                  </div>
                  <button
                    onClick={() => { if (confirm("Remove webhook URL?")) clearWebhook.mutate(); }}
                    className="flex-shrink-0 text-xs text-red-400 hover:text-red-600 font-bold transition-colors"
                  >
                    Remove
                  </button>
                </div>
              )}

              <div className="flex gap-3">
                <input
                  data-testid="input-webhook-url"
                  type="url"
                  value={webhookInput}
                  onChange={e => setWebhookInput(e.target.value)}
                  placeholder="https://your-n8n-instance.com/webhook/..."
                  className="flex-1 px-4 py-3 rounded-xl border-2 border-[#F2F0EB] focus:border-[#7C3AED] outline-none text-sm font-mono transition-colors"
                />
                <button
                  data-testid="btn-save-webhook"
                  onClick={() => { if (webhookInput) saveWebhook.mutate(webhookInput); }}
                  disabled={!webhookInput || saveWebhook.isPending}
                  className="px-6 py-3 rounded-xl font-bold bg-[#7C3AED] text-white hover:bg-[#6D28D9] disabled:opacity-50 transition-all text-sm whitespace-nowrap"
                >
                  {saveWebhook.isPending ? "Saving..." : "Save URL"}
                </button>
              </div>
            </div>

            {/* Test Webhook */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="font-extrabold text-[#1C1A18] mb-2 flex items-center gap-2">
                <span className="text-[#7C3AED]">③</span> Test Connection
              </h3>
              <p className="text-[#1C1A18]/40 text-sm mb-5">
                Send a test ping to your n8n webhook to verify the connection is working.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <button
                  data-testid="btn-test-webhook"
                  onClick={testWebhook}
                  disabled={!webhookActive || testing}
                  className="px-6 py-3 rounded-xl font-bold border-2 border-[#7C3AED] text-[#7C3AED] hover:bg-[#7C3AED] hover:text-white disabled:opacity-40 transition-all text-sm flex items-center gap-2"
                >
                  <span>{testing ? "⏳" : "⚡"}</span>
                  {testing ? "Sending test..." : "Send Test Ping"}
                </button>

                {testResult && (
                  <div className={`flex-1 flex items-start gap-3 px-4 py-3 rounded-xl text-sm ${testResult.fired && testResult.ok ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"}`}>
                    <span className="text-lg">{testResult.fired && testResult.ok ? "✅" : "❌"}</span>
                    <div>
                      <p className={`font-bold ${testResult.fired && testResult.ok ? "text-green-700" : "text-red-600"}`}>
                        {testResult.fired && testResult.ok
                          ? `Success! n8n responded with HTTP ${testResult.status}`
                          : testResult.fired
                          ? `Webhook fired but got HTTP ${testResult.status}`
                          : `Failed: ${testResult.reason}`}
                      </p>
                      <p className={`text-xs mt-0.5 ${testResult.fired && testResult.ok ? "text-green-600/70" : "text-red-500/70"}`}>
                        {testResult.fired && testResult.ok
                          ? "Your n8n workflow will receive real contact messages automatically."
                          : "Check your n8n webhook node is active and the URL is correct."}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Payload preview */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="font-extrabold text-[#1C1A18] mb-2 flex items-center gap-2">
                <span className="text-[#7C3AED]">④</span> Payload Structure
              </h3>
              <p className="text-[#1C1A18]/40 text-sm mb-4">
                This is the JSON your n8n workflow receives on every new contact form submission.
              </p>
              <pre className="bg-[#1C1A18] text-[#00d4ff] p-5 rounded-xl text-xs font-mono overflow-x-auto leading-relaxed">
{`{
  "event": "new_contact",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "data": {
    "id": 42,
    "name": "Visitor Name",
    "email": "visitor@example.com",
    "message": "Their message here...",
    "receivedAt": "2024-01-15T10:30:00.000Z",
    "portfolio": "Ahmed Al-Hammadi"
  }
}`}
              </pre>
            </div>

            {/* Quick-start guide */}
            <div className="bg-[#7C3AED] rounded-2xl p-6">
              <h3 className="text-white font-extrabold mb-4 flex items-center gap-2">
                🚀 Quick-Start Guide (n8n Cloud / Self-hosted)
              </h3>
              <ol className="space-y-3">
                {[
                  "Open n8n and create a new workflow",
                  'Add a "Webhook" trigger node — set method to POST',
                  "Copy the webhook URL from that node",
                  "Paste it above and click Save URL, then Test Connection",
                  "Add your automation nodes: Email, Slack, Google Sheets, etc.",
                  "Activate the workflow in n8n — you're live! 🎉",
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-white/80 text-sm">
                    <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-white font-extrabold text-xs flex-shrink-0 mt-0.5">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
