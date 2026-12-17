"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { slug } from "@/lib/utils";
import { BRAND } from "@/lib/brand";
import { Button, Card, DemoNote, Input, PageHeader, Switch, Tabs, Textarea } from "@/components/ui";
import { PlanPanel } from "@/components/billing/PlanPanel";

const tabs: [string, string][] = [["business", "Business profile"], ["account", "Personal account"], ["website", "Website"], ["notifications", "Notifications"], ["security", "Security"], ["subscription", "Subscription"]];
export default function SettingsPage() {
  const { account, site, set, toast, theme, toggleTheme } = useStore();
  const [tab, setTab] = useState("business");
  const [notify, setNotify] = useState({ enquiries: true, followups: true, weekly: false, news: false });
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const save = (keys: (keyof typeof account)[]) => (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const x = Object.fromEntries(keys.filter((k) => !String(d.get(k)).trim()).map((k) => [k, "This can't be empty."]));
    setErr(x);
    if (Object.keys(x).length) return;
    set("account", (a) => ({ ...a, ...Object.fromEntries(keys.map((k) => [k, String(d.get(k))])) }));
    toast("Settings saved");
  };
  const form = (fields: [keyof typeof account, string][]) => (
    <form key={tab + account.business + account.email} onSubmit={save(fields.map((f) => f[0]))} noValidate className="grid max-w-xl gap-4">
      {fields.map(([k, l]) => <Input key={k} name={k} label={l} defaultValue={account[k]} error={err[k]} />)}
      <Button type="submit" className="justify-self-start">Save changes</Button>
    </form>
  );
  return (
    <>
      <PageHeader title="Settings" />
      <Tabs className="mb-5" value={tab} onChange={(v) => { setTab(v); setErr({}); }} items={tabs} />
      {tab === "subscription" ? <PlanPanel /> : (
        <Card title={tabs.find((t) => t[0] === tab)![1]}>
          {tab === "business" && form([["business", "Business name"], ["category", "Category"], ["description", "Description"], ["city", "City"], ["state", "State"]])}
          {tab === "account" && form([["fullName", "Full name"], ["email", "Email"], ["phone", "Phone number"]])}
          {tab === "website" && <div className="grid max-w-xl gap-4">
            <Input label="Website name" value={site.name} onChange={(e) => set("site", (s) => ({ ...s, name: e.target.value, status: "draft" }))} hint={`Address: ${slug(site.name)}.${BRAND.domain}`} />
            <Textarea label="About your business" value={site.about} onChange={(v) => set("site", (s) => ({ ...s, about: v, status: "draft" }))} />
            <Switch label="Website is published" checked={site.status === "published"} onChange={(v) => set("site", (s) => ({ ...s, status: v ? "published" : "draft" }))} />
            <Button href="/dashboard/website/editor" variant="secondary" className="justify-self-start">Open website editor</Button>
          </div>}
          {tab === "notifications" && <div className="max-w-xl divide-y divide-line">
            {([["enquiries", "New enquiries", "When a customer sends a message"], ["followups", "Follow-up reminders", "On the day you chose"], ["weekly", "Weekly summary", "Visitors and enquiries, every Monday"], ["news", "Product news", "New features from us"]] as const).map(([k, l, h]) => <Switch key={k} label={l} hint={h} checked={notify[k]} onChange={(v) => { setNotify({ ...notify, [k]: v }); toast("Preference saved for this session"); }} />)}
            <Switch label="Dark mode" hint="Applies to this device" checked={theme === "dark"} onChange={toggleTheme} />
          </div>}
          {tab === "security" && <form noValidate className="grid max-w-md gap-4" onSubmit={(e) => { e.preventDefault(); const x: Record<string, string> = {}; if (!pw.current) x.current = "Enter your current password."; if (pw.next.length < 8) x.next = "Use at least 8 characters."; if (pw.next !== pw.confirm) x.confirm = "The passwords don't match."; setErr(x); if (!Object.keys(x).length) { setPw({ current: "", next: "", confirm: "" }); toast("Demo: password form is valid. Nothing was stored."); } }}>
            {([["current", "Current password"], ["next", "New password"], ["confirm", "Confirm new password"]] as const).map(([k, l]) => <Input key={k} type="password" label={l} value={pw[k]} error={err[k]} onChange={(e) => setPw({ ...pw, [k]: e.target.value })} />)}
            <Button type="submit" className="justify-self-start">Update password</Button>
            <DemoNote>Sign-in security will be handled by Supabase Auth.</DemoNote>
          </form>}
        </Card>
      )}
    </>
  );
}
