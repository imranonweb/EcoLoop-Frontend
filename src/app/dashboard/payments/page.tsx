"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CreditCard, ExternalLink, Eye, Search } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { PaymentRecord } from "@/types";
import { PaginationControls } from "@/components/shared/PaginationControls";
import { PaymentStatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [selected, setSelected] = useState<PaymentRecord | null>(null);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        status,
      });
      if (search.trim()) params.set("search", search.trim());

      const res = await apiFetch<{
        success: boolean;
        data: PaymentRecord[];
        pagination: typeof pagination;
      }>(`/api/payments/my?${params.toString()}`);

      setPayments(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load payment history"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div>
        <h1 className="text-xl sm:text-3xl font-bold text-[#0B261E]">
          Payment History
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
          Review all Stripe payment receipts and transaction statuses for your
          waste collection requests.
        </p>
      </div>

      <Card className="rounded-2xl border-[#E2EAE5]">
        <CardContent className="p-3.5 sm:p-4 flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md min-w-0">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by request # or transaction ID..."
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {(["all", "PAID", "PENDING", "FAILED"] as const).map((opt) => (
              <Button
                key={opt}
                type="button"
                size="sm"
                className="rounded-full h-8 px-3 text-xs"
                variant={status === opt ? "default" : "outline"}
                onClick={() => {
                  setStatus(opt);
                  setPage(1);
                }}
              >
                {opt === "all" ? "All" : opt}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0 sm:p-6">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : payments.length === 0 ? (
            <div className="py-16 px-4 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E]">
                <CreditCard className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-[#0F3D2E]">
                No payment transactions yet
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Your verified Stripe receipts will appear here once you complete
                a collection payment.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                    <tr>
                      <th className="py-3.5 px-4">Request #</th>
                      <th className="py-3.5 px-4">Transaction ID</th>
                      <th className="py-3.5 px-4">Amount</th>
                      <th className="py-3.5 px-4">Method</th>
                      <th className="py-3.5 px-4">Date</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {payments.map((tx) => (
                      <tr
                        key={tx._id}
                        className="hover:bg-secondary/40 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-bold text-[#0F3D2E] whitespace-nowrap">
                          {tx.requestNumber}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-muted-foreground max-w-[180px] truncate">
                          {tx.stripePaymentIntentId || tx.stripeSessionId}
                        </td>
                        <td className="py-3.5 px-4 font-semibold whitespace-nowrap">
                          {formatCurrency(tx.amount)}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-muted-foreground whitespace-nowrap">
                          {tx.paymentMethod}
                        </td>
                        <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                          {formatDateTime(tx.paidAt || tx.createdAt)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <PaymentStatusBadge status={tx.paymentStatus} />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelected(tx)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View Details
                          </Button>
                        </td>
                      </tr>
                    ))}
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

      {/* Receipt Details Modal */}
      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-md rounded-2xl">
          {selected && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between gap-2 pr-6">
                  <DialogTitle>Transaction Receipt</DialogTitle>
                  <PaymentStatusBadge status={selected.paymentStatus} />
                </div>
                <DialogDescription>
                  Request {selected.requestNumber}
                </DialogDescription>
              </DialogHeader>

              <div className="rounded-2xl border border-border bg-secondary/35 p-4 space-y-2.5 text-xs">
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-bold text-sm text-[#0F3D2E]">
                    {formatCurrency(selected.amount)}{" "}
                    {selected.currency.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Payment Method</span>
                  <span className="font-semibold">{selected.paymentMethod}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Payment Intent</span>
                  <span className="font-mono break-all text-right">
                    {selected.stripePaymentIntentId || "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Checkout Session</span>
                  <span className="font-mono break-all text-right">
                    {selected.stripeSessionId}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Customer Email</span>
                  <span>{selected.customerEmail}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Date</span>
                  <span>
                    {formatDateTime(selected.paidAt || selected.createdAt)}
                  </span>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button asChild variant="emerald" size="sm">
                  <Link href={`/dashboard/requests/${selected.requestId}`}>
                    View Collection Request
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
