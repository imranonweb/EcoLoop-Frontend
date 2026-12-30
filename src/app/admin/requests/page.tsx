"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Ban,
  CheckCircle2,
  ClipboardList,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  UserPlus,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate, formatWeight } from "@/lib/utils";
import type { CollectionRequest, SessionUser } from "@/types";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { PaginationControls } from "@/components/shared/PaginationControls";
import { RequestTimeline } from "@/components/shared/RequestTimeline";
import {
  PaymentStatusBadge,
  ProcessingStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

const REQUEST_STATUS_OPTIONS = [
  "all",
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

const PAYMENT_STATUS_OPTIONS = ["all", "UNPAID", "PENDING", "PAID", "FAILED"];

function AdminRequestsContent() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") || "all";

  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [operators, setOperators] = useState<SessionUser[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(
    REQUEST_STATUS_OPTIONS.includes(initialStatus) ? initialStatus : "all"
  );
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [detailsRequest, setDetailsRequest] =
    useState<CollectionRequest | null>(null);

  const [assignModal, setAssignModal] = useState<{
    mode: "approve" | "reassign";
    request: CollectionRequest;
  } | null>(null);
  const [selectedOperatorId, setSelectedOperatorId] = useState("");
  const [assigning, setAssigning] = useState(false);

  const [rejectTarget, setRejectTarget] = useState<CollectionRequest | null>(
    null
  );
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejecting, setRejecting] = useState(false);

  const [cancelTarget, setCancelTarget] = useState<CollectionRequest | null>(
    null
  );
  const [cancelling, setCancelling] = useState(false);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        status: statusFilter,
        paymentStatus: paymentFilter,
        sort,
      });
      if (search.trim()) params.set("search", search.trim());

      const res = await apiFetch<{
        success: boolean;
        data: CollectionRequest[];
        pagination: typeof pagination;
      }>(`/api/requests?${params.toString()}`);

      setRequests(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load requests"
      );
    } finally {
      setLoading(false);
    }
  }, [page, paymentFilter, search, sort, statusFilter]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const fetchActiveOperators = useCallback(async () => {
    try {
      const res = await apiFetch<{ success: boolean; data: SessionUser[] }>(
        "/api/operators/active"
      );
      const list = res.data || [];
      setOperators(list);
      return list;
    } catch {
      return [];
    }
  }, []);

  useEffect(() => {
    fetchActiveOperators();
  }, [fetchActiveOperators]);

  const openAssignModal = async (
    mode: "approve" | "reassign",
    request: CollectionRequest
  ) => {
    setAssignModal({ mode, request });
    setSelectedOperatorId(
      request.assignedOperatorId || operators[0]?.id || ""
    );
    // Always fetch latest active operators so newly created Operators appear immediately
    const latest = await fetchActiveOperators();
    if (latest.length > 0 && !request.assignedOperatorId) {
      setSelectedOperatorId((current) =>
        latest.some((op) => op.id === current) ? current : latest[0].id
      );
    }
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignModal || !selectedOperatorId) {
      toast.error("Please select an active Operator.");
      return;
    }

    setAssigning(true);
    try {
      const endpoint =
        assignModal.mode === "approve"
          ? `/api/requests/${assignModal.request._id}/approve`
          : `/api/requests/${assignModal.request._id}/reassign`;

      const res = await apiFetch<{ success: boolean; message: string }>(
        endpoint,
        {
          method: "PATCH",
          body: { operatorId: selectedOperatorId },
        }
      );

      toast.success(res.message);
      setAssignModal(null);
      fetchRequests();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to assign operator"
      );
    } finally {
      setAssigning(false);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    if (rejectionReason.trim().length < 5) {
      toast.error("Please provide a rejection reason (at least 5 characters).");
      return;
    }

    setRejecting(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        `/api/requests/${rejectTarget._id}/reject`,
        {
          method: "PATCH",
          body: { rejectionReason: rejectionReason.trim() },
        }
      );
      toast.success(res.message);
      setRejectTarget(null);
      setRejectionReason("");
      fetchRequests();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to reject request"
      );
    } finally {
      setRejecting(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        `/api/requests/${cancelTarget._id}/cancel`,
        { method: "PATCH" }
      );
      toast.success(res.message);
      setCancelTarget(null);
      fetchRequests();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to cancel request"
      );
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div>
        <h1 className="text-xl sm:text-3xl font-bold text-[#0B261E]">
          Manage Collection Requests
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
          Review incoming customer pickups, approve and assign active Operators,
          reassign before collection, or reject with a reason.
        </p>
      </div>

      {/* Advanced Search & Filter Bar (Challenge 1) */}
      <Card className="rounded-2xl border-[#E2EAE5]">
        <CardContent className="p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search req # or customer name..."
              className="pl-9"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="flex h-10 w-full rounded-xl border border-input bg-white px-3.5 text-sm"
            aria-label="Filter by request status"
          >
            {REQUEST_STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === "all" ? "All Request Statuses" : opt.replace("_", " ")}
              </option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(e.target.value);
              setPage(1);
            }}
            className="flex h-10 w-full rounded-xl border border-input bg-white px-3.5 text-sm"
            aria-label="Filter by payment status"
          >
            {PAYMENT_STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === "all" ? "All Payment Statuses" : `Payment: ${opt}`}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="flex h-10 w-full rounded-xl border border-input bg-white px-3.5 text-sm"
            aria-label="Sort requests"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="date_asc">Pickup Date: Earliest</option>
            <option value="fee_desc">Fee: Highest First</option>
          </select>
        </CardContent>
      </Card>

      {/* Requests Table */}
      <Card>
        <CardContent className="p-0 sm:p-6">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : requests.length === 0 ? (
            <div className="py-16 px-4 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E]">
                <ClipboardList className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-[#0F3D2E]">
                No collection requests match your filters
              </h3>
              <p className="text-xs text-muted-foreground">
                Try clearing search keywords or switching status filters.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                    <tr>
                      <th className="py-3.5 px-4">Request</th>
                      <th className="py-3.5 px-4">Customer &amp; Area</th>
                      <th className="py-3.5 px-4">Operator</th>
                      <th className="py-3.5 px-4">Fee</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Payment</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {requests.map((req) => {
                      const canApprove = req.requestStatus === "REQUESTED";
                      const canReassign = ["APPROVED", "SCHEDULED"].includes(
                        req.requestStatus
                      );
                      const canRejectOrCancel = [
                        "REQUESTED",
                        "APPROVED",
                        "SCHEDULED",
                      ].includes(req.requestStatus);

                      return (
                        <tr
                          key={req._id}
                          className="hover:bg-secondary/40 transition-colors"
                        >
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <p className="font-bold text-[#0F3D2E]">
                              {req.requestNumber}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {formatDate(req.preferredDate)}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-foreground">
                              {req.customerName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {req.serviceAreaName}, {req.city}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-xs">
                            {req.assignedOperatorName || (
                              <span className="text-muted-foreground italic">
                                Unassigned
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-semibold whitespace-nowrap">
                            {req.finalFee !== null && req.finalFee !== undefined
                              ? formatCurrency(req.finalFee)
                              : `${formatCurrency(req.estimatedFee)} (est.)`}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <RequestStatusBadge status={req.requestStatus} />
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <PaymentStatusBadge status={req.paymentStatus} />
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => setDetailsRequest(req)}
                                title="View Details"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>

                              {canApprove && (
                                <Button
                                  type="button"
                                  variant="emerald"
                                  size="sm"
                                  onClick={() => openAssignModal("approve", req)}
                                >
                                  <UserPlus className="h-3.5 w-3.5" />
                                  Approve
                                </Button>
                              )}

                              {canReassign && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    openAssignModal("reassign", req)
                                  }
                                >
                                  <RefreshCw className="h-3.5 w-3.5" />
                                  Reassign
                                </Button>
                              )}

                              {canRejectOrCancel && (
                                <>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="text-red-600 hover:bg-red-50"
                                    onClick={() => {
                                      setRejectTarget(req);
                                      setRejectionReason("");
                                    }}
                                    title="Reject Request"
                                  >
                                    <XCircle className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="text-muted-foreground hover:bg-muted"
                                    onClick={() => setCancelTarget(req)}
                                    title="Cancel Request"
                                  >
                                    <Ban className="h-4 w-4" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="px-4 sm:px-0">
                <PaginationControls
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  total={pagination.total}
                  limit={pagination.limit}
                  onPageChange={setPage}
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Approve / Reassign Modal */}
      <Dialog
        open={Boolean(assignModal)}
        onOpenChange={(open) => !open && setAssignModal(null)}
      >
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>
              {assignModal?.mode === "approve"
                ? "Approve & Assign Operator"
                : "Reassign Operator"}
            </DialogTitle>
            <DialogDescription>
              Request {assignModal?.request.requestNumber} ·{" "}
              {assignModal?.request.serviceAreaName}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAssignSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="assign-op">Select Active Operator</Label>
              <select
                id="assign-op"
                value={selectedOperatorId}
                onChange={(e) => setSelectedOperatorId(e.target.value)}
                className="flex h-10 w-full rounded-xl border border-input bg-white px-3.5 text-sm"
              >
                {operators.length === 0 && (
                  <option value="">No active operators available</option>
                )}
                {operators.map((op) => (
                  <option key={op.id} value={op.id}>
                    {op.name} ({op.email})
                  </option>
                ))}
              </select>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAssignModal(null)}
                disabled={assigning}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="emerald"
                disabled={assigning || !selectedOperatorId}
              >
                {assigning ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                {assignModal?.mode === "approve"
                  ? "Approve & Assign"
                  : "Save Reassignment"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Reject Request Modal */}
      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => !open && setRejectTarget(null)}
      >
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>
              Reject Request {rejectTarget?.requestNumber}
            </DialogTitle>
            <DialogDescription>
              Provide a clear reason for rejecting this request. The Customer
              will be notified immediately.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRejectSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reject-reason">Rejection Reason *</Label>
              <Textarea
                id="reject-reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Pickup address is outside active vehicle access hours..."
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRejectTarget(null)}
                disabled={rejecting}
              >
                Cancel
              </Button>
              <Button type="submit" variant="destructive" disabled={rejecting}>
                {rejecting && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm Rejection
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Full Request Details Modal */}
      <Dialog
        open={Boolean(detailsRequest)}
        onOpenChange={(open) => !open && setDetailsRequest(null)}
      >
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
          {detailsRequest && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle>{detailsRequest.requestNumber}</DialogTitle>
                  <RequestStatusBadge status={detailsRequest.requestStatus} />
                  <PaymentStatusBadge status={detailsRequest.paymentStatus} />
                </div>
                <DialogDescription>
                  Customer: {detailsRequest.customerName} (
                  {detailsRequest.customerEmail})
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5">
                <RequestTimeline
                  status={detailsRequest.requestStatus}
                  rejectionReason={detailsRequest.rejectionReason}
                />

                <div className="grid sm:grid-cols-2 gap-3 text-xs rounded-2xl border border-border bg-secondary/35 p-4">
                  <div>
                    <p className="font-bold text-[#0F3D2E]">Pickup Address</p>
                    <p className="text-muted-foreground mt-0.5">
                      {detailsRequest.pickupAddress} (
                      {detailsRequest.serviceAreaName}, {detailsRequest.city})
                    </p>
                  </div>
                  <div>
                    <p className="font-bold text-[#0F3D2E]">
                      Schedule &amp; Operator
                    </p>
                    <p className="text-muted-foreground mt-0.5">
                      {formatDate(
                        detailsRequest.confirmedPickupDate ||
                          detailsRequest.preferredDate
                      )}{" "}
                      ·{" "}
                      {detailsRequest.confirmedTimeSlot ||
                        detailsRequest.preferredTimeSlot}
                    </p>
                    <p className="text-muted-foreground">
                      Operator:{" "}
                      {detailsRequest.assignedOperatorName || "Unassigned"}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="uppercase tracking-wider text-muted-foreground border-b border-border">
                      <tr>
                        <th className="py-2 pr-2">Category</th>
                        <th className="py-2 px-2">Est.</th>
                        <th className="py-2 px-2">Actual</th>
                        <th className="py-2 px-2">Recyclable</th>
                        <th className="py-2 pl-2 text-right">Processing</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {detailsRequest.items.map((item) => (
                        <tr key={item.categoryId}>
                          <td className="py-2.5 pr-2 font-semibold text-[#0F3D2E]">
                            {item.categoryName} (
                            {formatCurrency(item.unitPricePerKg)}/kg)
                          </td>
                          <td className="py-2.5 px-2">
                            {formatWeight(item.estimatedWeightKg)}
                          </td>
                          <td className="py-2.5 px-2">
                            {item.actualWeightKg !== null &&
                            item.actualWeightKg !== undefined
                              ? formatWeight(item.actualWeightKg)
                              : "—"}
                          </td>
                          <td className="py-2.5 px-2 text-[#16A34A] font-semibold">
                            {item.recyclableWeightKg !== null &&
                            item.recyclableWeightKg !== undefined
                              ? `${formatWeight(item.recyclableWeightKg)} / ${formatWeight(item.nonRecyclableWeightKg)} non-rec.`
                              : "—"}
                          </td>
                          <td className="py-2.5 pl-2 text-right">
                            <ProcessingStatusBadge
                              status={item.processingStatus}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-between items-center text-sm pt-2 border-t border-border">
                  <span className="text-muted-foreground">
                    Estimated: {formatCurrency(detailsRequest.estimatedFee)}
                  </span>
                  <span className="font-bold text-[#0F3D2E]">
                    Final Fee:{" "}
                    {detailsRequest.finalFee !== null &&
                    detailsRequest.finalFee !== undefined
                      ? formatCurrency(detailsRequest.finalFee)
                      : "Pending collection"}
                  </span>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title={`Cancel Request ${cancelTarget?.requestNumber || ""}?`}
        description="This cancels the pickup before collection starts and notifies the Customer and assigned Operator."
        confirmLabel="Confirm Cancellation"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}

export default function AdminRequestsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      }
    >
      <AdminRequestsContent />
    </Suspense>
  );
}
