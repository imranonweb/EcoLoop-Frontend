import { Check, XCircle, Ban } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RequestStatus } from "@/types";

const NORMAL_FLOW: { status: RequestStatus; label: string }[] = [
  { status: "REQUESTED", label: "Requested" },
  { status: "APPROVED", label: "Approved" },
  { status: "SCHEDULED", label: "Scheduled" },
  { status: "COLLECTED", label: "Collected" },
  { status: "AWAITING_PAYMENT", label: "Awaiting Payment" },
  { status: "PAID", label: "Paid" },
  { status: "COMPLETED", label: "Completed" },
];

export function RequestTimeline({
  status,
  rejectionReason,
}: {
  status: RequestStatus;
  rejectionReason?: string | null;
}) {
  if (status === "REJECTED") {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50/70 p-4 flex items-start gap-3">
        <XCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-red-800">Request Rejected</p>
          <p className="text-xs text-red-700 mt-0.5">
            {rejectionReason || "This request was rejected by an Administrator."}
          </p>
        </div>
      </div>
    );
  }

  if (status === "CANCELLED") {
    return (
      <div className="rounded-2xl border border-border bg-muted/60 p-4 flex items-start gap-3">
        <Ban className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-foreground">Request Cancelled</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            This collection request was cancelled before pickup began.
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = NORMAL_FLOW.findIndex((step) => step.status === status);

  return (
    <div className="w-full overflow-x-auto pb-2">
      <ol className="flex items-center justify-between min-w-[600px] gap-1">
        {NORMAL_FLOW.map((step, idx) => {
          const isCompleted = idx < currentIndex || status === "COMPLETED";
          const isCurrent = idx === currentIndex && status !== "COMPLETED";

          return (
            <li
              key={step.status}
              className="flex-1 flex flex-col items-center relative"
            >
              {idx > 0 && (
                <div
                  className={cn(
                    "absolute top-4 -left-1/2 w-full h-0.5 -z-0",
                    idx <= currentIndex ? "bg-[#16A34A]" : "bg-border"
                  )}
                />
              )}

              <span
                className={cn(
                  "relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-all",
                  isCompleted
                    ? "border-[#16A34A] bg-[#16A34A] text-white"
                    : isCurrent
                      ? "border-[#0F3D2E] bg-[#0F3D2E] text-white ring-4 ring-emerald-200/70"
                      : "border-border bg-white text-muted-foreground"
                )}
              >
                {isCompleted ? <Check className="h-4 w-4" /> : idx + 1}
              </span>

              <span
                className={cn(
                  "mt-2 text-[11px] text-center font-semibold leading-tight px-1",
                  isCurrent || isCompleted
                    ? "text-[#0F3D2E]"
                    : "text-muted-foreground"
                )}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
