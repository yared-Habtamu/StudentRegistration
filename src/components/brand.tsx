import { cn } from "@/lib/utils";

export function SrasMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={cn("size-9", className)}>
      <rect width="40" height="40" rx="11" fill="currentColor" />
      <path d="M10 17.5 20 12l10 5.5L20 23 10 17.5Z" fill="var(--color-gold)" />
      <path d="M14 20.5v6.2c3.8 2.5 8.2 2.5 12 0v-6.2L20 24l-6-3.5Z" fill="var(--color-navy-foreground)" />
      <path d="M30 18v7" stroke="var(--color-gold)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Brand({ inverse = false, compact = false }: { inverse?: boolean; compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <SrasMark className={inverse ? "text-primary" : "text-navy"} />
      {!compact && (
        <div className="leading-none">
          <div className={cn("text-lg font-bold tracking-[0.16em]", inverse ? "text-navy-foreground" : "text-navy")}>SRAS</div>
          <div className={cn("mt-1.5 text-[9px] font-semibold uppercase tracking-[0.18em]", inverse ? "text-navy-foreground/55" : "text-muted-foreground")}>AASTU · Registration</div>
        </div>
      )}
    </div>
  );
}
