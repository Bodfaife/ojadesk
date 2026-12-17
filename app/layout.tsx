import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/manrope";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { BRAND } from "@/lib/brand";
import { PwaRegister } from "@/components/pwa/PwaRegister";
export const metadata: Metadata = { title: { default: `${BRAND.name}: ${BRAND.tagline}`, template: `%s | ${BRAND.name}` }, description: "Website, graphics, customers and enquiries for Nigerian small businesses, in one place.", manifest: "/manifest.webmanifest", applicationName: BRAND.name, appleWebApp: { capable: true, statusBarStyle: "default", title: BRAND.name }, icons: { icon: "/icon.svg", apple: "/icon.svg" } };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en-NG" suppressHydrationWarning><body><StoreProvider><PwaRegister />{children}</StoreProvider></body></html>;
}
