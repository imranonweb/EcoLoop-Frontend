import { Badge } from "@/components/ui/badge";
import type {
  PaymentStatus,
  ProcessingStatus,
  RequestStatus,
} from "@/types";

const REQUEST_STATUS_MAP: Record<
  RequestStatus,
  {
    label: string;
    variant:
      | "default"
      | "emerald"
      | "amber"
      | "blue"
      | "purple"
      | "destructive"
      | "secondary";
  }
> = {
  REQUESTED: { label: "Requested", variant: "amber" },
  APPROVED: { label: "Approved", variant: "blue" },
  REJECTED: { label: "Rejected", variant: "destructive" },
  SCHEDULED: { label: "Scheduled", variant: "blue" },
  COLLECTED: { label: "Collected", variant: "purple" },
  AWAITING_PAYMENT: { label: "Awaiting Payment", variant: "amber" },
  PAID: { label: "Paid", variant: "emerald" },
  COMPLETED: { label: "Completed", variant: "default" },
  CANCELLED: { label: "Cancelled", variant: "secondary" },
};

const PAYMENT_STATUS_MAP: Record<
  PaymentStatus,
  {
    label: string;
    variant: "emerald" | "amber" | "destructive" | "secondary";
  }
> = {
  UNPAID: { label: "Unpaid", variant: "secondary" },
  PENDING: { label: "Pending", variant: "amber" },
  PAID: { label: "Paid", variant: "emerald" },
  FAILED: { label: "Failed", variant: "destructive" },
};

const PROCESSING_STATUS_MAP: Record<
  ProcessingStatus,
  { label: string; variant: "amber" | "emerald" }
> = {
  PENDING: { label: "Pending", variant: "amber" },
  PROCESSED: { label: "Processed", variant: "emerald" },
};

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  const cfg = REQUEST_STATUS_MAP[status] || {
    label: status,
    variant: "secondary" as const,
  };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const cfg = PAYMENT_STATUS_MAP[status] || {
    label: status,
    variant: "secondary" as const,
  };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

export function ProcessingStatusBadge({
  status,
}: {
  status: ProcessingStatus;
}) {
  const cfg = PROCESSING_STATUS_MAP[status] || {
    label: status,
    variant: "amber" as const,
  };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
