"use client";
import { useState } from "react";
import { Copy, Eye, Pencil, Rocket } from "lucide-react";
import { useStore } from "@/lib/store";
import { slug } from "@/lib/utils";
import { BRAND } from "@/lib/brand";
import { Badge, Button, Card, DemoNote, Modal, More, PageHeader } from "@/components/ui";
import { SitePreview } from "@/components/website-builder/SitePreview";
import { templates } from "@/components/website-builder/templates";

export default function Website() {
  const { site, products, set, toast } = useStore();
  const [view, setView] = useState(false);
  const url = `${slug(site.name)}.${BRAND.domain}`;
  const live = site.status === "published";
  return (
    <>
      <PageHeader title="My Website" text="Manage what customers see when they visit you online.">
        <Button variant="secondary" onClick={() => setView(true)}><Eye size={16} />Preview</Button>
        <Button href="/dashboard/website/editor" variant="secondary"><Pencil size={16} />Edit website</Button>
        <Button onClick={() => { set("site", { ...site, status: "published", updated: "13 Dec 2026" }); toast("Website marked as published. Hosting activation is not enabled yet."); }} disabled={live}><Rocket size={16} />{live ? "Published" : "Publish"}</Button>
      </PageHeader>
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card><div className="max-h-[560px] overflow-y-auto rounded-lg border border-line"><SitePreview site={site} products={products} /></div></Card>
        <div className="grid content-start gap-4">
          <Card title="Status" action={<Badge tone={live ? "ok" : "warn"}>{live ? "Published" : "Draft changes"}</Badge>}>
            <dl className="grid gap-3 text-sm">
              <div><dt className="text-muted">Website address</dt><dd className="flex items-center justify-between gap-2"><b className="truncate">{url}</b><button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Copy address" onClick={() => navigator.clipboard?.writeText("https://" + url).then(() => toast("Address copied"), () => toast("Couldn't copy. Select the address instead."))}><Copy size={15} /></button></dd></div>
              <div><dt className="text-muted">Last updated</dt><dd className="font-semibold">{site.updated}</dd></div>
              <div><dt className="text-muted">Template</dt><dd className="font-semibold">{templates.find((t) => t.id === site.template)?.name}</dd></div>
            </dl>
            <div className="mt-4"><DemoNote>Custom subdomains go live once hosting is connected.</DemoNote></div>
          </Card>
          <Card title="Try another look" action={<More href="/dashboard/website/templates">All templates</More>}><p className="text-sm text-muted">Your text and products stay when you change template.</p></Card>
          {live && <Button variant="ghost" onClick={() => { set("site", { ...site, status: "draft" }); toast("Website moved to draft"); }}>Unpublish website</Button>}
        </div>
      </div>
      <Modal open={view} onClose={() => setView(false)} title="Website preview"><div className="max-h-[70dvh] overflow-y-auto rounded-lg border border-line"><SitePreview site={site} products={products} /></div></Modal>
    </>
  );
}
