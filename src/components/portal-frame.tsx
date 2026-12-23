import type { LucideIcon } from "lucide-react";
import { Bell, ChevronDown, LogOut, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PortalNavItem = {
  label: string;
  icon: LucideIcon;
  active: boolean;
  onSelect: () => void;
};

export function PortalFrame({
  role,
  name,
  title,
  subtitle,
  navigation,
  children,
  headerAction,
}: {
  role: string;
  name: string;
  title: string;
  subtitle: string;
  navigation: PortalNavItem[];
  children: ReactNode;
  headerAction?: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const initials = name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col bg-navy text-navy-foreground lg:flex">
        <div className="border-b border-white/10 px-6 py-6"><Brand inverse /></div>
        <div className="px-4 py-6">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-navy-foreground/40">{role} workspace</p>
          <nav className="mt-4 space-y-1" aria-label={`${role} navigation`}>
            {navigation.map((item) => (
              <button key={item.label} onClick={() => item.onSelect()} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors", item.active ? "bg-white/10 font-semibold text-white" : "text-navy-foreground/65 hover:bg-white/5 hover:text-white")}>
                <item.icon className={cn("size-[18px]", item.active && "text-gold")} />
                {item.label}
                {item.active && <span className="ml-auto size-1.5 rounded-full bg-gold" />}
              </button>
            ))}
          </nav>
        </div>
        <div className="mt-auto p-4">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-gold"><span className="size-1.5 rounded-full bg-gold" /> 2026/27 intake</div>
            <p className="mt-2 text-xs leading-5 text-navy-foreground/55">Applications close<br />28 February 2027</p>
          </div>
          <Link to="/" className="mt-4 flex items-center gap-2 px-3 py-2 text-xs text-navy-foreground/50 hover:text-white"><LogOut className="size-4" /> Exit demo</Link>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
          <div className="flex h-[72px] items-center gap-3 px-4 sm:px-6 lg:px-9">
            <div className="lg:hidden"><Brand compact /></div>
            <div className="hidden min-w-0 lg:block">
              <h1 className="truncate text-lg font-semibold tracking-tight">{title}</h1>
              <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              {headerAction}
              <Button variant="ghost" size="icon" aria-label="Notifications" className="relative rounded-full"><Bell className="size-[18px]" /><span className="absolute right-2 top-2 size-1.5 rounded-full bg-gold" /></Button>
              <div className="hidden items-center gap-2.5 border-l pl-4 sm:flex">
                <div className="grid size-8 place-items-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground">{initials}</div>
                <div className="hidden xl:block"><p className="text-xs font-semibold">{name}</p><p className="text-[10px] capitalize text-muted-foreground">{role}</p></div>
                <ChevronDown className="size-3.5 text-muted-foreground" />
              </div>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label={mobileOpen ? "Close navigation" : "Open navigation"} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X /> : <Menu />}</Button>
            </div>
          </div>
          <div className="px-4 pb-3 lg:hidden"><h1 className="font-semibold">{title}</h1><p className="text-xs text-muted-foreground">{subtitle}</p></div>
        </header>

        {mobileOpen && (
          <nav className="border-b bg-navy p-3 text-navy-foreground lg:hidden" aria-label={`${role} mobile navigation`}>
            {navigation.map((item) => <button key={item.label} onClick={() => { item.onSelect(); setMobileOpen(false); }} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm", item.active ? "bg-white/10 text-white" : "text-navy-foreground/65")}><item.icon className="size-4" />{item.label}</button>)}
            <Link to="/" className="flex items-center gap-3 px-3 py-3 text-sm text-navy-foreground/65"><LogOut className="size-4" />Exit demo</Link>
          </nav>
        )}
        <main className="p-4 sm:p-6 lg:p-9">{children}</main>
      </div>
    </div>
  );
}
