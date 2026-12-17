import Link from "next/link";
import { BRAND } from "@/lib/brand";

export function Mark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <rect width="32" height="32" rx="9" fill="#2448dc" />
      <path d="M8.2 12.2h15.6l1.5 12.1c.2 1.5-1 2.7-2.5 2.7H9.2c-1.5 0-2.7-1.2-2.5-2.7l1.5-12.1z" fill="#fff"/>
      <path d="M12 13v-2.2C12 7.8 13.7 6 16 6s4 1.8 4 4.8V13" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"/>
      <path d="M16 15.1c-3.4 0-5.8 2.4-5.8 5.3 0 1.8.8 3.1 2.4 4.2l1.8-2.2c-.8-.5-1.3-1.2-1.3-2.1 0-1.5 1.1-2.6 2.7-2.6 1.1 0 2 .5 2.5 1.4h2.9c-.6-2.4-2.6-4-5.2-4z" fill="#2448dc"/>
      <path d="m15.8 20.8-2.5 3.4h3.8c.8 0 1.5-.3 2-1l3.2-4.2h-3.8c-1.1 0-2 .5-2.7 1.8z" fill="#f2a93b"/>
    </svg>
  );
}
export function Logo({ href = "/", compact }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label={BRAND.name}>
      <Mark />
      {!compact && <span className="font-display text-[15px] font-extrabold tracking-tight">{BRAND.name}</span>}
    </Link>
  );
}
