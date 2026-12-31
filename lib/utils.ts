export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export const naira = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 30) || "yourbusiness";
export const uid = () => Math.random().toString(36).slice(2, 9);
export const initials = (s: string) => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
export const PLANS = [
  { id: "starter", name: "OjaDesk", price: 0, blurb: "Everything you need to run your business online, with no monthly subscription.", credits: 15, products: 30,
    features: ["Business website on a free subdomain", "Up to 30 products and services", "15 graphic designs a month", "Customer records and follow-up reminders", "WhatsApp button on your website", "Basic business overview"] },
] as const;
/** Query string of the current page. */
export const query = () => new URLSearchParams((window as unknown as { __query?: string }).__query ?? window.location.search);
