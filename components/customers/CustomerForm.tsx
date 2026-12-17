"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/utils";
import type { Customer } from "@/types";
import { Button, Input, Select } from "@/components/ui";

export function CustomerForm({ customer, done }: { customer?: Customer; done: () => void }) {
  const { saveCustomer, toast } = useStore();
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ name: customer?.name ?? "", phone: customer?.phone ?? "", email: customer?.email ?? "", source: customer?.source ?? "WhatsApp" });
  const [err, setErr] = useState<Record<string, string>>({});
  return (
    <form noValidate className="grid gap-4" onSubmit={async (e) => {
      e.preventDefault();
      const x: Record<string, string> = {};
      if (!f.name.trim()) x.name = "Enter the customer's name.";
      if (f.phone.replace(/\D/g, "").length < 10) x.phone = "Enter a full phone number.";
      if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) x.email = "Check the email address.";
      setErr(x);
      if (Object.keys(x).length) return;
      setBusy(true);
      try { await saveCustomer(customer ? { ...customer, ...f } : { id: uid(), ...f, last: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" }), notes: [], enquiries: [] }, !customer); toast(customer ? "Customer updated" : "Customer added"); done(); }
      catch (e) { setErr({ name: e instanceof Error ? e.message : "Could not save customer." }); }
      finally { setBusy(false); }
    }}>
      <Input label="Full name" value={f.name} error={err.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <Input label="Phone number" type="tel" value={f.phone} error={err.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
      <Input label="Email (optional)" type="email" value={f.email} error={err.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      <Select label="How did they find you?" value={f.source} onChange={(v) => setF({ ...f, source: v })} options={["WhatsApp", "Instagram", "Facebook", "Website", "Walk-in", "Referral"]} />
      <Button type="submit" loading={busy}>{customer ? "Save changes" : "Add customer"}</Button>
    </form>
  );
}
