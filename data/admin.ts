/** Fictional platform records for the admin demo. */
export type Sub = { id: string; business: string; owner: string; city: string; plan: "starter" | "growth"; status: "Active" | "Suspended" | "Cancelled"; joined: string; renews: string; storage: number };
const row = (id: string, business: string, owner: string, city: string, plan: Sub["plan"], status: Sub["status"], joined: string, storage: number): Sub => ({ id, business, owner, city, plan, status, joined, renews: status === "Active" ? `${3 + (+id % 24)} Jan 2027` : "Not renewing", storage });
export const subs: Sub[] = [
  row("1", "GreenLeaf Stores", "Adaeze Okafor", "Lagos", "growth", "Active", "4 Oct", 212), row("2", "Mama Tee Kitchen", "Temitope Alade", "Ibadan", "starter", "Active", "11 Oct", 64),
  row("3", "Kano Fabrics Hub", "Musa Ibrahim", "Kano", "growth", "Active", "19 Oct", 388), row("4", "Glow by Ife", "Ifeoma Nwosu", "Enugu", "starter", "Active", "2 Nov", 91),
  row("5", "Oakline Furniture", "Chidi Obi", "Port Harcourt", "growth", "Suspended", "8 Nov", 455), row("6", "SwiftDrop Logistics", "Bola Ajayi", "Abuja", "starter", "Cancelled", "15 Nov", 12),
  row("7", "CarePoint Pharmacy", "Grace Udo", "Uyo", "growth", "Active", "29 Nov", 140), row("8", "Zee Thrift", "Zainab Sani", "Kaduna", "starter", "Active", "7 Dec", 38),
];
