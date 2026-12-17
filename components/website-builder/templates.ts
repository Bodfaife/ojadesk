import type { Site } from "@/types";
export type Template = { id: string; name: string; category: string; accent: string; font: Site["font"]; layout: Site["layout"]; paper: string; title: string; text: string; art: string[] };
const T = (id: string, name: string, category: string, accent: string, font: Site["font"], layout: Site["layout"], paper: string, title: string, text: string, art: string[]): Template => ({ id, name, category, accent, font, layout, paper, title, text, art });
export const templates: Template[] = [
  T("atelier", "Atelier", "Fashion and boutiques", "#1C1917", "classic", "centered", "#F7F3EE", "Pieces made to be noticed.", "New arrivals every Friday, with fitting help on WhatsApp.", ["basket", "mug", "kettle"]),
  T("table", "Table", "Restaurants", "#A63D1F", "friendly", "split", "#FFF8F0", "Hot food, ready when you are.", "Order for pickup or delivery around you.", ["pot", "mug", "truck"]),
  T("market", "Market", "General retail", "#1F6F54", "modern", "split", "#FFFFFF", "Everyday essentials, made easy.", "Quality items at fair prices, delivered to your door.", ["blender", "pot", "kettle"]),
  T("glow", "Glow", "Beauty and salons", "#9D3C6B", "classic", "split", "#FDF5F8", "Book your best look.", "Hair, nails and skin by people who take their time.", ["mug", "fan", "basket"]),
  T("oak", "Oak", "Furniture", "#7A4B25", "classic", "centered", "#F6F1EA", "Furniture that stays.", "Made to order and delivered fully assembled.", ["basket", "tool", "fan"]),
  T("brief", "Brief", "Professional services", "#1E3A8A", "modern", "centered", "#F8FAFD", "Expert help, clearly priced.", "Tell us what you need and get a quote within a day.", ["tool", "mug", "basket"]),
  T("route", "Route", "Logistics", "#C2410C", "modern", "split", "#FFFFFF", "Your package, on its way.", "Same-day pickup and delivery with updates you can trust.", ["truck", "tool", "basket"]),
];
export const fonts = { modern: "var(--font-display)", classic: "Georgia, 'Times New Roman', serif", friendly: "var(--font-sans)" };
