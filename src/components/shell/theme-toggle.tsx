"use client";

/** Flips between the default dark theme and light; remembered in localStorage (read by the inline script in the root layout). */
export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const light = root.dataset.theme !== "light";
    if (light) root.dataset.theme = "light";
    else delete root.dataset.theme;
    try {
      localStorage.setItem("eca-theme", light ? "light" : "dark");
    } catch {
      /* private mode: theme just isn't remembered */
    }
  }
  return (
    <button type="button" onClick={toggle} aria-label="Switch light or dark theme" title="Switch light or dark theme" className="grid size-9 place-items-center rounded-[10px] border border-line bg-surface text-ink">
      <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true">
        <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />
      </svg>
    </button>
  );
}

