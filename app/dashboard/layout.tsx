"use client";
import { AppShell } from "@/components/layout/AppShell";
import { AuthGate } from "@/components/auth/AuthGate";
export default function Layout({children}:{children:React.ReactNode}){return <AuthGate mode="business"><AppShell>{children}</AppShell></AuthGate>;}
