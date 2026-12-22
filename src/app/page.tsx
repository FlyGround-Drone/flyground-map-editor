"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ArrowRight, Trash2, Upload } from "lucide-react";
import { Brand } from "@/components/brand";
import { LanguageMenu } from "@/components/preferences";
import { useWords } from "@/components/studio/words";
import { blank, drafts, remember, restore, type Draft } from "@/modules/studio/document";
const Editor = dynamic(() => import("@/components/studio/editor"), { ssr: false });

export default function Home() {
  const w = useWords(), [current, show] = useState<Draft>(), [rows, list] = useState<Draft[]>([]);
  const [error, fail] = useState(false);
  function exit() { show(undefined); }
  useEffect(() => {
    let active = true;
    if (!current) drafts("local").then(items => { if (active) list(items); }).catch(() => fail(true));
    return () => { active = false; };
  }, [current]);
  if (current) return <Editor key={current.id} user="local" limited={false} initial={current} open={show} exit={exit} />;
  return <div className="home-shell">
    <header className="site-header"><Brand/><LanguageMenu inline /></header>
    <main id="main" className="library-main">
      <div className="library-heading">
        <div><h1>{w("build")}<span className="orange-dot">.</span></h1><p>{w("buildHint")}</p></div>
      </div>
      <div className="st">
        <button className="primary" onClick={() => show(blank(w("untitled")))}>{w("new")} <ArrowRight /></button>
        <label className="inline-flex cursor-pointer items-center gap-2 p-3">
          <Upload size={16}/> {w("file")} (.json)
          <input type="file" className="sr-only" accept=".json" onChange={async event => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            try { const project = await restore(file); fail(false); show(project); }
            catch { fail(true); }
          }} />
        </label>
        {error && <p role="alert">{w("failed")}</p>}
        {rows.length > 0 && <h2>{w("drafts")}</h2>}
        {rows.map(d => <div key={d.id} className="st-row">
          <button onClick={() => show(d)}>{d.manifest.name}</button>
          <button aria-label={w("remove")} onClick={async () => {
            if (!confirm(w("remove") + " · " + d.manifest.name + "?")) return;
            try { await remember("local", d, true); list(await drafts("local")); } catch { fail(true); }
          }}><Trash2 /></button>
        </div>)}
      </div>
    </main>
  </div>;
}
