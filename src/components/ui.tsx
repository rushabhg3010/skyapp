import { useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { ChevronDown, Search, Trash2 } from "lucide-react";
import { cn } from "../utils/cn";

export const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-accent/70 focus:bg-white/[0.06] focus:ring-2 focus:ring-accent/20 disabled:opacity-50";

export const labelClass = "text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500";

type BtnVariant = "primary" | "secondary" | "ghost" | "danger";

export function Btn({
  variant = "secondary",
  size = "md",
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: "sm" | "md" }) {
  const variants: Record<BtnVariant, string> = {
    primary: "bg-accent text-white shadow-[0_0_24px_-6px_rgba(47,128,255,0.7)] hover:bg-accent-hover",
    secondary: "border border-white/10 bg-white/[0.05] text-zinc-100 hover:bg-white/[0.09]",
    ghost: "text-zinc-400 hover:bg-white/[0.06] hover:text-white",
    danger: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30 hover:bg-rose-500/25",
  };
  const sizes = {
    sm: "h-8 px-3 text-xs gap-1.5",
    md: "h-10 px-4 text-sm gap-2",
  };
  return (
    <button
      type="button"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-xl font-medium transition disabled:cursor-not-allowed disabled:opacity-40",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function IconBtn({
  label,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "grid h-8 w-8 shrink-0 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/[0.07] hover:text-white",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section
      className={cn(
        "flex min-h-0 flex-col rounded-2xl border border-white/[0.07] bg-[#0d0d10] shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  meta,
  children,
  className,
}: {
  title: string;
  meta?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-wrap items-center justify-between gap-2 px-4 pt-4 pb-3", className)}>
      <div className="flex min-w-0 items-center gap-2">
        <h2 className={labelClass.replace("text-zinc-500", "text-zinc-300")}>{title}</h2>
        {meta && <span className="text-xs text-zinc-500">{meta}</span>}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </header>
  );
}

export function Pill({ tone, className, children }: { tone: string; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset",
        tone,
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-xl border border-white/10 bg-white/[0.03] p-0.5">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "h-7 rounded-[10px] px-2.5 text-xs font-medium transition",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
              active ? "bg-accent text-white shadow-[0_0_16px_-4px_rgba(47,128,255,0.8)]" : "text-zinc-400 hover:text-white",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition",
        checked ? "bg-accent" : "bg-white/15",
      )}
    >
      <span
        className={cn(
          "inline-block h-5 w-5 transform rounded-full bg-white shadow transition",
          checked ? "translate-x-5" : "translate-x-0.5",
        )}
      />
    </button>
  );
}

// Two-step delete: first click arms the button, second click deletes.
export function DeleteButton({
  onConfirm,
  label = "Delete",
  className,
}: {
  onConfirm: () => void;
  label?: string;
  className?: string;
}) {
  const [armed, setArmed] = useState(false);
  return (
    <Btn
      variant="danger"
      size="sm"
      className={className}
      onClick={() => {
        if (armed) onConfirm();
        else {
          setArmed(true);
          window.setTimeout(() => setArmed(false), 3000);
        }
      }}
    >
      <Trash2 className="h-3.5 w-3.5" />
      {armed ? "Tap again to confirm" : label}
    </Btn>
  );
}

export function Empty({
  title,
  hint,
  action,
  compact,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center", compact ? "py-6" : "py-12")}>
      <p className="text-sm font-medium text-zinc-300">{title}</p>
      {hint && <p className="mt-1 max-w-xs text-xs text-zinc-500">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className={labelClass}>{label}</span>
      {children}
      {hint && <span className="text-xs text-zinc-500">{hint}</span>}
    </label>
  );
}

export function SearchBox({
  value,
  onChange,
  placeholder,
  label,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  label: string;
  className?: string;
}) {
  return (
    <label className={cn("relative flex h-8 w-40 items-center", className)}>
      <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-500" />
      <input
        type="search"
        aria-label={label}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 w-full rounded-lg border border-white/10 bg-white/[0.04] pl-8 pr-2.5 text-xs text-white placeholder:text-zinc-500 outline-none transition focus:border-accent/60 focus:ring-2 focus:ring-accent/20"
      />
    </label>
  );
}

export interface StatusOption<T extends string> {
  value: T;
  label: string;
  tone: string;
}

// A pill that looks like a badge but is a real <select> underneath (native, accessible, one click to change).
export function StatusSelect<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  prefix,
  disabled,
  className,
}: {
  value: T;
  options: StatusOption<T>[];
  onChange: (v: T) => void;
  ariaLabel: string;
  prefix?: string;
  disabled?: boolean;
  className?: string;
}) {
  const current = options.find((o) => o.value === value) ?? options[0];
  return (
    <div className={cn("relative inline-flex", disabled && "opacity-40", className)}>
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset",
          current.tone,
        )}
      >
        {prefix && <span className="text-zinc-500">{prefix}</span>}
        {current.label}
        <ChevronDown className="h-3 w-3 opacity-70" />
      </span>
      <select
        aria-label={ariaLabel}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as T)}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0 disabled:cursor-not-allowed"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-zinc-900 text-white">
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
