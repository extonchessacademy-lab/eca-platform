"use client";

import { useEffect, useState } from "react";

/** Phone-only "Register for a term" button that slides in once the hero scrolls away. */
export function MobileCta({ heroId }: { heroId: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const hero = document.getElementById(heroId);
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting));
    io.observe(hero);
    return () => io.disconnect();
  }, [heroId]);
  return (
    <a
      href="#register"
      aria-hidden={!show}
      tabIndex={show ? 0 : -1}
      className={`btn btn-gold fixed inset-x-4 bottom-[78px] z-[14] shadow-[0_8px_24px_rgba(0,0,0,.25)] transition-all duration-300 md:hidden ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[140%] opacity-0"
      }`}
    >
      Register for a term
    </a>
  );
}
