import { Circle, CircleCheck, CircleDashed, CircleX, Clock3, FilePenLine, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { statusLabels, type ApplicationStatus } from "@/lib/workflow";

const styles: Record<ApplicationStatus, string> = {
  draft: "bg-muted text-muted-foreground border-border",
  submitted: "bg-info/10 text-info border-info/20",
  under_review: "bg-warning/15 text-warning border-warning/25",
  returned: "bg-accent text-accent-foreground border-gold/30",
  approved: "bg-secondary text-secondary-foreground border-primary/20",
  rejected: "bg-destructive/10 text-destructive border-destructive/20",
  registered: "bg-success/10 text-success border-success/20",
};

const icons = {
  draft: FilePenLine,
  submitted: Circle,
  under_review: Clock3,
  returned: RotateCcw,
  approved: CircleCheck,
  rejected: CircleX,
  registered: CircleCheck,
};

export function StatusBadge({ status, className }: { status: ApplicationStatus; className?: string }) {
  const Icon = icons[status] ?? CircleDashed;
  return (
    <span className={cn("inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap", styles[status], className)}>
      <Icon className="size-3.5" />
      {statusLabels[status]}
    </span>
  );
}
