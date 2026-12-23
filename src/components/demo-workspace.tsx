import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowDownToLine, ArrowRight, BarChart3, BellRing, Building2, CalendarDays, Check, CheckCircle2, ChevronRight, CircleDollarSign, ClipboardCheck, Clock3, Download, FileCheck2, FileText, GraduationCap, LayoutDashboard, LockKeyhole, Mail, MoreHorizontal, PencilLine, Plus, RotateCcw, Search, Settings2, ShieldCheck, Upload, UserCheck, Users, WalletCards, XCircle } from "lucide-react";
import { PortalFrame } from "@/components/portal-frame";
import { StatusBadge } from "@/components/status-badge";
import { StatusTimeline } from "@/components/status-timeline";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { demoApplications, demoDepartments, nextStatusForReview, statusLabels, type ApplicationStatus, type ReviewAction } from "@/lib/workflow";
import { cn } from "@/lib/utils";

type DemoRole = "applicant" | "registrar" | "admin";

const roleNames: Record<DemoRole, string> = { applicant: "Liya Alemu", registrar: "Selam Tesfaye", admin: "Yonas Worku" };
const roleTitles: Record<DemoRole, string> = { applicant: "Applicant", registrar: "Registrar", admin: "Administrator" };

export function DemoWorkspace() {
  const [role, setRole] = useState<DemoRole>("applicant");
  const [section, setSection] = useState("overview");
  const [status, setStatus] = useState<ApplicationStatus>("under_review");
  const [comment, setComment] = useState("");
  const [query, setQuery] = useState("");
  const [staffActive, setStaffActive] = useState(true);

  const switchRole = (next: DemoRole) => {
    setRole(next);
    setSection(next === "registrar" ? "queue" : "overview");
    setComment("");
  };

  const decide = (action: ReviewAction) => {
    try {
      const next = nextStatusForReview(status, action, comment);
      setStatus(next);
      setComment("");
      toast.success(action === "return" ? "Application returned with your comments" : action === "reject" ? "Rejection recorded" : action === "approve" ? "Application approved" : "Review started", { description: `Status changed to ${statusLabels[next]}. The applicant has been notified.` });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The action could not be completed");
    }
  };

  const resubmit = () => {
    if (status !== "returned") return;
    setStatus("submitted");
    toast.success("Application resubmitted", { description: "Your corrected application is back in the registrar queue." });
    setSection("overview");
  };

  const pay = () => {
    if (status !== "approved") return;
    setStatus("registered");
    toast.success("Mock payment verified", { description: "Registration is complete. Your receipt is ready." });
  };

  const navigation = role === "applicant" ? [
    { label: "Overview", icon: LayoutDashboard, active: section === "overview", onSelect: () => setSection("overview") },
    { label: "My application", icon: FileText, active: section === "application", onSelect: () => setSection("application") },
    { label: "Documents", icon: FileCheck2, active: section === "documents", onSelect: () => setSection("documents") },
    { label: "Payment", icon: WalletCards, active: section === "payment", onSelect: () => setSection("payment") },
  ] : role === "registrar" ? [
    { label: "Review queue", icon: ClipboardCheck, active: section === "queue", onSelect: () => setSection("queue") },
    { label: "Reports", icon: BarChart3, active: section === "reports", onSelect: () => setSection("reports") },
  ] : [
    { label: "Admin overview", icon: LayoutDashboard, active: section === "overview", onSelect: () => setSection("overview") },
    { label: "Departments & fees", icon: Building2, active: section === "departments", onSelect: () => setSection("departments") },
    { label: "Staff accounts", icon: Users, active: section === "staff", onSelect: () => setSection("staff") },
    { label: "Reports", icon: BarChart3, active: section === "reports", onSelect: () => setSection("reports") },
  ];

  const title = role === "applicant" ? ({ overview: "Good afternoon, Liya", application: "My application", documents: "Document checklist", payment: "Registration payment" }[section] ?? "Applicant portal") : role === "registrar" ? (section === "reports" ? "Reports & insight" : "Registrar review queue") : ({ overview: "Administration overview", departments: "Departments & fees", staff: "Staff account management", reports: "Reports & insight" }[section] ?? "Administration");
  const subtitle = role === "applicant" ? "2026/27 Second Semester · Applicant portal" : role === "registrar" ? "Review applications and keep decisions moving" : "Manage the registration environment";

  return (
    <PortalFrame role={roleTitles[role]} name={roleNames[role]} title={title} subtitle={subtitle} navigation={navigation} headerAction={<span className="hidden rounded-full border border-gold/30 bg-accent px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-accent-foreground sm:block">Synthetic demo</span>}>
      <div className="mx-auto max-w-[1400px]">
        <div className="no-print mb-6 flex flex-col gap-3 rounded-xl border bg-card p-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 px-2 py-1 text-xs font-semibold text-muted-foreground"><GraduationCap className="size-4 text-primary" /> View as</div>
          <div className="grid flex-1 grid-cols-3 gap-1 rounded-lg bg-muted p-1">
            {(["applicant", "registrar", "admin"] as DemoRole[]).map((item) => <button key={item} onClick={() => switchRole(item)} className={cn("rounded-md px-3 py-2 text-xs font-semibold capitalize transition-all", role === item ? "bg-card text-navy shadow-sm" : "text-muted-foreground hover:text-foreground")}>{item}</button>)}
          </div>
          <span className="hidden px-3 text-[10px] text-muted-foreground xl:block">Switch roles to try the whole journey</span>
        </div>

        {role === "applicant" && section === "overview" && <ApplicantOverview status={status} onResubmit={resubmit} onPay={pay} onNavigate={setSection} />}
        {role === "applicant" && section === "application" && <ApplicationDetails status={status} onResubmit={resubmit} />}
        {role === "applicant" && section === "documents" && <DocumentsPanel status={status} />}
        {role === "applicant" && section === "payment" && <PaymentPanel status={status} onPay={pay} />}
        {role === "registrar" && section === "queue" && <RegistrarQueue status={status} query={query} setQuery={setQuery} comment={comment} setComment={setComment} decide={decide} />}
        {(role === "registrar" || role === "admin") && section === "reports" && <ReportsPanel status={status} />}
        {role === "admin" && section === "overview" && <AdminOverview status={status} onNavigate={setSection} />}
        {role === "admin" && section === "departments" && <DepartmentsPanel />}
        {role === "admin" && section === "staff" && <StaffPanel active={staffActive} setActive={setStaffActive} />}
      </div>
    </PortalFrame>
  );
}

function ApplicantOverview({ status, onResubmit, onPay, onNavigate }: { status: ApplicationStatus; onResubmit: () => void; onPay: () => void; onNavigate: (section: string) => void }) {
  const nextCopy = status === "returned" ? "The registrar asked for a clearer transcript. Review the comment and resubmit when ready." : status === "approved" ? "Your application is approved. Complete the mock payment to finish registration." : status === "registered" ? "Your registration is complete. Keep your receipt for your records." : status === "rejected" ? "This application has a final decision. Open the history to read the registrar’s comment." : "No action is needed right now. We’ll notify you when your review status changes.";
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-start sm:justify-between sm:p-7">
            <div><div className="flex flex-wrap items-center gap-3"><h2 className="font-display text-2xl text-navy">Software Engineering</h2><StatusBadge status={status} /></div><p className="mt-2 text-xs text-muted-foreground">SRAS-26-0148 · 2026/27 Second Semester</p></div>
            <Button variant="outline" size="sm" onClick={() => onNavigate("application")}>View application <ChevronRight /></Button>
          </div>
          <div className="p-5 sm:p-7"><StatusTimeline status={status} /></div>
          <div className={cn("mx-5 mb-5 rounded-xl border p-5 sm:mx-7 sm:mb-7", status === "returned" ? "border-gold/30 bg-accent/65" : status === "registered" ? "border-success/20 bg-success/5" : "bg-secondary/55")}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className={cn("grid size-10 shrink-0 place-items-center rounded-full", status === "registered" ? "bg-success/10 text-success" : "bg-card text-primary")}>{status === "registered" ? <CheckCircle2 className="size-5" /> : status === "returned" ? <PencilLine className="size-5" /> : <BellRing className="size-5" />}</div>
              <div className="min-w-0 flex-1"><h3 className="text-sm font-semibold">{status === "returned" ? "A small correction is needed" : status === "approved" ? "You’re ready for the final step" : status === "registered" ? "Welcome to AASTU" : "What happens next?"}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{nextCopy}</p></div>
              {status === "returned" && <Button size="sm" onClick={onResubmit}>Correct & resubmit <ArrowRight /></Button>}
              {status === "approved" && <Button size="sm" onClick={onPay}>Pay 750 ETB <ArrowRight /></Button>}
              {status === "registered" && <Button size="sm" variant="outline" onClick={() => onNavigate("payment")}>View receipt</Button>}
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {[{ label: "Profile completion", value: "100%", icon: UserCheck }, { label: "Documents", value: "4 / 4", icon: FileCheck2 }, { label: "Notifications", value: status === "under_review" ? "2 new" : "1 new", icon: BellRing }].map((item) => <button key={item.label} onClick={() => item.label === "Documents" ? onNavigate("documents") : undefined} className="rounded-xl border bg-card p-5 text-left transition-shadow hover:shadow-md"><item.icon className="size-5 text-primary" /><p className="mt-5 text-2xl font-semibold tracking-tight">{item.value}</p><p className="mt-1 text-xs text-muted-foreground">{item.label}</p></button>)}
        </section>
      </div>
      <aside className="space-y-6">
        <section className="rounded-2xl border bg-card p-5"><div className="flex items-center justify-between"><h3 className="text-sm font-semibold">Recent updates</h3><button className="text-[11px] font-medium text-primary">Mark all read</button></div><div className="mt-5 space-y-5">
          {[{ title: statusLabels[status], text: status === "returned" ? "Please upload a clearer transcript." : "Your application status was updated.", time: "Just now", fresh: true }, { title: "Documents accepted", text: "All four required files passed validation.", time: "18 Dec · 10:24", fresh: false }, { title: "Application submitted", text: "Your application entered the review queue.", time: "18 Dec · 10:22", fresh: false }].map((item) => <div key={item.title} className="relative flex gap-3 border-l pl-4"><span className={cn("absolute -left-[4px] top-1 size-[7px] rounded-full", item.fresh ? "bg-gold" : "bg-border")} /><div><p className="text-xs font-semibold">{item.title}</p><p className="mt-1 text-[11px] leading-4 text-muted-foreground">{item.text}</p><p className="mt-1.5 text-[10px] text-muted-foreground/70">{item.time}</p></div></div>)}
        </div></section>
        <section className="rounded-2xl bg-navy p-5 text-navy-foreground"><ShieldCheck className="size-5 text-gold" /><h3 className="mt-4 text-sm font-semibold">Your documents stay private</h3><p className="mt-2 text-xs leading-5 text-navy-foreground/55">Only you and authorised review staff can open your uploaded files.</p></section>
      </aside>
    </div>
  );
}

function ApplicationDetails({ status, onResubmit }: { status: ApplicationStatus; onResubmit: () => void }) {
  const editable = status === "draft" || status === "returned";
  return <div className="max-w-5xl space-y-6">
    {status === "returned" && <div className="flex gap-4 rounded-xl border border-gold/30 bg-accent p-5"><RotateCcw className="mt-0.5 size-5 shrink-0 text-warning" /><div><h3 className="text-sm font-semibold">Registrar comment</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">Please upload a clearer scan of your transcript. Your other details are complete.</p></div></div>}
    <section className="rounded-2xl border bg-card"><div className="flex items-center justify-between border-b p-5 sm:px-7"><div><h2 className="font-semibold">Personal details</h2><p className="mt-1 text-xs text-muted-foreground">{editable ? "You can edit and resubmit this application." : "These details are locked during review."}</p></div>{!editable && <LockKeyhole className="size-4 text-muted-foreground" />}</div><div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
      <Field label="Full name" value="Liya Alemu" disabled={!editable} /><Field label="Phone number" value="+251 911 234 567" disabled={!editable} /><Field label="Date of birth" value="2004-06-18" disabled={!editable} /><Field label="Nationality" value="Ethiopian" disabled={!editable} /><div className="sm:col-span-2"><Field label="Residential address" value="Addis Ababa, Ethiopia" disabled={!editable} /></div>
    </div></section>
    <section className="rounded-2xl border bg-card"><div className="border-b p-5 sm:px-7"><h2 className="font-semibold">Education & programme</h2></div><div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7"><Field label="Previous school" value="Addis Ababa Preparatory School" disabled={!editable} /><Field label="Certificate number" value="ETH-2022-88421" disabled={!editable} /><Field label="GPA" value="3.72" disabled={!editable} /><Field label="Chosen department" value="Software Engineering" disabled={!editable} /></div></section>
    <div className="flex justify-end gap-3">{editable ? <><Button variant="outline" onClick={() => toast.success("Draft saved")}>Save draft</Button><Button onClick={onResubmit}>Save & resubmit <ArrowRight /></Button></> : <StatusBadge status={status} />}</div>
  </div>;
}

function Field({ label, value, disabled }: { label: string; value: string; disabled?: boolean }) {
  return <div className="space-y-2"><Label>{label}</Label><Input defaultValue={value} disabled={disabled} className="h-11 bg-background disabled:opacity-75" /></div>;
}

function DocumentsPanel({ status }: { status: ApplicationStatus }) {
  const docs = [{ type: "National ID", name: "liya_national_id.pdf", size: "1.2 MB", icon: ShieldCheck }, { type: "Transcript", name: status === "returned" ? "Replacement required" : "grade_transcript.pdf", size: "2.1 MB", icon: FileText }, { type: "Certificate", name: "school_certificate.pdf", size: "1.8 MB", icon: GraduationCap }, { type: "Passport photo", name: "liya_photo.jpg", size: "480 KB", icon: UserCheck }];
  return <div className="max-w-5xl"><div className="mb-6 flex items-center justify-between rounded-xl border bg-secondary/50 p-4"><div className="flex items-center gap-3"><FileCheck2 className="size-5 text-primary" /><div><p className="text-sm font-semibold">4 required document types</p><p className="text-xs text-muted-foreground">PDF, JPG or PNG · maximum 5 MB each</p></div></div><span className="text-xs font-semibold text-primary">Complete</span></div><div className="grid gap-4 sm:grid-cols-2">{docs.map((doc) => <div key={doc.type} className={cn("rounded-xl border bg-card p-5", status === "returned" && doc.type === "Transcript" && "border-gold/50")}><div className="flex items-start justify-between"><div className="grid size-11 place-items-center rounded-xl bg-secondary text-primary"><doc.icon className="size-5" /></div>{status === "returned" && doc.type === "Transcript" ? <StatusBadge status="returned" /> : <span className="flex items-center gap-1 text-[11px] font-medium text-success"><Check className="size-3.5" /> Uploaded</span>}</div><h3 className="mt-5 text-sm font-semibold">{doc.type}</h3><p className="mt-1 truncate text-xs text-muted-foreground">{doc.name}</p><div className="mt-5 flex items-center justify-between border-t pt-4"><span className="text-[10px] text-muted-foreground">{doc.size}</span><Button variant="ghost" size="sm" onClick={() => status === "returned" && doc.type === "Transcript" ? toast.success("Demo replacement uploaded") : toast.info("Secure document preview opened in the real portal")}>{status === "returned" && doc.type === "Transcript" ? <><Upload /> Replace</> : <>View <ChevronRight /></>}</Button></div></div>)}</div></div>;
}

function PaymentPanel({ status, onPay }: { status: ApplicationStatus; onPay: () => void }) {
  const downloadReceipt = async () => {
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF();
    pdf.setFontSize(22); pdf.text("SRAS Registration Receipt", 20, 25);
    pdf.setFontSize(11); pdf.text("Addis Ababa Science and Technology University", 20, 35);
    pdf.line(20, 43, 190, 43); pdf.text("Applicant: Liya Alemu", 20, 58); pdf.text("Application: SRAS-26-0148", 20, 68); pdf.text("Programme: Software Engineering", 20, 78); pdf.text("Mock transaction: MOCK-DEMO-260148", 20, 88); pdf.text("Amount: 750 ETB", 20, 98); pdf.text("Status: Paid (sandbox - no real money)", 20, 108);
    pdf.save("SRAS-26-0148-receipt.pdf");
  };
  return <div className="mx-auto max-w-3xl"><section className="overflow-hidden rounded-2xl border bg-card"><div className="navy-grid bg-navy p-7 text-navy-foreground sm:p-9"><div className="flex items-start justify-between"><div><p className="text-[10px] uppercase tracking-[0.18em] text-navy-foreground/45">Registration fee</p><p className="mt-3 font-display text-5xl">750 <span className="text-2xl text-gold">ETB</span></p></div><div className="grid size-12 place-items-center rounded-full bg-white/10"><WalletCards className="size-6 text-gold" /></div></div><p className="mt-3 text-xs text-navy-foreground/50">Software Engineering · 2026/27 Second Semester</p></div><div className="p-6 sm:p-8">{status === "registered" ? <div className="text-center"><div className="mx-auto grid size-14 place-items-center rounded-full bg-success/10 text-success"><CheckCircle2 className="size-7" /></div><h2 className="mt-5 font-display text-3xl text-navy">Registration complete</h2><p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">Mock transaction MOCK-DEMO-260148 was verified. No real money was charged.</p><Button className="mt-6" onClick={downloadReceipt}><Download /> Download PDF receipt</Button></div> : status === "approved" ? <><h2 className="font-semibold">Mock sandbox checkout</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">This demonstration verifies a simulated payment on the server. No card details or real money are involved.</p><div className="mt-6 rounded-xl border bg-secondary/50 p-4 text-xs leading-5 text-secondary-foreground"><ShieldCheck className="mr-2 inline size-4" /> One successful payment per application. Repeated clicks are safe.</div><Button className="mt-6 w-full sm:w-auto" onClick={onPay}>Verify mock payment · 750 ETB <ArrowRight /></Button></> : <div className="text-center"><div className="mx-auto grid size-14 place-items-center rounded-full bg-muted text-muted-foreground"><LockKeyhole className="size-6" /></div><h2 className="mt-5 font-display text-2xl text-navy">Payment unlocks after approval</h2><p className="mt-3 text-sm text-muted-foreground">Your current status is {statusLabels[status]}.</p></div>}</div></section></div>;
}

function RegistrarQueue({ status, query, setQuery, comment, setComment, decide }: { status: ApplicationStatus; query: string; setQuery: (q: string) => void; comment: string; setComment: (c: string) => void; decide: (action: ReviewAction) => void }) {
  const applications = useMemo(() => demoApplications.map((app, index) => index === 0 ? { ...app, status } : app).filter((app) => `${app.name} ${app.number}`.toLowerCase().includes(query.toLowerCase())), [status, query]);
  const counts = { awaiting: status === "submitted" ? 3 : 2, review: status === "under_review" ? 8 : 7, approved: status === "approved" || status === "registered" ? 13 : 12 };
  return <div className="space-y-6"><div className="grid gap-4 sm:grid-cols-3">{[{ label: "Awaiting review", value: counts.awaiting, note: "2 submitted today", icon: Clock3 }, { label: "Under review", value: counts.review, note: "Across 5 departments", icon: ClipboardCheck }, { label: "Approved this intake", value: counts.approved, note: "68% approval rate", icon: CheckCircle2 }].map((item) => <div key={item.label} className="rounded-xl border bg-card p-5"><div className="flex items-center justify-between"><p className="text-xs font-medium text-muted-foreground">{item.label}</p><item.icon className="size-4 text-primary" /></div><p className="mt-3 text-3xl font-semibold tracking-tight">{item.value}</p><p className="mt-1 text-[11px] text-muted-foreground">{item.note}</p></div>)}</div>
    <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_400px]">
      <section className="min-w-0 overflow-hidden rounded-2xl border bg-card"><div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or application number" className="pl-9" /></div><Button variant="outline" size="sm"><Settings2 /> Filters</Button></div><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left"><thead><tr className="border-b bg-muted/45 text-[10px] uppercase tracking-wider text-muted-foreground"><th className="px-5 py-3 font-medium">Applicant</th><th className="px-4 py-3 font-medium">Department</th><th className="px-4 py-3 font-medium">Submitted</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3" /></tr></thead><tbody>{applications.map((app, index) => <tr key={app.id} className={cn("border-b last:border-0", index === 0 && "bg-secondary/30")}><td className="px-5 py-4"><p className="text-xs font-semibold">{app.name}</p><p className="mt-1 text-[10px] text-muted-foreground">{app.number}</p></td><td className="max-w-[180px] px-4 py-4"><p className="truncate text-xs">{app.department}</p><p className="mt-1 text-[10px] text-muted-foreground">{app.departmentCode}</p></td><td className="px-4 py-4 text-xs text-muted-foreground">{app.submittedAt}</td><td className="px-4 py-4"><StatusBadge status={app.status} /></td><td className="px-4 py-4"><Button variant="ghost" size="icon" aria-label={`Actions for ${app.name}`}><MoreHorizontal /></Button></td></tr>)}</tbody></table>{applications.length === 0 && <div className="p-12 text-center text-sm text-muted-foreground">No applications match “{query}”.</div>}</div></section>
      <aside className="space-y-5"><section className="rounded-2xl border bg-card"><div className="border-b p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] text-muted-foreground">Selected application</p><h2 className="mt-1 font-display text-2xl text-navy">Liya Alemu</h2></div><StatusBadge status={status} /></div><p className="mt-2 text-xs text-muted-foreground">SRAS-26-0148 · Software Engineering</p></div><div className="grid grid-cols-2 gap-4 border-b p-5 text-xs"><div><p className="text-muted-foreground">GPA</p><p className="mt-1 font-semibold">3.72 / 4.00</p></div><div><p className="text-muted-foreground">Documents</p><p className="mt-1 flex items-center gap-1 font-semibold text-success"><Check className="size-3.5" /> 4 verified</p></div><div><p className="text-muted-foreground">Submitted</p><p className="mt-1 font-semibold">18 Dec 2026</p></div><div><p className="text-muted-foreground">Nationality</p><p className="mt-1 font-semibold">Ethiopian</p></div></div><div className="p-5"><button className="flex w-full items-center justify-between rounded-lg border p-3 text-xs font-medium"><span className="flex items-center gap-2"><FileText className="size-4 text-primary" /> View details & documents</span><ChevronRight className="size-4" /></button>{status === "submitted" ? <Button className="mt-4 w-full" onClick={() => decide("start_review")}>Start review <ArrowRight /></Button> : status === "under_review" ? <div className="mt-5 space-y-3"><Label htmlFor="decision-comment">Decision comment</Label><Textarea id="decision-comment" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Required when returning or rejecting…" className="min-h-24" /><Button className="w-full" onClick={() => decide("approve")}><CheckCircle2 /> Approve application</Button><div className="grid grid-cols-2 gap-2"><Button variant="outline" disabled={!comment.trim()} onClick={() => decide("return")}><RotateCcw /> Return</Button><Button variant="outline" className="text-destructive" disabled={!comment.trim()} onClick={() => decide("reject")}><XCircle /> Reject</Button></div></div> : <div className="mt-4 rounded-lg bg-muted p-3 text-center text-xs text-muted-foreground">Decision recorded · {statusLabels[status]}</div>}</div></section><p className="px-2 text-[10px] leading-4 text-muted-foreground"><LockKeyhole className="mr-1 inline size-3" /> Decisions are concurrency-checked and permanently added to the application history.</p></aside>
    </div>
    <div className="rounded-xl border border-dashed bg-muted/35 p-4 text-xs leading-5 text-muted-foreground"><strong className="text-foreground">Try the demo scenario:</strong> Return Liya’s application with a comment, switch to Applicant to resubmit, return here to start review and approve, then switch to Applicant for mock payment.</div>
  </div>;
}

function ReportsPanel({ status }: { status: ApplicationStatus }) {
  const exportReport = async (format: "pdf" | "xlsx") => {
    const rows = demoApplications.map((app, index) => ({ Number: app.number, Applicant: app.name, Department: app.department, Status: index === 0 ? statusLabels[status] : statusLabels[app.status], Submitted: app.submittedAt }));
    if (format === "pdf") {
      const { jsPDF } = await import("jspdf"); const pdf = new jsPDF(); pdf.setFontSize(20); pdf.text("SRAS Application Report", 15, 20); pdf.setFontSize(9); pdf.text("Synthetic demo data · 2026/27 Second Semester", 15, 28); let y = 42; rows.forEach((row) => { pdf.text(`${row.Number}  |  ${row.Applicant}  |  ${row.Status}`, 15, y); y += 10; }); pdf.save("sras-application-report.pdf");
    } else {
      const XLSX = await import("xlsx"); const sheet = XLSX.utils.json_to_sheet(rows); const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, sheet, "Applications"); XLSX.writeFile(book, "sras-application-report.xlsx");
    }
    toast.success(`${format.toUpperCase()} report downloaded`);
  };
  return <div className="space-y-6"><div className="no-print flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center"><div className="flex items-center gap-2 text-xs text-muted-foreground"><CalendarDays className="size-4" /> 01 Dec 2026 — 23 Dec 2026</div><div className="sm:ml-auto flex gap-2"><Button variant="outline" size="sm" onClick={() => exportReport("pdf")}><ArrowDownToLine /> PDF</Button><Button variant="outline" size="sm" onClick={() => exportReport("xlsx")}><ArrowDownToLine /> Excel</Button></div></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[{ label: "Total applications", value: "156", change: "+12 this week" }, { label: "Average approval time", value: "1.8 days", change: "0.4 days faster" }, { label: "Registered students", value: status === "registered" ? "97" : "96", change: "61.5% of applicants" }, { label: "Mock fees collected", value: status === "registered" ? "72,750" : "72,000", change: "ETB · sandbox only" }].map((item) => <div key={item.label} className="rounded-xl border bg-card p-5"><p className="text-xs text-muted-foreground">{item.label}</p><p className="mt-3 text-3xl font-semibold tracking-tight">{item.value}</p><p className="mt-2 text-[11px] text-primary">{item.change}</p></div>)}</div><div className="grid gap-6 xl:grid-cols-[1.2fr_.8fr]"><section className="rounded-2xl border bg-card p-6"><div><h2 className="font-semibold">Applications by department</h2><p className="mt-1 text-xs text-muted-foreground">Current intake · all statuses</p></div><div className="mt-8 space-y-6">{demoDepartments.map((department, index) => <div key={department.code} className="grid grid-cols-[minmax(120px,1fr)_2fr_32px] items-center gap-4"><div className="truncate text-xs font-medium">{department.name}</div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${[86, 66, 54, 45, 36][index]}%` }} /></div><span className="text-xs font-semibold">{department.applicants}</span></div>)}</div></section><section className="rounded-2xl border bg-card p-6"><h2 className="font-semibold">Decision breakdown</h2><div className="mx-auto mt-7 grid size-40 place-items-center rounded-full" style={{ background: "conic-gradient(var(--color-primary) 0 61%, var(--color-gold) 61% 82%, var(--color-info) 82% 93%, var(--color-destructive) 93% 100%)" }}><div className="grid size-24 place-items-center rounded-full bg-card"><div className="text-center"><p className="text-2xl font-semibold">156</p><p className="text-[10px] text-muted-foreground">Total</p></div></div></div><div className="mt-7 grid grid-cols-2 gap-3 text-xs">{[["Registered", "61%", "bg-primary"], ["Approved", "21%", "bg-gold"], ["In review", "11%", "bg-info"], ["Rejected", "7%", "bg-destructive"]].map((item) => <div key={item[0]} className="flex items-center gap-2"><span className={cn("size-2 rounded-full", item[2])} /><span className="text-muted-foreground">{item[0]}</span><span className="ml-auto font-semibold">{item[1]}</span></div>)}</div></section></div></div>;
}

function AdminOverview({ status, onNavigate }: { status: ApplicationStatus; onNavigate: (section: string) => void }) {
  return <div className="space-y-6"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[{ label: "Total applicants", value: "156", icon: GraduationCap }, { label: "Active registrars", value: "4", icon: UserCheck }, { label: "Departments", value: "5", icon: Building2 }, { label: "Registered", value: status === "registered" ? "97" : "96", icon: CircleDollarSign }].map((item) => <div key={item.label} className="rounded-xl border bg-card p-5"><item.icon className="size-5 text-primary" /><p className="mt-5 text-3xl font-semibold">{item.value}</p><p className="mt-1 text-xs text-muted-foreground">{item.label}</p></div>)}</div><div className="grid gap-6 lg:grid-cols-2"><section className="rounded-2xl border bg-card p-6"><div className="flex items-center justify-between"><div><h2 className="font-semibold">Current intake</h2><p className="mt-1 text-xs text-muted-foreground">Application window and progress</p></div><StatusBadge status="approved" /></div><h3 className="mt-7 font-display text-2xl text-navy">2026/27 Second Semester</h3><div className="mt-5 grid grid-cols-2 gap-4 text-xs"><div className="rounded-lg bg-muted p-4"><p className="text-muted-foreground">Opens</p><p className="mt-1 font-semibold">01 January 2027</p></div><div className="rounded-lg bg-muted p-4"><p className="text-muted-foreground">Closes</p><p className="mt-1 font-semibold">28 February 2027</p></div></div><Button variant="outline" size="sm" className="mt-5" onClick={() => toast.info("Intake dates are ready to edit in the admin workspace")}><PencilLine /> Edit intake dates</Button></section><section className="rounded-2xl border bg-card p-6"><h2 className="font-semibold">Quick management</h2><div className="mt-5 space-y-2">{[{ label: "Manage departments & fees", text: "5 active departments", icon: Building2, section: "departments" }, { label: "Registrar accounts", text: "4 active staff members", icon: Users, section: "staff" }, { label: "View institutional reports", text: "Status, timing and mock fees", icon: BarChart3, section: "reports" }].map((item) => <button key={item.label} onClick={() => onNavigate(item.section)} className="flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-colors hover:bg-secondary/40"><div className="grid size-10 place-items-center rounded-lg bg-secondary text-primary"><item.icon className="size-4" /></div><div><p className="text-xs font-semibold">{item.label}</p><p className="mt-1 text-[10px] text-muted-foreground">{item.text}</p></div><ChevronRight className="ml-auto size-4 text-muted-foreground" /></button>)}</div></section></div></div>;
}

function DepartmentsPanel() {
  return <div className="space-y-6"><div className="flex items-center justify-between"><div><h2 className="font-semibold">Academic departments</h2><p className="mt-1 text-xs text-muted-foreground">Set availability and the mock registration fee for each programme.</p></div><Button size="sm" onClick={() => toast.success("New department row added in demo mode")}><Plus /> Add department</Button></div><section className="overflow-hidden rounded-2xl border bg-card"><div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left"><thead><tr className="border-b bg-muted/45 text-[10px] uppercase tracking-wider text-muted-foreground"><th className="px-6 py-4 font-medium">Code</th><th className="px-4 py-4 font-medium">Department</th><th className="px-4 py-4 font-medium">Applicants</th><th className="px-4 py-4 font-medium">Registration fee</th><th className="px-4 py-4 font-medium">Status</th><th className="px-4 py-4" /></tr></thead><tbody>{demoDepartments.map((department) => <tr key={department.code} className="border-b last:border-0"><td className="px-6 py-5 text-xs font-bold text-primary">{department.code}</td><td className="px-4 py-5 text-xs font-medium">{department.name}</td><td className="px-4 py-5 text-xs">{department.applicants}</td><td className="px-4 py-5 text-xs">{department.fee}</td><td className="px-4 py-5"><span className="rounded-full bg-success/10 px-2.5 py-1 text-[10px] font-semibold text-success">Active</span></td><td className="px-4 py-5"><Button variant="ghost" size="sm" onClick={() => toast.info(`${department.name} selected for editing`)}><PencilLine /> Edit</Button></td></tr>)}</tbody></table></div></section></div>;
}

function StaffPanel({ active, setActive }: { active: boolean; setActive: (value: boolean) => void }) {
  const staff = [{ name: "Selam Tesfaye", email: "selam.tesfaye@aastu.example", initials: "ST" }, { name: "Yonas Worku", email: "yonas.worku@aastu.example", initials: "YW" }, { name: "Meron Hailu", email: "meron.hailu@aastu.example", initials: "MH" }, { name: "Abel Tadesse", email: "abel.tadesse@aastu.example", initials: "AT" }];
  return <div className="max-w-5xl space-y-6"><div className="flex items-center justify-between"><div><h2 className="font-semibold">Registrar accounts</h2><p className="mt-1 text-xs text-muted-foreground">Only administrators can create or deactivate staff access.</p></div><Button size="sm" onClick={() => toast.success("Registrar invitation created in demo mode")}><Plus /> New registrar</Button></div><div className="space-y-3">{staff.map((person, index) => <div key={person.email} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-card p-4 sm:flex"><div className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground">{person.initials}</div><div className="min-w-0"><p className="truncate text-sm font-semibold">{person.name}</p><p className="mt-1 truncate text-[11px] text-muted-foreground">{person.email}</p></div><div className="hidden sm:ml-6 sm:block"><span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-medium">Registrar</span></div><span className={cn("hidden text-[11px] font-medium sm:block", index === 0 && !active ? "text-muted-foreground" : "text-success")}>{index === 0 && !active ? "Deactivated" : "Active"}</span>{index === 0 ? <Button variant="outline" size="sm" onClick={() => { setActive(!active); toast.success(active ? "Registrar access deactivated" : "Registrar access restored"); }}>{active ? "Deactivate" : "Activate"}</Button> : <Button variant="ghost" size="icon" aria-label={`Actions for ${person.name}`}><MoreHorizontal /></Button>}</div>)}</div><div className="rounded-xl border bg-secondary/50 p-4 text-xs leading-5 text-secondary-foreground"><ShieldCheck className="mr-2 inline size-4" /> Roles are checked on the server for every protected staff action.</div></div>;
}
