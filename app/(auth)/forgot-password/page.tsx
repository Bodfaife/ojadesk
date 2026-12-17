import { AuthForm, AuthFrame } from "@/components/auth/Auth";
export const metadata = { title: "Forgot your password?" };
export default function Page() { return <AuthFrame title="Forgot your password?" text="Enter your email and we will send a reset link."><AuthForm mode="forgot" /></AuthFrame>; }
