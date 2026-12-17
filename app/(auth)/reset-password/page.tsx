import { AuthForm, AuthFrame } from "@/components/auth/Auth";
export const metadata = { title: "Choose a new password" };
export default function Page() { return <AuthFrame title="Choose a new password" text="Make it something you haven't used before."><AuthForm mode="reset" /></AuthFrame>; }
