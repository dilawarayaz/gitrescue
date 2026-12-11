"use client";
import { useEffect, useMemo, useState } from "react";
import { SCENARIOS, CATEGORIES, DANGER_META, searchScenarios, type Inputs } from "../lib/git";

export default function Home() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [selectedId, setSelectedId] = useState("undo-commit-keep");
  const [inputs, setInputs] = useState<Inputs>({ branch: "feature/login", file: "src/app.ts", commit: "a1b2c3d", remote: "origin", message: "fix: correct the thing", count: 3 });
  const [copied, setCopied] = useState(false);
  const [favs, setFavs] = useState<string[]>([]);
  const [showFavs, setShowFavs] = useState(false);

  useEffect(() => { try { setFavs(JSON.parse(localStorage.getItem("gitrescue-favs") || "[]")); } catch {} }, []);
  const toggleFav = (id: string) => setFavs(prev => { const n = prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]; localStorage.setItem("gitrescue-favs", JSON.stringify(n)); return n; });

  const list = useMemo(() => searchScenarios(query, cat).filter(s => !showFavs || favs.includes(s.id)), [query, cat, showFavs, favs]);
  const sel = SCENARIOS.find(s => s.id === selectedId) || SCENARIOS[0];
  const result = sel.build(inputs);
  const script = result.commands.join("\n");
  const meta = DANGER_META[sel.danger];
  const set = (k: keyof Inputs, v: string | number) => setInputs(p => ({ ...p, [k]: v }));
  const copy = async () => { await navigator.clipboard.writeText(script); setCopied(true); setTimeout(() => setCopied(false), 1800); };
  const download = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([`# ${sel.title}\n${script}\n`], { type: "text/plain" })); a.download = "gitrescue-commands.sh"; a.click(); };

  const fields: { k: keyof Inputs; label: string; ph: string }[] = [
    { k: "branch", label: "Branch name", ph: "feature/login" }, { k: "file", label: "File path", ph: "src/app.ts" },
    { k: "commit", label: "Commit hash", ph: "a1b2c3d" }, { k: "remote", label: "Remote", ph: "origin" },
    { k: "message", label: "Commit message", ph: "fix: ..." },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <header className="text-center">
        <div className="text-5xl">🛟</div>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight">GitRescue</h1>
        <p className="mx-auto mt-2 max-w-2xl text-slate-600">“I committed to the wrong branch…” — pick your situation and get the <b>exact, safe Git commands</b> to fix it, with a plain-English explanation and a danger rating. No more panic-Googling.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-white px-3 py-1 shadow-sm">{SCENARIOS.length} rescue scenarios</span>
          <span className="rounded-full bg-white px-3 py-1 shadow-sm">🟢 Safe · 🟡 Caution · 🔴 Destructive ratings</span>
          <span className="rounded-full bg-white px-3 py-1 shadow-sm">100% client-side · nothing uploaded</span>
        </div>
      </header>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search: undo commit, stash, deleted branch, force push…" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 shadow-sm outline-none focus:border-indigo-500" />
        <button onClick={() => setShowFavs(!showFavs)} className={`shrink-0 rounded-xl px-4 py-3 font-semibold shadow-sm ${showFavs ? "bg-amber-400 text-slate-900" : "bg-white"}`}>★ Favourites ({favs.length})</button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {CATEGORIES.map(c => <button key={c} onClick={() => setCat(c)} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${cat === c ? "bg-indigo-600 text-white" : "bg-white shadow-sm"}`}>{c}</button>)}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="space-y-2 lg:col-span-2">
          {list.length === 0 && <p className="rounded-xl bg-white p-4 text-slate-500 shadow-sm">No scenario matches. Try “undo”, “stash” or “recover”.</p>}
          {list.map(s => (
            <button key={s.id} onClick={() => setSelectedId(s.id)} className={`w-full rounded-xl p-4 text-left shadow-sm transition ${s.id === sel.id ? "bg-indigo-600 text-white" : "bg-white hover:bg-indigo-50"}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold">{s.title}</span>
                <span className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${DANGER_META[s.danger].cls}`}><span className={`h-2 w-2 rounded-full ${DANGER_META[s.danger].dot}`} />{DANGER_META[s.danger].label}</span>
              </div>
              <p className={`mt-1 text-sm ${s.id === sel.id ? "text-indigo-100" : "text-slate-500"}`}>{s.problem}</p>
              <p className={`mt-1 text-[11px] font-bold uppercase tracking-wide ${s.id === sel.id ? "text-indigo-200" : "text-slate-400"}`}>{s.category}</p>
            </button>
          ))}
        </section>

        <section className="lg:col-span-3">
          <div className="sticky top-6 rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div><h2 className="text-2xl font-extrabold">{sel.title}</h2><p className="mt-1 text-slate-600">{sel.problem}</p></div>
              <button onClick={() => toggleFav(sel.id)} className="text-2xl" title="Save to favourites">{favs.includes(sel.id) ? "★" : "☆"}</button>
            </div>

            {sel.needs.length > 0 && (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {fields.filter(f => sel.needs.includes(f.k)).map(f => (
                  <label key={f.k} className="text-sm font-semibold text-slate-600">{f.label}
                    <input value={String(inputs[f.k])} placeholder={f.ph} onChange={e => set(f.k, e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm outline-none focus:border-indigo-500" />
                  </label>
                ))}
                {sel.needs.includes("count") && (
                  <label className="text-sm font-semibold text-slate-600">Number of commits
                    <input type="number" min={1} max={50} value={inputs.count} onChange={e => set("count", Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm outline-none focus:border-indigo-500" />
                  </label>
                )}
              </div>
            )}

            <div className="mt-5 overflow-hidden rounded-xl bg-slate-900">
              <div className="flex items-center justify-between px-4 py-2 text-xs font-bold text-slate-400"><span>TERMINAL</span><span className={`rounded-full px-2 py-0.5 ${meta.cls}`}>{meta.label}</span></div>
              <pre className="overflow-x-auto px-4 pb-4 font-mono text-sm leading-6 text-emerald-300">{result.commands.map(c => c.startsWith("#") ? c : `$ ${c}`).join("\n")}</pre>
            </div>

            {result.warning && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">⚠️ {result.warning}</p>}
            <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-slate-600">{result.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>

            <div className="mt-5 flex flex-wrap gap-2">
              <button onClick={copy} className="rounded-xl bg-indigo-600 px-5 py-2.5 font-bold text-white hover:bg-indigo-700">{copied ? "Copied ✓" : "Copy commands"}</button>
              <button onClick={download} className="rounded-xl bg-slate-100 px-5 py-2.5 font-bold hover:bg-slate-200">Download .sh</button>
            </div>
            <p className="mt-4 text-xs text-slate-400">Golden rule: before anything destructive, run <code className="font-mono">git status</code> and consider a WIP commit or stash first. Almost everything in Git is recoverable via <code className="font-mono">git reflog</code> for ~90 days.</p>
          </div>
        </section>
      </div>

      <footer className="mt-12 text-center text-sm text-slate-500">Built by <b>Dilawar Ayaz</b> · Next.js + TypeScript + Tailwind · Free forever, no sign-up</footer>
    </main>
  );
}
