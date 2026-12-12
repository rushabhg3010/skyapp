import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal } from "lucide-react";
import { cn } from "../utils/cn";

export interface MenuItem {
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  danger?: boolean; // requires a second tap
  disabled?: boolean;
  active?: boolean;
}

// Rendered in a portal with fixed positioning so scrolling lists never clip it.
export function RowMenu({ items, label = "More actions" }: { items: MenuItem[]; label?: string }) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [armed, setArmed] = useState<string | null>(null);

  const close = () => {
    setPos(null);
    setArmed(null);
  };

  const toggle = () => {
    if (pos) return close();
    const btn = btnRef.current;
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const width = 208;
    const estHeight = items.length * 36 + 12;
    let top = r.bottom + 6;
    if (window.innerHeight - r.bottom < estHeight + 12 && r.top > estHeight) top = r.top - estHeight - 6;
    const left = Math.min(Math.max(8, r.right - width), window.innerWidth - width - 8);
    setPos({ top, left });
  };

  useEffect(() => {
    if (!pos) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !btnRef.current?.contains(t)) {
        setPos(null);
        setArmed(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPos(null);
        setArmed(null);
      }
    };
    const onMove = () => {
      setPos(null);
      setArmed(null);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
    };
  }, [pos]);

  const choose = (item: MenuItem) => {
    if (item.disabled) return;
    if (item.danger && armed !== item.label) {
      setArmed(item.label);
      return;
    }
    close();
    item.onSelect();
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={!!pos}
        title={label}
        onClick={toggle}
        className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-zinc-500 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {pos &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-[60] w-52 rounded-xl border border-white/10 bg-[#141418] p-1 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.8)]"
          >
            {items.map((item) => {
              const isArmed = armed === item.label;
              return (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => choose(item)}
                  className={cn(
                    "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] transition",
                    "disabled:cursor-not-allowed disabled:opacity-35",
                    item.danger
                      ? isArmed
                        ? "bg-rose-500/20 text-rose-200"
                        : "text-rose-300 hover:bg-rose-500/10"
                      : item.active
                        ? "bg-accent/15 text-accent"
                        : "text-zinc-200 hover:bg-white/[0.07]",
                  )}
                >
                  <span className="grid h-4 w-4 place-items-center text-zinc-400 [&>svg]:h-3.5 [&>svg]:w-3.5">
                    {item.icon}
                  </span>
                  {isArmed ? "Tap again to delete" : item.label}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}
