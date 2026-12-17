"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Bookmark, Download, Save } from "lucide-react";
import { useStore } from "@/lib/store";
import { cx, PLANS, uid, query } from "@/lib/utils";
import type { Design } from "@/types";
import { Button, FileButton, Input, Modal, Select, Switch, Tabs } from "@/components/ui";
import { Poster } from "@/components/graphics-studio/Poster";
import { graphicTemplates } from "@/components/graphics-studio/templates";
import { saveFile, svgToPng } from "@/components/graphics-studio/export";

export default function GraphicEditor() {
  const { account, designs, set, toast } = useStore();
  const [d, setD] = useState<Design>({ ...graphicTemplates[0], id: "new" });
  const [panel, setPanel] = useState<"text" | "style" | "media" | "templates">("text");
  const [busy, setBusy] = useState(false);
  const [exported, setExported] = useState<string | null>(null);
  const ref = useRef<SVGSVGElement>(null);
  const loaded = useRef(false);
  useEffect(() => {
    if (loaded.current) return;
    const p = query();
    const found = designs.find((x) => x.id === p.get("d")) ?? graphicTemplates.find((x) => x.template === p.get("t"));
    if (found) setD({ ...found, id: p.get("d") ? found.id : uid() });
    if (found || !p.get("d")) loaded.current = true;
  }, [designs]);
  const put = (x: Partial<Design>) => setD((s) => ({ ...s, ...x }));
  const save = (extra: Partial<Design> = {}) => { const next = { ...d, ...extra, id: d.id === "new" ? uid() : d.id }; setD(next); set("designs", (l) => [next, ...l.filter((x) => x.id !== next.id)]); };
  async function download() {
    setBusy(true);
    try {
      const png = await svgToPng(ref.current!);
      setExported(URL.createObjectURL(png));
      try {
        await saveFile(png, `${d.name.replace(/\W+/g, "-").toLowerCase() || "graphic"}.png`);
        save({ downloaded: true });
      } catch { toast("Not saved. Press and hold the image to keep a copy."); }
    } catch { toast("Export failed. Try removing the uploaded image."); }
    setBusy(false);
  }
  const credits = PLANS.find((p) => p.id === account.plan)!.credits;
  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-line bg-surface px-2 py-2 sm:px-4">
        <Button href="/dashboard/graphics" variant="ghost" className="btn-icon"><ArrowLeft size={18} /><span className="sr-only">Back to Graphics Studio</span></Button>
        <input aria-label="Design name" className="min-w-0 flex-1 rounded-md bg-transparent px-2 py-1 text-sm font-semibold" value={d.name} onChange={(e) => put({ name: e.target.value })} />
        <Button variant="ghost" size="sm" aria-label="Save as template" onClick={() => { save({ saved: true }); toast("Saved to your templates"); }}><Bookmark size={15} /><span className="hidden sm:inline">Save template</span></Button>
        <Button variant="secondary" size="sm" aria-label="Save" onClick={() => { save(); toast("Design saved"); }}><Save size={15} /><span className="hidden sm:inline">Save</span></Button>
        <Button size="sm" loading={busy} onClick={download}><Download size={15} />Download</Button>
      </header>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <main className="grid place-items-center bg-subtle p-4 lg:order-2 lg:flex-1 lg:p-8">
          <Poster d={d} business={account.business} svgRef={ref} className="aspect-square w-full max-w-[min(100%,calc(100dvh-9rem))] rounded-lg shadow-2xl max-lg:max-h-[55dvh]" />
          <p className="mt-3 text-xs text-muted">Square, 1080 × 1080. Your plan includes {credits} designs a month.</p>
        </main>
        <aside className="overflow-y-auto border-line bg-surface p-4 lg:order-1 lg:w-80 lg:border-r">
          <Tabs value={panel} onChange={setPanel} items={[["text", "Text"], ["style", "Style"], ["media", "Images"], ["templates", "Layouts"]]} className="mb-4 w-full [&>button]:flex-1" />
          <div className="grid gap-4">
            {panel === "text" && <>
              <Input label="Headline" maxLength={32} value={d.headline} onChange={(e) => put({ headline: e.target.value })} />
              <Input label="Supporting line" maxLength={38} value={d.sub} onChange={(e) => put({ sub: e.target.value })} />
              <Input label="Offer or price" maxLength={22} value={d.offer} onChange={(e) => put({ offer: e.target.value })} />
              <Input label="Call to action" maxLength={24} value={d.cta} onChange={(e) => put({ cta: e.target.value })} />
              <Select label="Font" value={d.font} onChange={(v) => put({ font: v })} options={["Manrope", "Georgia", "Arial"]} />
              <Select label="Alignment" value={d.align} onChange={(v) => put({ align: v as Design["align"] })} options={[["left", "Left"], ["center", "Centre"]]} />
              <label className="text-sm font-medium">Text position<input type="range" min={-50} max={50} value={d.y} onChange={(e) => put({ y: +e.target.value })} className="mt-2 w-full accent-[var(--primary)]" /></label>
            </>}
            {panel === "style" && <>
              <div><p className="mb-2 text-sm font-medium">Colour sets</p><div className="grid grid-cols-4 gap-2">{graphicTemplates.map((t) => <button type="button" key={t.id} aria-label={`${t.name} colours`} aria-pressed={d.bg === t.bg} onClick={() => put({ bg: t.bg, ink: t.ink, accent: t.accent })} className={cx("h-11 overflow-hidden rounded-lg border border-line", d.bg === t.bg && "ring-2 ring-primary")} style={{ background: t.bg }}><span className="mx-auto block size-4 rounded-full" style={{ background: t.accent }} /></button>)}</div></div>
              {(["bg", "ink", "accent"] as const).map((k) => <label key={k} className="flex items-center justify-between text-sm font-medium">{{ bg: "Background", ink: "Text", accent: "Highlight" }[k]}<input type="color" value={d[k]} onChange={(e) => put({ [k]: e.target.value })} className="h-9 w-16 rounded" /></label>)}
            </>}
            {panel === "media" && <>
              <FileButton label={d.image ? "Replace product photo" : "Upload product photo"} onFile={(v) => put({ image: v })} />
              {d.image && <Button variant="ghost" onClick={() => put({ image: undefined })}>Remove photo</Button>}
              <Switch label="Show business badge" hint={account.business} checked={d.logo} onChange={(v) => put({ logo: v })} />
            </>}
            {panel === "templates" && <div className="grid grid-cols-2 gap-2">{graphicTemplates.map((t) => <button type="button" key={t.id} onClick={() => setD({ ...t, id: d.id, image: d.image })} className={cx("overflow-hidden rounded-lg border-2", d.template === t.template ? "border-primary" : "border-transparent")} aria-label={t.name}><Poster d={t} business={account.business} className="w-full" /></button>)}</div>}
          </div>
        </aside>
      </div>
      <Modal open={!!exported} onClose={() => setExported(null)} title="Your graphic is ready">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {exported && <img src={exported} alt={d.name} className="w-full rounded-lg" />}
        <p className="mt-3 text-sm text-muted">If the download didn't start, press and hold (or right-click) the image to save it.</p>
      </Modal>
    </div>
  );
}
