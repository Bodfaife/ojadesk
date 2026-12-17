"use client";

import { useEffect, useState } from "react";
import { Download, Smartphone } from "lucide-react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export function DownloadAppAction({ onDone }: { onDone?: () => void }) {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);
  const [platform, setPlatform] = useState<"ios" | "android" | "other">("other");

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
    const ua = navigator.userAgent;
    setPlatform(/iPhone|iPad|iPod/.test(ua) ? "ios" : /Android/i.test(ua) ? "android" : "other");

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
      setHelp(false);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (installed) return;
    if (installEvent) {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
      setInstallEvent(null);
      onDone?.();
      return;
    }
    setHelp(true);
  };

  return (
    <>
      <button type="button" onClick={install} disabled={installed}
        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm hover:bg-subtle disabled:cursor-default disabled:opacity-60">
        {installed ? <Smartphone size={16} /> : <Download size={16} />}
        {installed ? "App installed" : "Download OjaDesk"}
      </button>
      {help && (
        <div className="mx-2 mb-2 rounded-lg border border-line bg-subtle p-3 text-xs text-muted" role="status">
          <p className="mb-1 font-semibold text-ink">Install OjaDesk</p>
          {platform === "ios" ? (
            <p>In Safari, tap Share, then choose <strong className="text-ink">Add to Home Screen</strong>.</p>
          ) : platform === "android" ? (
            <p>Open your browser menu (⋮) and choose <strong className="text-ink">Install app</strong> or <strong className="text-ink">Add to Home screen</strong>.</p>
          ) : (
            <p>Use the install icon in your browser's address bar, or choose <strong className="text-ink">Install OjaDesk</strong> from the browser menu.</p>
          )}
        </div>
      )}
    </>
  );
}
