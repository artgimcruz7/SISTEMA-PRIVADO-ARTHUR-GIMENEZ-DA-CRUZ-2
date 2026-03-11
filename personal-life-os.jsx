import { useState, useEffect, useRef } from "react";

// ─── MOCK DATA ──────────────────────────────────────────────────────────────
const INITIAL_PROJECTS = [
  { id: 1, nome: "Lançamento SaaS", objetivo: "Lançar MVP até Q2", descricao: "Produto de gestão de times remotos", status: "ativo", progresso: 62, data_inicio: "2025-01-15" },
  { id: 2, nome: "Podcast Mensal", objetivo: "10 episódios em 2025", descricao: "Série sobre empreendedorismo e sistemas", status: "ativo", progresso: 40, data_inicio: "2025-02-01" },
  { id: 3, nome: "Framework Pessoal", objetivo: "Documentar meu sistema de tomada de decisão", descricao: "Escrever 30 páginas de documentação", status: "planejando", progresso: 15, data_inicio: "2025-03-01" },
  { id: 4, nome: "Curso de IA Aplicada", objetivo: "Concluir formação técnica", descricao: "Fast.ai + projetos práticos", status: "pausado", progresso: 28, data_inicio: "2024-11-01" },
];

const INITIAL_TASKS = [
  { id: 1, titulo: "Revisar contrato com fornecedor", descricao: "", status: "pendente", prioridade: "alta", tempo_estimado: 30, data: new Date().toISOString().split("T")[0], projeto_id: 1 },
  { id: 2, titulo: "Gravar intro do episódio 5", descricao: "", status: "em progresso", prioridade: "alta", tempo_estimado: 60, data: new Date().toISOString().split("T")[0], projeto_id: 2 },
  { id: 3, titulo: "Mapear fluxo de onboarding", descricao: "", status: "pendente", prioridade: "media", tempo_estimado: 45, data: new Date().toISOString().split("T")[0], projeto_id: 1 },
  { id: 4, titulo: "Escrever outline do capítulo 1", descricao: "", status: "concluída", prioridade: "media", tempo_estimado: 90, data: new Date().toISOString().split("T")[0], projeto_id: 3 },
  { id: 5, titulo: "Pesquisar ferramentas de automação", descricao: "", status: "pendente", prioridade: "baixa", tempo_estimado: 120, data: new Date().toISOString().split("T")[0], projeto_id: null },
  { id: 6, titulo: "Planejar sprint da semana", descricao: "", status: "concluída", prioridade: "alta", tempo_estimado: 20, data: new Date().toISOString().split("T")[0], projeto_id: null },
  { id: 7, titulo: "Entrevista com usuário beta", descricao: "", status: "pendente", prioridade: "alta", tempo_estimado: 60, data: new Date(Date.now() + 86400000).toISOString().split("T")[0], projeto_id: 1 },
];

const INITIAL_IDEAS = [
  { id: 1, titulo: "App de revisão semanal guiada", descricao: "Um app que guia o usuário com perguntas estruturadas toda segunda-feira", categoria: "produto", potencial: "alto", status: "explorar" },
  { id: 2, titulo: "Newsletter sobre sistemas pessoais", descricao: "Curadoria semanal de frameworks de produtividade", categoria: "conteúdo", potencial: "medio", status: "capturada" },
  { id: 3, titulo: "Serviço de documentação de decisões para startups", descricao: "SaaS para times registrarem contexto de decisões técnicas", categoria: "negócio", potencial: "alto", status: "validar" },
  { id: 4, titulo: "Template de OKR pessoal no Notion", descricao: "Criar e vender template premium", categoria: "produto", potencial: "medio", status: "transformar em projeto" },
];

const INITIAL_DECISIONS = [
  { id: 1, contexto: "Com recursos limitados, precisava decidir entre construir backend próprio ou usar BaaS", problema: "Velocidade vs. controle técnico", opcoes: "Supabase, Firebase, Node próprio", riscos: "Vendor lock-in, custos futuros", decisao: "Usar Supabase para MVP, migrar depois se necessário", impacto: "alto", data: "2025-02-10", projeto_id: 1 },
  { id: 2, contexto: "Frequência ideal de gravação do podcast", problema: "Consistência vs. qualidade", opcoes: "Semanal, quinzenal, mensal", riscos: "Burnout, falta de audiência", decisao: "Mensal com episódios longos (1h+)", impacto: "medio", data: "2025-01-28", projeto_id: 2 },
];

const CALENDAR_EVENTS = [
  { id: 1, titulo: "Daily Standup", horario: "09:00", duracao: 30, cor: "#4ade80" },
  { id: 2, titulo: "Call com investidor", horario: "11:00", duracao: 60, cor: "#f59e0b" },
  { id: 3, titulo: "Revisão de produto", horario: "14:00", duracao: 90, cor: "#60a5fa" },
  { id: 4, titulo: "1:1 com co-founder", horario: "16:30", duracao: 45, cor: "#c084fc" },
];

// ─── UTILS ───────────────────────────────────────────────────────────────────
const today = () => new Date().toISOString().split("T")[0];
const fmtDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
const nowHour = new Date().getHours();
const dayGreeting = nowHour < 12 ? "Bom dia" : nowHour < 18 ? "Boa tarde" : "Boa noite";
const weekDay = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });

const STATUS_COLORS = {
  pendente: "#94a3b8",
  "em progresso": "#f59e0b",
  concluída: "#4ade80",
  ativo: "#4ade80",
  planejando: "#60a5fa",
  pausado: "#f59e0b",
  concluído: "#94a3b8",
  capturada: "#94a3b8",
  explorar: "#60a5fa",
  validar: "#f59e0b",
  "transformar em projeto": "#a78bfa",
  arquivada: "#475569",
};

const PRIORITY_DOT = { alta: "#ef4444", media: "#f59e0b", baixa: "#4ade80" };

function PriorityBadge({ p }) {
  return <span style={{ background: PRIORITY_DOT[p] + "22", color: PRIORITY_DOT[p], border: `1px solid ${PRIORITY_DOT[p]}40`, padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase" }}>{p}</span>;
}

function StatusBadge({ s }) {
  const c = STATUS_COLORS[s] || "#94a3b8";
  return <span style={{ background: c + "18", color: c, border: `1px solid ${c}30`, padding: "2px 9px", borderRadius: 20, fontSize: 11, fontWeight: 600, letterSpacing: "0.03em" }}>{s}</span>;
}

function ProgressBar({ value, color = "#4ade80" }) {
  return (
    <div style={{ width: "100%", height: 4, background: "#1e293b", borderRadius: 99, overflow: "hidden" }}>
      <div style={{ width: `${value}%`, height: "100%", background: color, borderRadius: 99, transition: "width 0.6s cubic-bezier(.4,0,.2,1)" }} />
    </div>
  );
}

function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  if (!open) return null;
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 16, padding: 28, width: "100%", maxWidth: 520, maxHeight: "85vh", overflowY: "auto", boxShadow: "0 25px 50px rgba(0,0,0,0.6)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 20, color: "#f1f5f9" }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#64748b", fontSize: 20, cursor: "pointer", lineHeight: 1 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

const inputStyle = { width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, color: "#f1f5f9", padding: "9px 12px", fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit" };
const labelStyle = { display: "block", fontSize: 12, color: "#64748b", marginBottom: 5, letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 };
const btnPrimary = { background: "#4ade80", color: "#000", border: "none", borderRadius: 8, padding: "9px 20px", fontSize: 13, fontWeight: 700, cursor: "pointer", letterSpacing: "0.03em" };
const btnSecondary = { background: "#1e293b", color: "#94a3b8", border: "1px solid #334155", borderRadius: 8, padding: "9px 16px", fontSize: 13, cursor: "pointer" };

// ─── SECTION: HOJE ────────────────────────────────────────────────────────────
function SectionHoje({ tasks, projects }) {
  const todayTasks = tasks.filter((t) => t.data === today());
  const priorities = tasks.filter((t) => t.prioridade === "alta" && t.status !== "concluída").slice(0, 3);
  const done = tasks.filter((t) => t.status === "concluída").length;
  const total = tasks.length;

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 13, color: "#4ade80", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>{weekDay}</div>
        <h1 style={{ margin: 0, fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 36, color: "#f1f5f9", fontWeight: 400 }}>{dayGreeting} 👋</h1>
        <p style={{ color: "#64748b", margin: "6px 0 0", fontSize: 15 }}>Aqui está o seu foco para hoje.</p>
      </div>

      {/* Stats Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 28 }}>
        {[
          { label: "Tarefas hoje", val: todayTasks.length, color: "#60a5fa" },
          { label: "Concluídas", val: done, color: "#4ade80" },
          { label: "Projetos ativos", val: projects.filter(p => p.status === "ativo").length, color: "#f59e0b" },
          { label: "Taxa de conclusão", val: `${total ? Math.round(done / total * 100) : 0}%`, color: "#c084fc" },
        ].map((s) => (
          <div key={s.label} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: "16px 18px" }}>
            <div style={{ fontSize: 26, fontWeight: 700, color: s.color, fontFamily: "'DM Serif Display', Georgia, serif" }}>{s.val}</div>
            <div style={{ fontSize: 12, color: "#475569", marginTop: 3, letterSpacing: "0.04em" }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Calendar */}
        <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 14, padding: 20 }}>
          <div style={{ fontSize: 11, color: "#4ade80", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 14 }}>Agenda de Hoje</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {CALENDAR_EVENTS.map((ev) => (
              <div key={ev.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "#1e293b", borderRadius: 8, borderLeft: `3px solid ${ev.cor}` }}>
                <div style={{ minWidth: 42, fontSize: 12, color: "#94a3b8", fontWeight: 600 }}>{ev.horario}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: "#f1f5f9", fontWeight: 500 }}>{ev.titulo}</div>
                  <div style={{ fontSize: 11, color: "#475569" }}>{ev.duracao}min</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Priorities */}
        <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 14, padding: 20 }}>
          <div style={{ fontSize: 11, color: "#f59e0b", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 14 }}>Top 3 Prioridades</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {priorities.length === 0 && <div style={{ color: "#475569", fontSize: 13 }}>Nenhuma prioridade alta pendente 🎉</div>}
            {priorities.map((t, i) => {
              const proj = projects.find((p) => p.id === t.projeto_id);
              return (
                <div key={t.id} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "10px 12px", background: "#1e293b", borderRadius: 8 }}>
                  <div style={{ minWidth: 22, height: 22, borderRadius: "50%", background: "#0f172a", border: "1px solid #334155", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#f59e0b", fontWeight: 700 }}>{i + 1}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, color: "#f1f5f9", fontWeight: 500 }}>{t.titulo}</div>
                    {proj && <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{proj.nome}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Today Tasks */}
        <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 14, padding: 20, gridColumn: "1 / -1" }}>
          <div style={{ fontSize: 11, color: "#c084fc", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 14 }}>Tarefas de Hoje</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {todayTasks.length === 0 && <div style={{ color: "#475569", fontSize: 13 }}>Nenhuma tarefa para hoje ainda.</div>}
            {todayTasks.map((t) => (
              <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", background: "#1e293b", borderRadius: 8, opacity: t.status === "concluída" ? 0.5 : 1 }}>
                <div style={{ width: 16, height: 16, borderRadius: 4, border: `1.5px solid ${t.status === "concluída" ? "#4ade80" : "#334155"}`, background: t.status === "concluída" ? "#4ade8022" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {t.status === "concluída" && <span style={{ color: "#4ade80", fontSize: 10 }}>✓</span>}
                </div>
                <span style={{ flex: 1, fontSize: 13, color: t.status === "concluída" ? "#475569" : "#e2e8f0", textDecoration: t.status === "concluída" ? "line-through" : "none" }}>{t.titulo}</span>
                <PriorityBadge p={t.prioridade} />
                <span style={{ fontSize: 11, color: "#475569", minWidth: 45, textAlign: "right" }}>{t.tempo_estimado}min</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SECTION: PROJETOS ────────────────────────────────────────────────────────
function SectionProjetos({ projects, setProjects, tasks, ideas, setIdeas }) {
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nome: "", objetivo: "", descricao: "", status: "planejando", progresso: 0, data_inicio: today() });

  const save = () => {
    if (!form.nome.trim()) return;
    setProjects((prev) => [...prev, { ...form, id: Date.now(), progresso: Number(form.progresso) }]);
    setForm({ nome: "", objetivo: "", descricao: "", status: "planejando", progresso: 0, data_inicio: today() });
    setShowForm(false);
  };

  const proj = projects.find((p) => p.id === selected);
  const projTasks = proj ? tasks.filter((t) => t.projeto_id === proj.id) : [];
  const projIdeas = proj ? ideas.filter((i) => i.projeto_id === proj.id) : [];

  if (proj) {
    return (
      <div>
        <button onClick={() => setSelected(null)} style={{ ...btnSecondary, marginBottom: 20, display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>← Voltar</button>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24, gap: 16, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 11, color: "#64748b", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 }}>Projeto</div>
            <h2 style={{ margin: 0, fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 28, color: "#f1f5f9", fontWeight: 400 }}>{proj.nome}</h2>
            <p style={{ margin: "6px 0 0", color: "#94a3b8", fontSize: 14 }}>{proj.objetivo}</p>
          </div>
          <StatusBadge s={proj.status} />
        </div>
        <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: 18, marginBottom: 16 }}>
          <div style={{ fontSize: 11, color: "#64748b", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10 }}>Progresso</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ flex: 1 }}><ProgressBar value={proj.progresso} color="#4ade80" /></div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#4ade80", minWidth: 44, textAlign: "right" }}>{proj.progresso}%</div>
          </div>
        </div>
        <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: 18, marginBottom: 16 }}>
          <div style={{ fontSize: 11, color: "#60a5fa", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10 }}>Tarefas ({projTasks.length})</div>
          {projTasks.length === 0 ? <div style={{ color: "#475569", fontSize: 13 }}>Nenhuma tarefa neste projeto.</div> : projTasks.map((t) => (
            <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 0", borderBottom: "1px solid #1e293b" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: STATUS_COLORS[t.status] || "#475569", flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: 13, color: "#e2e8f0" }}>{t.titulo}</span>
              <StatusBadge s={t.status} />
            </div>
          ))}
        </div>
        {proj.descricao && (
          <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: 18 }}>
            <div style={{ fontSize: 11, color: "#64748b", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>Notas</div>
            <p style={{ margin: 0, color: "#94a3b8", fontSize: 14, lineHeight: 1.6 }}>{proj.descricao}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 11, color: "#4ade80", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Seus Projetos</div>
          <h2 style={{ margin: 0, fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 30, color: "#f1f5f9", fontWeight: 400 }}>Projetos</h2>
        </div>
        <button onClick={() => setShowForm(true)} style={btnPrimary}>+ Novo Projeto</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
        {projects.map((p) => (
          <div key={p.id} onClick={() => setSelected(p.id)} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 14, padding: 20, cursor: "pointer", transition: "border-color 0.2s", position: "relative", overflow: "hidden" }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "#334155"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "#1e293b"}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#f1f5f9", lineHeight: 1.3, flex: 1, marginRight: 8 }}>{p.nome}</div>
              <StatusBadge s={p.status} />
            </div>
            <div style={{ fontSize: 12, color: "#64748b", marginBottom: 14, lineHeight: 1.4 }}>{p.objetivo}</div>
            <ProgressBar value={p.progresso} color={p.status === "ativo" ? "#4ade80" : p.status === "pausado" ? "#f59e0b" : "#60a5fa"} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
              <span style={{ fontSize: 11, color: "#475569" }}>Início: {fmtDate(p.data_inicio)}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8" }}>{p.progresso}%</span>
            </div>
          </div>
        ))}
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Novo Projeto">
        {[["nome", "Nome do projeto", "text"], ["objetivo", "Objetivo principal", "text"], ["descricao", "Descrição", "text"], ["data_inicio", "Data de início", "date"]].map(([field, lbl, type]) => (
          <div key={field} style={{ marginBottom: 14 }}>
            <label style={labelStyle}>{lbl}</label>
            <input type={type} style={inputStyle} value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} />
          </div>
        ))}
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>Status</label>
          <select style={inputStyle} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            {["planejando", "ativo", "pausado", "concluído"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 6 }}>
          <button style={btnSecondary} onClick={() => setShowForm(false)}>Cancelar</button>
          <button style={btnPrimary} onClick={save}>Criar Projeto</button>
        </div>
      </Modal>
    </div>
  );
}

// ─── SECTION: EXECUÇÃO ────────────────────────────────────────────────────────
function SectionExecucao({ tasks, setTasks, projects }) {
  const [showForm, setShowForm] = useState(false);
  const [tab, setTab] = useState("hoje");
  const [form, setForm] = useState({ titulo: "", descricao: "", prioridade: "media", tempo_estimado: 30, data: today(), status: "pendente", projeto_id: "" });

  const todayT = tasks.filter((t) => t.data === today());
  const weekT = tasks.filter((t) => t.data > today());
  const backlogT = tasks.filter((t) => !t.data || t.data < today() && t.status !== "concluída");

  const toggle = (id) => setTasks((prev) => prev.map((t) => t.id === id ? { ...t, status: t.status === "concluída" ? "pendente" : "concluída" } : t));

  const save = () => {
    if (!form.titulo.trim()) return;
    setTasks((prev) => [...prev, { ...form, id: Date.now(), tempo_estimado: Number(form.tempo_estimado), projeto_id: form.projeto_id ? Number(form.projeto_id) : null }]);
    setForm({ titulo: "", descricao: "", prioridade: "media", tempo_estimado: 30, data: today(), status: "pendente", projeto_id: "" });
    setShowForm(false);
  };

  const tabs = [["hoje", "Hoje", todayT], ["semana", "Semana", weekT], ["backlog", "Backlog", backlogT]];
  const current = tabs.find(([k]) => k === tab)[2];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 11, color: "#f59e0b", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Foco & Ação</div>
          <h2 style={{ margin: 0, fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 30, color: "#f1f5f9", fontWeight: 400 }}>Execução</h2>
        </div>
        <button onClick={() => setShowForm(true)} style={btnPrimary}>+ Nova Tarefa</button>
      </div>

      <div style={{ display: "flex", gap: 4, marginBottom: 20, background: "#0f172a", padding: 4, borderRadius: 10, width: "fit-content", border: "1px solid #1e293b" }}>
        {tabs.map(([k, label, arr]) => (
          <button key={k} onClick={() => setTab(k)} style={{ background: tab === k ? "#1e293b" : "transparent", color: tab === k ? "#f1f5f9" : "#64748b", border: "none", borderRadius: 7, padding: "6px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
            {label} <span style={{ opacity: 0.6, fontSize: 11 }}>({arr.length})</span>
          </button>
        ))}
      </div>

      {tab === "hoje" && todayT.length >= 7 && (
        <div style={{ background: "#f59e0b10", border: "1px solid #f59e0b30", borderRadius: 8, padding: "9px 14px", marginBottom: 14, fontSize: 12, color: "#f59e0b" }}>
          ⚡ Você tem {todayT.length} tarefas hoje. Recomendamos máximo de 7 para foco.
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {current.length === 0 && <div style={{ color: "#475569", fontSize: 14, padding: "20px 0" }}>Nenhuma tarefa aqui ainda.</div>}
        {current.map((t) => {
          const proj = projects.find((p) => p.id === t.projeto_id);
          return (
            <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: "#0f172a", border: "1px solid #1e293b", borderRadius: 10, opacity: t.status === "concluída" ? 0.5 : 1, transition: "opacity 0.2s" }}>
              <div onClick={() => toggle(t.id)} style={{ width: 18, height: 18, borderRadius: 5, border: `1.5px solid ${t.status === "concluída" ? "#4ade80" : "#334155"}`, background: t.status === "concluída" ? "#4ade8018" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0, transition: "all 0.15s" }}>
                {t.status === "concluída" && <span style={{ color: "#4ade80", fontSize: 11 }}>✓</span>}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, color: t.status === "concluída" ? "#475569" : "#e2e8f0", fontWeight: 500, textDecoration: t.status === "concluída" ? "line-through" : "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.titulo}</div>
                {proj && <div style={{ fontSize: 11, color: "#475569", marginTop: 1 }}>{proj.nome}</div>}
              </div>
              <PriorityBadge p={t.prioridade} />
              <span style={{ fontSize: 12, color: "#475569", minWidth: 48, textAlign: "right" }}>{t.tempo_estimado}min</span>
            </div>
          );
        })}
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nova Tarefa">
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>Título</label>
          <input style={inputStyle} value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} placeholder="O que precisa ser feito?" />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
          <div>
            <label style={labelStyle}>Prioridade</label>
            <select style={inputStyle} value={form.prioridade} onChange={(e) => setForm({ ...form, prioridade: e.target.value })}>
              {["alta", "media", "baixa"].map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Tempo Est. (min)</label>
            <input type="number" style={inputStyle} value={form.tempo_estimado} onChange={(e) => setForm({ ...form, tempo_estimado: e.target.value })} />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
          <div>
            <label style={labelStyle}>Data</label>
            <input type="date" style={inputStyle} value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>Projeto</label>
            <select style={inputStyle} value={form.projeto_id} onChange={(e) => setForm({ ...form, projeto_id: e.target.value })}>
              <option value="">— nenhum —</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button style={btnSecondary} onClick={() => setShowForm(false)}>Cancelar</button>
          <button style={btnPrimary} onClick={save}>Salvar Tarefa</button>
        </div>
      </Modal>
    </div>
  );
}

// ─── SECTION: IDEIAS ──────────────────────────────────────────────────────────
function SectionIdeias({ ideas, setIdeas, setProjects }) {
  const [quick, setQuick] = useState("");
  const [filter, setFilter] = useState("todas");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ titulo: "", descricao: "", categoria: "negócio", potencial: "medio", status: "capturada" });
  const inputRef = useRef();

  const catColors = { "negócio": "#4ade80", produto: "#60a5fa", "conteúdo": "#f59e0b", pessoal: "#c084fc", aprendizado: "#f87171" };

  const quickSave = (e) => {
    if (e.key === "Enter" && quick.trim()) {
      setIdeas((prev) => [...prev, { id: Date.now(), titulo: quick.trim(), descricao: "", categoria: "negócio", potencial: "medio", status: "capturada" }]);
      setQuick("");
    }
  };

  const convert = (idea) => {
    setProjects((prev) => [...prev, { id: Date.now(), nome: idea.titulo, objetivo: idea.descricao || "A definir", descricao: idea.descricao, status: "planejando", progresso: 0, data_inicio: today() }]);
    setIdeas((prev) => prev.map((i) => i.id === idea.id ? { ...i, status: "transformar em projeto" } : i));
  };

  const filtered = filter === "todas" ? ideas : ideas.filter((i) => i.status === filter || i.categoria === filter);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 11, color: "#c084fc", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Captura Rápida</div>
          <h2 style={{ margin: 0, fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 30, color: "#f1f5f9", fontWeight: 400 }}>Ideias</h2>
        </div>
        <button onClick={() => setShowForm(true)} style={btnPrimary}>+ Ideia Detalhada</button>
      </div>

      {/* Quick capture */}
      <div style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 12, padding: 16, marginBottom: 20, display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 18 }}>💡</span>
        <input ref={inputRef} style={{ ...inputStyle, border: "none", background: "transparent", padding: "0", fontSize: 15 }} placeholder="Capturar ideia agora... (Enter para salvar)" value={quick} onChange={(e) => setQuick(e.target.value)} onKeyDown={quickSave} />
        <span style={{ fontSize: 11, color: "#334155", whiteSpace: "nowrap" }}>⏎ Enter</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
        {filtered.map((idea) => (
          <div key={idea.id} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 14, padding: 18, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#f1f5f9", flex: 1, lineHeight: 1.4 }}>{idea.titulo}</div>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: catColors[idea.categoria] || "#64748b", flexShrink: 0, marginTop: 5 }} />
            </div>
            {idea.descricao && <p style={{ margin: 0, fontSize: 12, color: "#64748b", lineHeight: 1.5 }}>{idea.descricao}</p>}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <span style={{ background: (catColors[idea.categoria] || "#64748b") + "18", color: catColors[idea.categoria] || "#64748b", border: `1px solid ${(catColors[idea.categoria] || "#64748b")}30`, padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{idea.categoria}</span>
              <StatusBadge s={idea.status} />
            </div>
            {idea.status !== "transformar em projeto" && (
              <button onClick={() => convert(idea)} style={{ background: "#4ade8010", color: "#4ade80", border: "1px solid #4ade8030", borderRadius: 7, padding: "6px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer", marginTop: 2 }}>→ Transformar em Projeto</button>
            )}
          </div>
        ))}
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nova Ideia">
        {[["titulo", "Título"], ["descricao", "Descrição"]].map(([f, l]) => (
          <div key={f} style={{ marginBottom: 14 }}>
            <label style={labelStyle}>{l}</label>
            <input style={inputStyle} value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />
          </div>
        ))}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
          <div>
            <label style={labelStyle}>Categoria</label>
            <select style={inputStyle} value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>
              {["negócio", "produto", "conteúdo", "pessoal", "aprendizado"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Potencial</label>
            <select style={inputStyle} value={form.potencial} onChange={(e) => setForm({ ...form, potencial: e.target.value })}>
              {["alto", "medio", "baixo"].map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button style={btnSecondary} onClick={() => setShowForm(false)}>Cancelar</button>
          <button style={btnPrimary} onClick={() => {
            if (!form.titulo.trim()) return;
            setIdeas((prev) => [...prev, { ...form, id: Date.now() }]);
            setForm({ titulo: "", descricao: "", categoria: "negócio", potencial: "medio", status: "capturada" });
            setShowForm(false);
          }}>Salvar</button>
        </div>
      </Modal>
    </div>
  );
}

// ─── SECTION: ESTRATÉGIA ──────────────────────────────────────────────────────
function SectionEstrategia({ decisions, setDecisions, projects }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ contexto: "", problema: "", opcoes: "", riscos: "", decisao: "", impacto: "medio", data: today(), projeto_id: "" });

  const save = () => {
    if (!form.decisao.trim()) return;
    setDecisions((prev) => [...prev, { ...form, id: Date.now(), projeto_id: form.projeto_id ? Number(form.projeto_id) : null }]);
    setForm({ contexto: "", problema: "", opcoes: "", riscos: "", decisao: "", impacto: "medio", data: today(), projeto_id: "" });
    setShowForm(false);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 11, color: "#60a5fa", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Registro de Decisões</div>
          <h2 style={{ margin: 0, fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 30, color: "#f1f5f9", fontWeight: 400 }}>Estratégia</h2>
        </div>
        <button onClick={() => setShowForm(true)} style={btnPrimary}>+ Nova Decisão</button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {decisions.length === 0 && <div style={{ color: "#475569", fontSize: 14, padding: "20px 0" }}>Nenhuma decisão registrada ainda.</div>}
        {decisions.map((d) => {
          const proj = projects.find((p) => p.id === d.projeto_id);
          return (
            <div key={d.id} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 14, padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, gap: 12, flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#f1f5f9", marginBottom: 3 }}>{d.decisao}</div>
                  {proj && <div style={{ fontSize: 12, color: "#475569" }}>{proj.nome}</div>}
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <StatusBadge s={d.impacto === "alto" ? "alta" : d.impacto === "medio" ? "media" : "baixa"} />
                  <span style={{ fontSize: 11, color: "#475569" }}>{fmtDate(d.data)}</span>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[["Problema", d.problema], ["Opções", d.opcoes], ["Riscos", d.riscos], ["Contexto", d.contexto]].filter(([, v]) => v).map(([l, v]) => (
                  <div key={l} style={{ background: "#1e293b", borderRadius: 8, padding: "8px 12px" }}>
                    <div style={{ fontSize: 10, color: "#475569", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 3 }}>{l}</div>
                    <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.4 }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Registrar Decisão">
        {[["contexto", "Contexto"], ["problema", "Problema"], ["opcoes", "Opções consideradas"], ["riscos", "Riscos identificados"], ["decisao", "Decisão tomada ✦"]].map(([f, l]) => (
          <div key={f} style={{ marginBottom: 14 }}>
            <label style={labelStyle}>{l}</label>
            <input style={inputStyle} value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />
          </div>
        ))}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
          <div>
            <label style={labelStyle}>Impacto</label>
            <select style={inputStyle} value={form.impacto} onChange={(e) => setForm({ ...form, impacto: e.target.value })}>
              {["alto", "medio", "baixo"].map((i) => <option key={i}>{i}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Projeto</label>
            <select style={inputStyle} value={form.projeto_id} onChange={(e) => setForm({ ...form, projeto_id: e.target.value })}>
              <option value="">— nenhum —</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button style={btnSecondary} onClick={() => setShowForm(false)}>Cancelar</button>
          <button style={btnPrimary} onClick={save}>Registrar</button>
        </div>
      </Modal>
    </div>
  );
}

// ─── SECTION: REVISÃO ─────────────────────────────────────────────────────────
function SectionRevisao({ tasks, projects, decisions }) {
  const [type, setType] = useState("semanal");
  const [answers, setAnswers] = useState({});
  const [saved, setSaved] = useState(false);

  const weekly = ["O que avançou esta semana?", "O que travou ou não aconteceu?", "Principais decisões tomadas", "Prioridades da próxima semana"];
  const monthly = ["Progresso dos projetos ativos", "Principais conquistas do mês", "Oportunidades identificadas", "Riscos e pontos de atenção", "Foco e objetivos do próximo mês"];

  const questions = type === "semanal" ? weekly : monthly;
  const done = tasks.filter((t) => t.status === "concluída").length;

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 11, color: "#f87171", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Reflexão & Aprendizado</div>
        <h2 style={{ margin: 0, fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 30, color: "#f1f5f9", fontWeight: 400 }}>Revisão</h2>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
        {[
          { label: "Tarefas concluídas", val: done, color: "#4ade80" },
          { label: "Projetos avançados", val: projects.filter(p => p.progresso > 0).length, color: "#60a5fa" },
          { label: "Decisões registradas", val: decisions.length, color: "#f59e0b" },
        ].map((s) => (
          <div key={s.label} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: "16px 18px", textAlign: "center" }}>
            <div style={{ fontSize: 32, fontWeight: 700, color: s.color, fontFamily: "'DM Serif Display', Georgia, serif" }}>{s.val}</div>
            <div style={{ fontSize: 11, color: "#475569", marginTop: 3 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Toggle */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20, background: "#0f172a", padding: 4, borderRadius: 10, width: "fit-content", border: "1px solid #1e293b" }}>
        {["semanal", "mensal"].map((t) => (
          <button key={t} onClick={() => setType(t)} style={{ background: type === t ? "#1e293b" : "transparent", color: type === t ? "#f1f5f9" : "#64748b", border: "none", borderRadius: 7, padding: "6px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer", textTransform: "capitalize" }}>{t}</button>
        ))}
      </div>

      {saved && (
        <div style={{ background: "#4ade8010", border: "1px solid #4ade8030", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#4ade80" }}>
          ✓ Revisão {type} salva com sucesso!
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {questions.map((q, i) => (
          <div key={i} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: 18 }}>
            <label style={{ display: "block", fontSize: 13, color: "#94a3b8", fontWeight: 600, marginBottom: 10 }}>
              <span style={{ color: "#f87171", marginRight: 8 }}>{i + 1}.</span>{q}
            </label>
            <textarea rows={3} style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6 }} placeholder="Sua reflexão..." value={answers[`${type}-${i}`] || ""} onChange={(e) => setAnswers({ ...answers, [`${type}-${i}`]: e.target.value })} />
          </div>
        ))}
      </div>

      <div style={{ marginTop: 20, display: "flex", justifyContent: "flex-end" }}>
        <button style={btnPrimary} onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 3000); }}>Salvar Revisão</button>
      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
const NAV = [
  { id: "hoje", label: "Hoje", icon: "◈", color: "#4ade80" },
  { id: "projetos", label: "Projetos", icon: "◇", color: "#60a5fa" },
  { id: "execucao", label: "Execução", icon: "◉", color: "#f59e0b" },
  { id: "ideias", label: "Ideias", icon: "◈", color: "#c084fc" },
  { id: "estrategia", label: "Estratégia", icon: "◆", color: "#60a5fa" },
  { id: "revisao", label: "Revisão", icon: "◎", color: "#f87171" },
];

export default function App() {
  const [page, setPage] = useState("hoje");
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [ideas, setIdeas] = useState(INITIAL_IDEAS);
  const [decisions, setDecisions] = useState(INITIAL_DECISIONS);

  const nav = NAV.find((n) => n.id === page);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=IBM+Plex+Mono:wght@400;600&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #020817; font-family: 'DM Sans', sans-serif; color: #f1f5f9; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 4px; }
        textarea { font-family: inherit; }
        select option { background: #0f172a; }
      `}</style>

      <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
        {/* Sidebar */}
        <div style={{ width: 220, background: "#020817", borderRight: "1px solid #0f172a", display: "flex", flexDirection: "column", padding: "24px 0", flexShrink: 0 }}>
          {/* Logo */}
          <div style={{ padding: "0 20px 28px", borderBottom: "1px solid #0f172a" }}>
            <div style={{ fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 18, color: "#f1f5f9", letterSpacing: "-0.02em" }}>Life OS</div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 9, color: "#334155", letterSpacing: "0.1em", marginTop: 2 }}>SISTEMA PESSOAL</div>
          </div>

          {/* Nav items */}
          <nav style={{ flex: 1, padding: "16px 12px", display: "flex", flexDirection: "column", gap: 2 }}>
            {NAV.map((n) => (
              <button key={n.id} onClick={() => setPage(n.id)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 8, background: page === n.id ? "#0f172a" : "transparent", border: page === n.id ? `1px solid ${n.color}18` : "1px solid transparent", color: page === n.id ? n.color : "#475569", cursor: "pointer", fontSize: 13, fontWeight: page === n.id ? 600 : 400, width: "100%", textAlign: "left", transition: "all 0.15s" }}
                onMouseEnter={e => { if (page !== n.id) e.currentTarget.style.color = "#94a3b8"; }}
                onMouseLeave={e => { if (page !== n.id) e.currentTarget.style.color = "#475569"; }}>
                <span style={{ fontSize: 14, opacity: 0.9 }}>{n.icon}</span>
                {n.label}
                {page === n.id && <div style={{ marginLeft: "auto", width: 4, height: 4, borderRadius: "50%", background: n.color }} />}
              </button>
            ))}
          </nav>

          {/* Bottom: quick stats */}
          <div style={{ padding: "0 16px", borderTop: "1px solid #0f172a", paddingTop: 16 }}>
            <div style={{ fontSize: 10, color: "#334155", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 10, fontFamily: "'IBM Plex Mono', monospace" }}>Hoje</div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: 11, color: "#475569" }}>{tasks.filter(t => t.status === "concluída").length} concluídas</span>
              <span style={{ fontSize: 11, color: "#4ade80" }}>{tasks.filter(t => t.data === today()).length} tarefas</span>
            </div>
          </div>
        </div>

        {/* Main content */}
        <main style={{ flex: 1, overflow: "auto", padding: "32px 40px", background: "#050d1b" }}>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            {page === "hoje" && <SectionHoje tasks={tasks} projects={projects} />}
            {page === "projetos" && <SectionProjetos projects={projects} setProjects={setProjects} tasks={tasks} ideas={ideas} setIdeas={setIdeas} />}
            {page === "execucao" && <SectionExecucao tasks={tasks} setTasks={setTasks} projects={projects} />}
            {page === "ideias" && <SectionIdeias ideas={ideas} setIdeas={setIdeas} setProjects={setProjects} />}
            {page === "estrategia" && <SectionEstrategia decisions={decisions} setDecisions={setDecisions} projects={projects} />}
            {page === "revisao" && <SectionRevisao tasks={tasks} projects={projects} decisions={decisions} />}
          </div>
        </main>
      </div>
    </>
  );
}
