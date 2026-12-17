"use client";
import { AuthGate } from "@/components/auth/AuthGate";
export default function Layout({children}:{children:React.ReactNode}){return <AuthGate mode="onboarding">{children}</AuthGate>;}
