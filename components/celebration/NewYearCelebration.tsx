"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Mark } from "@/components/layout/Logo";

const particles = Array.from({ length: 34 }, (_, index) => ({
  id: index,
  symbol: ["💸", "🎉", "🌟", "🎊", "🌟"][index % 5],
  left: (index * 37 + 11) % 100,
  delay: (index % 11) * -0.63,
  duration: 5.8 + (index % 6) * 0.7,
  size: 17 + (index % 4) * 5,
}));

export function NewYearCelebration() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (pathname !== "/onboarding" && !pathname.startsWith("/dashboard")) return;
    const pending = sessionStorage.getItem("ojadesk-new-year-celebration");
    if (!pending) return;

    sessionStorage.removeItem("ojadesk-new-year-celebration");
    const today = new Date();
    if (today.getFullYear() === 2027 && today.getMonth() === 0 && today.getDate() === 1) {
      setVisible(true);
    }
  }, [pathname]);

  useEffect(() => {
    if (!visible) return;
    const timeout = window.setTimeout(() => setVisible(false), 9000);
    return () => window.clearTimeout(timeout);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="ojadesk-new-year-overlay" aria-hidden="true">
      <div className="ojadesk-new-year-particles">
        {particles.map((particle) => (
          <span
            key={particle.id}
            className="ojadesk-new-year-particle"
            style={{
              left: `${particle.left}%`,
              animationDelay: `${particle.delay}s`,
              animationDuration: `${particle.duration}s`,
              fontSize: `${particle.size}px`,
            }}
          >
            {particle.symbol}
          </span>
        ))}
      </div>

      <div className="ojadesk-new-year-content">
        <p className="ojadesk-new-year-kicker">A fresh year. Bigger possibilities.</p>
        <h2 className="ojadesk-new-year-title">HAPPY NEW YEAR!</h2>
        <div className="ojadesk-new-year-stage">
          <div className="ojadesk-new-year-logo-bounce">
            <div className="ojadesk-new-year-logo-glow">
              <Mark size={104} />
            </div>
          </div>
          <div className="ojadesk-new-year-trampoline">
            <span />
          </div>
        </div>
        <p className="ojadesk-new-year-footer">Let's make 2027 count. 💙💛</p>
      </div>
    </div>
  );
}
