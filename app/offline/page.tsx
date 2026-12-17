import Link from "next/link";

export const metadata = { title: "You're offline | OjaDesk" };

export default function OfflinePage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg px-6 text-center">
      <div className="max-w-sm">
        <div className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-primary text-on-primary text-2xl font-extrabold">O</div>
        <h1 className="text-2xl font-bold">You're offline</h1>
        <p className="mt-3 text-sm text-muted">OjaDesk couldn't connect. Check your internet connection and try again. Your business data will load when you're back online.</p>
        <Link href="/dashboard" className="btn btn-primary mt-6">Try again</Link>
      </div>
    </main>
  );
}
