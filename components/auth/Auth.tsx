"use client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, MailCheck } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { useStore } from "@/lib/store";
import { signUp,signIn,verifyEmail,resendCode,sendReset,updatePassword } from "@/lib/supabase";
import { Button, Input } from "@/components/ui";
import { Logo } from "@/components/layout/Logo";
export function AuthFrame({title,text,children}:{title:string;text:ReactNode;children:ReactNode}){return <div className="grid min-h-dvh bg-surface lg:grid-cols-[5fr_6fr]"><aside className="hidden flex-col justify-between bg-[#14205c] p-12 text-white lg:flex"><span className="font-display text-lg font-extrabold">{BRAND.name}</span><div><p className="font-display text-4xl font-extrabold leading-tight tracking-tight">{BRAND.tagline}</p><ul className="mt-8 grid max-w-sm gap-3 text-sm">{["Your website, ready to share","Graphics for every sale and new arrival","Every customer and follow-up in one list"].map(t=><li key={t} className="rounded-xl bg-white/10 p-4">✓ {t}</li>)}</ul></div><p className="text-sm text-white/70">A product of {BRAND.parent}</p></aside><main className="flex flex-col p-5 sm:p-10"><div className="lg:invisible"><Logo/></div><div className="m-auto w-full max-w-sm py-10"><h1 className="!text-3xl">{title}</h1><p className="mb-7 mt-2 text-sm text-muted">{text}</p>{children}</div></main></div>}
type Mode="signup"|"login"|"forgot"|"reset";
export function AuthForm({mode}:{mode:Mode}){const router=useRouter();const {refreshAuth}=useStore();const [v,setV]=useState({name:"",email:"",phone:"",password:"",confirm:""});const [error,setError]=useState("");const [busy,setBusy]=useState(false);const [done,setDone]=useState(false);const change=(k:keyof typeof v)=>(e:React.ChangeEvent<HTMLInputElement>)=>setV(s=>({...s,[k]:e.target.value}));async function submit(e:FormEvent){e.preventDefault();setError("");if(mode==="signup"&&v.name.trim().split(/\s+/).length<2)return setError("Enter your first and last name.");if(mode!=="reset"&&!/^\S+@\S+\.\S+$/.test(v.email))return setError("Enter a valid email address.");if(mode==="signup"&&!/^(\+?234|0)[789]\d{9}$/.test(v.phone.replace(/[\s-]/g,"")))return setError("Enter a valid Nigerian phone number.");if(mode!=="forgot"&&mode!=="reset"&&v.password.length<8)return setError("Use a password with at least 8 characters.");if((mode==="signup"||mode==="reset")&&v.password!==v.confirm)return setError("The passwords do not match.");setBusy(true);try{if(mode==="signup"){await signUp(v.email,v.password,v.name,v.phone);sessionStorage.setItem("ojadesk-new-year-celebration","signup");sessionStorage.setItem("ojadesk-pending-email",v.email);await refreshAuth();router.replace("/verify-email");}else if(mode==="login"){await signIn(v.email,v.password);sessionStorage.setItem("ojadesk-new-year-celebration","login");await refreshAuth();router.replace("/dashboard");}else if(mode==="forgot"){await sendReset(v.email);setDone(true);}else{await updatePassword(v.password);router.replace("/login");}}catch(e){setError(e instanceof Error?e.message:"Something went wrong. Please try again.");}finally{setBusy(false);}}
if(done)return <div className="grid gap-3 rounded-2xl border border-line p-6 text-center"><MailCheck className="mx-auto"/><h2>Check your email</h2><p className="text-sm text-muted">If an account exists for {v.email}, a password reset link has been sent.</p><Button href="/login">Back to log in</Button></div>;
return <form onSubmit={submit} noValidate className="grid gap-4">{error&&<p role="alert" className="flex gap-2 rounded-lg bg-bad-soft p-3 text-sm text-bad"><AlertCircle size={18}/>{error}</p>}{mode==="signup"&&<Input label="Full name" value={v.name} onChange={change("name")}/ >}{mode!=="reset"&&<Input label="Email" type="email" value={v.email} onChange={change("email")}/ >}{mode==="signup"&&<Input label="Phone number" type="tel" value={v.phone} onChange={change("phone")}/ >}{mode!=="forgot"&&<Input label={mode==="reset"?"New password":"Password"} type="password" value={v.password} onChange={change("password")}/ >}{(mode==="signup"||mode==="reset")&&<Input label="Confirm password" type="password" value={v.confirm} onChange={change("confirm")}/ >}{mode==="login"&&<Link href="/forgot-password" className="justify-self-end text-sm font-semibold text-primary">Forgot password?</Link>}<Button type="submit" size="lg" loading={busy}>{({signup:"Create account",login:"Log in",forgot:"Send reset link",reset:"Update password"})[mode]}</Button><p className="text-center text-sm text-muted">{mode==="signup"?<>Have an account? <Link href="/login" className="font-semibold text-primary">Log in</Link></>:mode==="login"?<>New here? <Link href="/signup" className="font-semibold text-primary">Create an account</Link></>:<Link href="/login" className="font-semibold text-primary">Back to log in</Link>}</p></form>}
export function Verify(){
  const {refreshAuth,authStatus,user}=useStore();
  const [code,setCode]=useState("");
  const [password,setPassword]=useState("");
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const [checking,setChecking]=useState(false);
  const [showAlternate,setShowAlternate]=useState(false);
  const router=useRouter();
  const email=typeof window!=="undefined"?sessionStorage.getItem("ojadesk-pending-email")??"":"";
  useEffect(()=>{
    if(authStatus==="authenticated"&&user?.email&&email&&email.toLowerCase()===user.email.toLowerCase()){
      sessionStorage.removeItem("ojadesk-pending-email");
      router.replace("/onboarding");
    }
  },[authStatus,user,email,router]);
  if(authStatus==="authenticated"&&user?.email&&(!email||email.toLowerCase()!==user.email.toLowerCase())){
    return <AuthFrame title="Account confirmed successfully" text="Your email address has been verified and your OjaDesk account is ready.">
      <div className="grid justify-items-center gap-4 rounded-2xl border border-line p-6 text-center">
        <div className="grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={34}/></div>
        <div><h2 className="font-semibold">Email verified!</h2><p className="mt-2 text-sm text-muted">You can now return to the phone where you started creating your account and continue with onboarding.</p></div>
        <Button href="/">Return to OjaDesk</Button>
      </div>
    </AuthFrame>;
  }
  async function verify(e:FormEvent){
    e.preventDefault();setBusy(true);setError("");setNotice("");
    try{await verifyEmail(email,code);await refreshAuth();router.replace("/onboarding");}
    catch(e){setError(e instanceof Error?e.message:"Verification failed");}
    finally{setBusy(false);}
  }
  async function continueAfterEmailConfirmation(){
    if(!email){setError("Your sign-up email could not be found. Please log in with your account details.");return;}
    if(!password){setError("Enter your account password to continue.");return;}
    setChecking(true);setError("");setNotice("");
    try{
      await signIn(email,password);
      await refreshAuth();
      router.replace("/onboarding");
    }catch(e){
      const message=e instanceof Error?e.message:"Could not sign you in.";
      setError(/email not confirmed|not confirmed/i.test(message)
        ?"Your email is not confirmed yet. Open the confirmation link from your email, then try again."
        :message);
    }finally{setChecking(false);}
  }
  return <AuthFrame title="Verify your email" text={<>We sent a 6-digit code to <b>{email||"your email address"}</b>. Enter the code below to verify your account.</>}>
    <div className="grid gap-4">
      {!showAlternate ? <>
        <form onSubmit={verify} className="grid gap-3">
          {error&&<p role="alert" className="text-sm text-bad">{error}</p>}
          {notice&&<p role="status" className="text-sm text-muted">{notice}</p>}
          <Input label="6-digit verification code" value={code} onChange={e=>setCode(e.target.value.replace(/\\D/g,"").slice(0,6))}/>
          <Button type="submit" loading={busy} disabled={code.length!==6}>Verify email</Button>
          <Button type="button" variant="ghost" onClick={async()=>{setError("");setNotice("");try{await resendCode(email);setNotice("A new verification code has been sent.");}catch(e){setError(e instanceof Error?e.message:"Could not resend code");}}}>Resend code</Button>
        </form>
        <button type="button" onClick={()=>{setShowAlternate(true);setError("");setNotice("");}} className="text-center text-sm font-semibold text-primary hover:underline">
          Confirm email on another device?
        </button>
      </> : <>
        <div className="grid gap-3">
          {error&&<p role="alert" className="text-sm text-bad">{error}</p>}
          <div><h2 className="font-semibold">Confirm email on another device</h2><p className="mt-1 text-sm text-muted">After confirming your email from the other device, enter your OjaDesk account password below to continue here.</p></div>
          <Input label="Account password" type="password" value={password} onChange={e=>setPassword(e.target.value)}/>
          <Button type="button" size="lg" loading={checking} disabled={!password||!email} onClick={continueAfterEmailConfirmation}>I've confirmed my email</Button>
          <button type="button" onClick={()=>{setShowAlternate(false);setError("");}} className="text-center text-sm font-semibold text-primary hover:underline">
            Back to code verification
          </button>
        </div>
        <p className="text-center text-xs text-muted">You can safely close the email confirmation page on the other device after it says your email is confirmed.</p>
      </>}
    </div>
  </AuthFrame>;
}
