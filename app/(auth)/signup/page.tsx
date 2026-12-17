import { AuthForm, AuthFrame } from "@/components/auth/Auth";
export const metadata = { title: "Create your account" };
export default function Page() { return <AuthFrame title="Create your account" text="Set up your business in a few minutes."><AuthForm mode="signup" /></AuthFrame>; }
