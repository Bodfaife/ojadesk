import { AuthForm, AuthFrame } from "@/components/auth/Auth";
export const metadata = { title: "Welcome back" };
export default function Page() { return <AuthFrame title="Welcome back" text="Log in to manage your business."><AuthForm mode="login" /></AuthFrame>; }
