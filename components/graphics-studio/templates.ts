import type { Design } from "@/types";
const G = (template: string, name: string, headline: string, sub: string, offer: string, bg: string, ink: string, accent: string, art: string, align: Design["align"] = "left"): Design => ({ id: template, template, name, headline, sub, offer, cta: "Order on WhatsApp", bg, ink, accent, font: "Manrope", align, y: 0, logo: true, art });
export const graphicTemplates: Design[] = [
  G("sale", "Sales promotions", "Weekend Sale", "Friday to Sunday only", "Save 25%", "#B3261E", "#FFFFFF", "#FFC857", "basket"),
  G("arrival", "New arrivals", "Just landed", "Fresh stock in store", "Come see it", "#14213D", "#FFFFFF", "#7DD3FC", "blender", "center"),
  G("product", "Product advertisements", "Cook it faster", "Non-stick pot set", "₦45,000", "#F1F2F6", "#151A2D", "#FFB703", "pot"),
  G("discount", "Discounts", "Half price", "Selected home items", "While stock lasts", "#FFC857", "#1D1503", "#FFFFFF", "mug"),
  G("offer", "Special offers", "Buy two get one", "On all mug sets", "This week", "#3B1C5A", "#FFFFFF", "#F9A8D4", "mug", "center"),
  G("thanks", "Customer appreciation", "Thank you", "for shopping with us", "We appreciate you", "#F4EBDD", "#2B2118", "#F59E0B", "basket", "center"),
  G("notice", "Business announcements", "We have moved", "12 Admiralty Way, Lekki", "Now open", "#0B3D3A", "#FFFFFF", "#A7F3D0", "basket"),
  G("season", "Seasonal promotions", "Festive deals", "Get your home ready", "From ₦6,500", "#145A32", "#FFFFFF", "#FCD34D", "pot", "center"),
];
