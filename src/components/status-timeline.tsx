import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ApplicationStatus } from "@/lib/workflow";

const steps = [
  { label: "Application", detail: "Details & documents" },
  { label: "Review", detail: "Registrar assessment" },
  { label: "Approval", detail: "Decision issued" },
  { label: "Registration", detail: "Payment verified" },
];

export function StatusTimeline({ status }: { status: ApplicationStatus }) {
  const current = status === "draft" || status === "returned" ? 0 : status === "submitted" || status === "under_review" ? 1 : status === "approved" || status === "rejected" ? 2 : 3;
  return (
    <div className="grid grid-cols-4 gap-1" aria-label={`Application progress: ${status}`}>
      {steps.map((step, index) => {
        const complete = index < current || status === "registered";
        const active = index === current && status !== "registered";
        return (
          <div key={step.label} className="relative min-w-0">
            {index < steps.length - 1 && <div className={cn("absolute left-[26px] right-0 top-[13px] h-px", complete ? "bg-primary" : "bg-border")} />}
            <div className={cn("relative z-10 grid size-7 place-items-center rounded-full border text-[11px] font-bold", complete ? "border-primary bg-primary text-primary-foreground" : active ? "border-gold bg-accent text-accent-foreground" : "border-border bg-card text-muted-foreground")}>
              {complete ? <Check className="size-3.5" /> : index + 1}
            </div>
            <p className={cn("mt-3 truncate text-xs font-semibold", active || complete ? "text-foreground" : "text-muted-foreground")}>{step.label}</p>
            <p className="mt-1 hidden truncate text-[10px] text-muted-foreground sm:block">{step.detail}</p>
          </div>
        );
      })}
    </div>
  );
}
