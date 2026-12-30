"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, Eye, PlusCircle, Search } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { CollectionRequest } from "@/types";
import { PaginationControls } from "@/components/shared/PaginationControls";
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_OPTIONS = [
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

export default function CustomerRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        status,
        sort,
      });
      if (search.trim()) params.set("search", search.trim());

      const res = await apiFetch<{
        success: boolean;
        data: CollectionRequest[];
        pagination: typeof pagination;
      }>(`/api/requests/my?${params.toString()}`);

      setRequests(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load requests"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status, sort]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold text-[#0B261E]">
            My Collection Requests
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
            Track pickup approvals, confirmed schedules, verified weights, and
            recycling progress.
          </p>
        </div>
        <Button asChild variant="emerald" size="sm" className="rounded-full h-9 px-4 self-start sm:self-auto shrink-0">
          <Link href="/dashboard/request-pickup">
            <PlusCircle className="h-4 w-4" />
            New Pickup Request
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card className="rounded-2xl border-[#E2EAE5]">
        <CardContent className="p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by request number..."
              className="pl-9"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="flex h-10 w-full rounded-xl border border-input bg-white px-3.5 text-sm text-foreground"
            aria-label="Filter by request status"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === "all" ? "All Statuses" : opt.replace("_", " ")}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="flex h-10 w-full rounded-xl border border-input bg-white px-3.5 text-sm text-foreground"
            aria-label="Sort requests"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="date_asc">Pickup Date: Earliest</option>
            <option value="date_desc">Pickup Date: Latest</option>
          </select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0 sm:p-6">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : requests.length === 0 ? (
            <div className="py-16 px-4 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E]">
                <ClipboardList className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-[#0F3D2E]">
                No collection requests found
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Book your first doorstep waste pickup to see it tracked here.
              </p>
              <Button asChild variant="emerald" size="sm">
                <Link href="/dashboard/request-pickup">Request Pickup</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                    <tr>
                      <th className="py-3.5 px-4">Request #</th>
                      <th className="py-3.5 px-4">Categories</th>
                      <th className="py-3.5 px-4">Preferred Date</th>
                      <th className="py-3.5 px-4">Fee</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Payment</th>
                      <th className="py-3.5 px-4 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {requests.map((req) => (
                      <tr
                        key={req._id}
                        className="hover:bg-secondary/40 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-bold text-[#0F3D2E] whitespace-nowrap">
                          {req.requestNumber}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-muted-foreground max-w-[200px] truncate">
                          {req.items.map((i) => i.categoryName).join(", ")}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs">
                          {formatDate(req.confirmedPickupDate || req.preferredDate)}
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
                        <td className="py-3.5 px-4 text-right">
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/dashboard/requests/${req._id}`}>
                              <Eye className="h-3.5 w-3.5" />
                              View
                            </Link>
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
    </div>
  );
}
