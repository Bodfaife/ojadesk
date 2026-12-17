import type { Account, Conversation, Customer, Design, Product, Site } from "@/types";
export const demoAccount: Account = { fullName: "Adaeze Okafor", email: "hello@greenleaf.example", phone: "0801 234 5678", business: "GreenLeaf Stores", category: "General retail", description: "Home and kitchen essentials, delivered across Lagos.", state: "Lagos", city: "Lekki", plan: "starter" };
export const demoSite: Site = { template: "market", accent: "#1F6F54", font: "modern", name: "GreenLeaf Stores", heroTitle: "Everyday essentials, made easy.", heroText: "Quality home and kitchen items at fair prices, delivered anywhere in Lagos.", cta: "Shop the collection", layout: "split", columns: 3, sections: { products: true, services: true, about: true, location: true, whatsapp: true }, nav: ["Shop", "Services", "About", "Contact"], about: "We are a family-run store in Lekki. We test what we sell and we answer our messages.", phone: "0801 234 5678", whatsapp: "0801 234 5678", email: "hello@greenleaf.example", address: "12 Admiralty Way, Lekki, Lagos", footer: "© GreenLeaf Stores", status: "published", updated: "12 Dec 2026" };
const P = (id: string, name: string, price: number, category: string, art: string, extra: Partial<Product> = {}): Product => ({ id, name, price, category, art, description: `${name} from GreenLeaf Stores.`, kind: "product", stock: "in", ...extra });
export const demoProducts: Product[] = [
  P("p1", "3-in-1 Blender", 38500, "Kitchen", "blender", { discount: 34000 }),
  P("p2", "Non-stick pot set", 45000, "Kitchen", "pot"),
  P("p3", "Electric kettle 1.8L", 14500, "Appliances", "kettle", { stock: "low" }),
  P("p4", "Standing fan", 42000, "Appliances", "fan"),
  P("p5", "Storage basket", 6500, "Home", "basket"),
  P("p6", "Ceramic mug set", 9800, "Home", "mug", { stock: "out" }),
  P("p7", "Home delivery (Lekki)", 2500, "Services", "truck", { kind: "service", description: "Same-day delivery within Lekki." }),
  P("p8", "Appliance setup", 5000, "Services", "tool", { kind: "service", description: "We install and test your appliance." }),
];
const C = (id: string, name: string, source: string, last: string, q: string, status: "Open" | "Replied" | "Closed", followUp?: string): Customer => ({ id, name, source, last, followUp, phone: "080" + (id.charCodeAt(1) * 1234567).toString().slice(0, 8), email: name.split(" ")[0].toLowerCase() + "@mail.example", notes: id === "c1" ? [{ id: "n1", text: "Prefers WhatsApp. Usually buys for her mother as well.", date: "2 Dec" }] : [], enquiries: [{ id: "e" + id, text: q, date: last, status }] });
export const demoCustomers: Customer[] = [
  C("c1", "Amaka Mbah", "WhatsApp", "13 Dec", "Hi, is the new blender available?", "Open", "2026-12-14"),
  C("c2", "Tobi Ogunleye", "Instagram", "13 Dec", "Please, do you deliver to Lekki?", "Open"),
  C("c3", "Emeka Kalu", "Website", "12 Dec", "I'd like to make a bulk order.", "Replied", "2026-12-16"),
  C("c4", "Halima Bello", "Walk-in", "9 Dec", "Do you have the pot set in red?", "Closed"),
  C("c5", "Femi Adeyemi", "Facebook", "5 Dec", "What time do you close on Sundays?", "Closed"),
  C("c6", "Ngozi Eze", "Referral", "28 Nov", "Can I pay on delivery?", "Replied"),
];
const V = (id: string, name: string, channel: Conversation["channel"], unread: number, msgs: [("them" | "me"), string, string][], archived = false): Conversation => ({ id, name, channel, unread, archived, messages: msgs.map(([from, text, time], i) => ({ id: id + i, from, text, time })) });
export const demoConversations: Conversation[] = [
  V("v1", "Amaka Mbah", "whatsapp", 2, [["them", "Good morning", "9:40"], ["them", "Hi, is the new blender available?", "9:42"]]),
  V("v2", "Tobi Ogunleye", "instagram", 1, [["them", "Please, do you deliver to Lekki?", "9:18"]]),
  V("v3", "Emeka Kalu", "facebook", 0, [["them", "I'd like to make a bulk order. 20 kettles.", "Yesterday"], ["me", "Thank you, Emeka. I'll send a quote this morning.", "Yesterday"]]),
  V("v4", "Halima Bello", "whatsapp", 0, [["them", "Do you have the pot set in red?", "Tue"], ["me", "Only black and grey for now.", "Tue"], ["them", "Okay, thank you", "Tue"]]),
  V("v5", "Femi Adeyemi", "facebook", 0, [["them", "What time do you close on Sundays?", "5 Dec"], ["me", "We close at 4pm on Sundays.", "5 Dec"]], true),
];
export const demoDesigns: Design[] = [
  { id: "d1", name: "December sale", template: "sale", headline: "December Sale", sub: "Kitchen and home essentials", offer: "Up to 20% off", cta: "Order on WhatsApp", bg: "#B3261E", ink: "#FFFFFF", accent: "#FFC857", font: "Manrope", align: "left", y: 0, logo: true, art: "pot", downloaded: true },
  { id: "d2", name: "New blender", template: "arrival", headline: "Just landed", sub: "3-in-1 blender with glass jar", offer: "₦34,000", cta: "Send us a message", bg: "#14213D", ink: "#FFFFFF", accent: "#7DD3FC", font: "Manrope", align: "center", y: 0, logo: true, art: "blender", saved: true },
  { id: "d3", name: "Thank you note", template: "thanks", headline: "Thank you", sub: "for shopping with us this year", offer: "We appreciate you", cta: "See you in 2027", bg: "#F4EBDD", ink: "#2B2118", accent: "#C2410C", font: "Georgia", align: "center", y: 0, logo: true, art: "mug" },
];
export const visitors = [31,36,29,42,48,44,39,35,41,52,47,40,38,45,58,61,49,43,40,46,55,63,57,48,44,51,66,72,59,62];
export const enquiries = visitors.map((v, i) => Math.max(0, Math.round(v / 30) + (i % 3) - 1));
export const total = (a: number[]) => a.reduce((x, y) => x + y, 0);
