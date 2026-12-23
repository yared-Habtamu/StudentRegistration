import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Bell, Check, ChevronRight, CircleCheck, Clock3, FileCheck2, FileText, GraduationCap, LockKeyhole, MoveRight, ShieldCheck, Smartphone, UploadCloud, WalletCards } from "lucide-react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SRAS · Student Registration, Clearly Guided" },
      { name: "description", content: "Apply, track your review and complete registration at Addis Ababa Science and Technology University." },
      { property: "og:title", content: "SRAS · Student Registration, Clearly Guided" },
      { property: "og:description", content: "A clear path from application to registration at AASTU." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

const departments = ["Software Engineering", "Architecture", "Civil Engineering", "Electrical & Computer", "Mechanical Engineering"];

function LandingPage() {
  return (
    <div className="overflow-hidden bg-background">
      <header className="relative z-20 border-b border-border/70">
        <div className="mx-auto flex h-[82px] max-w-[1240px] items-center px-5 sm:px-8">
          <Link to="/" aria-label="SRAS home"><Brand /></Link>
          <nav className="ml-14 hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex" aria-label="Main navigation">
            <a href="#how-it-works" className="transition-colors hover:text-foreground">How it works</a>
            <a href="#departments" className="transition-colors hover:text-foreground">Departments</a>
            <a href="#support" className="transition-colors hover:text-foreground">Applicant support</a>
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            <Button asChild variant="ghost" className="hidden sm:inline-flex"><Link to="/login">Sign in</Link></Button>
            <Button asChild className="rounded-full px-5"><Link to="/register">Create account <ArrowUpRight /></Link></Button>
          </div>
        </div>
      </header>

      <main>
        <section className="relative mx-auto max-w-[1240px] px-5 pb-20 pt-14 sm:px-8 sm:pb-28 sm:pt-20 lg:min-h-[680px]">
          <div className="pointer-events-none absolute -right-28 -top-24 size-[460px] rounded-full border border-primary/10" />
          <div className="pointer-events-none absolute -right-10 -top-6 size-[310px] rounded-full border border-gold/20" />
          <div className="relative grid items-center gap-14 lg:grid-cols-[1.08fr_.92fr] lg:gap-16">
            <div className="animate-rise-in">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-secondary/65 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-secondary-foreground">
                <span className="size-1.5 rounded-full bg-primary" /> 2026/27 applications are open
              </div>
              <h1 className="font-display max-w-[670px] text-[3.5rem] leading-[0.95] tracking-[-0.045em] text-navy sm:text-[5.25rem]">
                Your next chapter,<br /><span className="italic text-primary">clearly in motion.</span>
              </h1>
              <p className="mt-7 max-w-[550px] text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                One thoughtful place to submit your application, share documents, follow every decision and complete your university registration.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="h-13 rounded-full px-7 text-[15px]"><Link to="/register">Start your application <ArrowRight /></Link></Button>
                <Button asChild size="lg" variant="outline" className="h-13 rounded-full border-navy/15 bg-transparent px-7 text-[15px]"><Link to="/demo">Explore the demo <ChevronRight /></Link></Button>
              </div>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-primary" /> Private & secure</span>
                <span className="flex items-center gap-2"><Clock3 className="size-4 text-primary" /> Clear status updates</span>
                <span className="flex items-center gap-2"><Smartphone className="size-4 text-primary" /> Works on any screen</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[480px] animate-rise-in [animation-delay:120ms]">
              <div className="absolute -inset-5 rotate-3 rounded-[30px] border border-gold/25 bg-accent/35" />
              <div className="navy-grid relative overflow-hidden rounded-[26px] bg-navy p-6 text-navy-foreground shadow-2xl shadow-navy/20 sm:p-8">
                <div className="flex items-start justify-between">
                  <div><p className="text-[10px] uppercase tracking-[0.2em] text-navy-foreground/45">Application journey</p><p className="mt-2 font-display text-2xl">Good afternoon, Liya.</p></div>
                  <div className="grid size-10 place-items-center rounded-full border border-white/15 bg-white/5"><GraduationCap className="size-5 text-gold" /></div>
                </div>
                <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur">
                  <div className="flex items-center justify-between gap-3"><span className="text-xs text-navy-foreground/55">SRAS-26-0148</span><span className="rounded-full bg-gold/15 px-3 py-1 text-[10px] font-semibold text-gold">Under review</span></div>
                  <p className="mt-5 text-sm font-semibold">Software Engineering</p>
                  <p className="mt-1 text-xs text-navy-foreground/45">2026/27 · Second semester</p>
                  <div className="mt-7 flex items-center">
                    {["Submitted", "Review", "Decision", "Registered"].map((step, index) => (
                      <div key={step} className="flex flex-1 items-center last:flex-none">
                        <div className={`grid size-7 shrink-0 place-items-center rounded-full border text-[10px] ${index === 0 ? "border-primary bg-primary text-white" : index === 1 ? "border-gold bg-gold text-navy" : "border-white/15 text-navy-foreground/35"}`}>{index === 0 ? <Check className="size-3.5" /> : index + 1}</div>
                        {index < 3 && <div className={`h-px flex-1 ${index === 0 ? "bg-primary" : "bg-white/10"}`} />}
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex justify-between text-[9px] text-navy-foreground/40"><span>Submitted</span><span>Review</span><span>Decision</span><span>Done</span></div>
                </div>
                <div className="mt-5 flex items-center gap-3 rounded-xl bg-white/[0.04] p-4">
                  <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/20"><Bell className="size-4 text-primary-foreground" /></div>
                  <div className="min-w-0"><p className="text-xs font-medium">Your review is underway</p><p className="mt-1 truncate text-[10px] text-navy-foreground/40">We’ll let you know when there’s an update.</p></div>
                </div>
              </div>
              <div className="absolute -bottom-7 -left-5 flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-xl shadow-navy/10 sm:-left-10">
                <div className="grid size-10 place-items-center rounded-full bg-success/10"><CircleCheck className="size-5 text-success" /></div>
                <div><p className="text-xs font-semibold">4 documents verified</p><p className="mt-1 text-[10px] text-muted-foreground">Everything needed to begin review</p></div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-y bg-card">
          <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-28">
            <div className="grid gap-8 lg:grid-cols-[.72fr_1.28fr] lg:gap-20">
              <div><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">A simpler process</p><h2 className="font-display mt-4 text-4xl leading-tight tracking-tight text-navy sm:text-5xl">From first detail<br />to final decision.</h2><p className="mt-5 max-w-md text-sm leading-6 text-muted-foreground">Every step has a purpose, a clear owner and a status you can understand. No more wondering what happens next.</p></div>
              <div className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2">
                {[
                  { icon: FileText, number: "01", title: "Tell us about you", text: "Complete your personal and education details at your own pace. Save and return anytime." },
                  { icon: UploadCloud, number: "02", title: "Share your documents", text: "Upload your ID, transcript, certificate and photo with an instant completeness check." },
                  { icon: FileCheck2, number: "03", title: "Follow the review", text: "See registrar feedback, make requested changes and follow each recorded decision." },
                  { icon: WalletCards, number: "04", title: "Complete registration", text: "Once approved, use the sandbox payment and download your registration receipt." },
                ].map((item) => <div key={item.number} className="group bg-card p-6 sm:p-8"><div className="flex items-center justify-between"><div className="grid size-11 place-items-center rounded-xl bg-secondary text-primary"><item.icon className="size-5" /></div><span className="font-display text-xl text-muted-foreground/50">{item.number}</span></div><h3 className="mt-6 font-semibold text-navy">{item.title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p></div>)}
              </div>
            </div>
          </div>
        </section>

        <section id="departments" className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-28">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">Find your direction</p><h2 className="font-display mt-4 text-4xl tracking-tight text-navy sm:text-5xl">Five departments. One beginning.</h2></div><Button asChild variant="outline" className="w-fit rounded-full"><Link to="/register">Choose your department <ArrowRight /></Link></Button></div>
          <div className="mt-10 border-t">
            {departments.map((department, index) => <div key={department} className="group grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3 border-b py-5 transition-colors hover:bg-card sm:grid-cols-[54px_minmax(0,1fr)_180px_auto] sm:px-4"><span className="font-display text-lg text-muted-foreground/60">0{index + 1}</span><span className="font-display text-xl text-navy sm:text-2xl">{department}</span><span className="hidden text-xs text-muted-foreground sm:block">Registration fee · 750 ETB</span><ArrowUpRight className="size-5 text-muted-foreground transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary" /></div>)}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">Department names and fees shown are synthetic demo content from the SRS environment.</p>
        </section>

        <section id="support" className="px-5 pb-20 sm:px-8 sm:pb-28">
          <div className="navy-grid relative mx-auto max-w-[1180px] overflow-hidden rounded-[28px] bg-navy px-6 py-14 text-navy-foreground sm:px-14 sm:py-16">
            <div className="absolute -right-20 -top-20 size-72 rounded-full border border-gold/20" /><div className="absolute -right-8 -top-8 size-44 rounded-full border border-primary/30" />
            <div className="relative max-w-2xl"><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">Ready when you are</p><h2 className="font-display mt-4 text-4xl leading-tight tracking-tight sm:text-5xl">A considered start to<br />something remarkable.</h2><p className="mt-5 max-w-xl text-sm leading-6 text-navy-foreground/60">Create your applicant account today. Your draft stays yours, your documents stay private, and every decision stays visible.</p><Button asChild size="lg" className="mt-8 h-12 rounded-full bg-gold px-7 text-navy hover:bg-gold/90"><Link to="/register">Begin your application <MoveRight /></Link></Button></div>
          </div>
        </section>
      </main>
      <footer className="border-t"><div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-5 py-8 sm:flex-row sm:items-center sm:px-8"><Brand /><div className="text-xs leading-5 text-muted-foreground sm:ml-auto sm:text-right"><p>Addis Ababa Science and Technology University</p><p className="mt-1">Student Registration and Approval System · SRS demo</p></div></div></footer>
    </div>
  );
}
