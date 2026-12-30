"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ClipboardList, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate, formatWeight } from "@/lib/utils";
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

const OPERATOR_STATUS_OPTIONS = [
  "all",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

export default function OperatorRequestsPage() {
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

  const fetchAssigned = useCallback(async () => {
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
      }>(`/api/requests/assigned?${params.toString()}`);

      setRequests(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load assigned requests"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, sort, status]);

  useEffect(() => {
    fetchAssigned();
  }, [fetchAssigned]);

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold text-[#0B261E]">
            My Assigned Requests
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
            Schedule pickups, collect waste, record verified actual weights, and
            confirm final fees for requests assigned to you.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-full self-start sm:self-auto shrink-0"
          onClick={() => fetchAssigned()}
          disabled={loading}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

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
              placeholder="Search request #, customer, or address..."
              className="pl-9"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="flex h-10 w-full rounded-xl border border-input bg-white px-3.5 text-sm"
            aria-label="Filter by status"
          >
            {OPERATOR_STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === "all" ? "All Assigned Statuses" : opt.replace("_", " ")}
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
            <option value="newest">Sort: Newest Assigned</option>
            <option value="date_asc">Pickup Date: Soonest</option>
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
                No assigned pickup requests
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Operators only see requests assigned to them. Once an
                Administrator approves a customer request and assigns it to you,
                it will appear here immediately.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                    <tr>
                      <th className="py-3.5 px-4">Request #</th>
                      <th className="py-3.5 px-4">Customer &amp; Address</th>
                      <th className="py-3.5 px-4">Pickup Date</th>
                      <th className="py-3.5 px-4">Categories &amp; Est. Wt</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {requests.map((req) => {
                      const totalEstKg = req.items.reduce(
                        (s, item) => s + (item.estimatedWeightKg || 0),
                        0
                      );
                      return (
                        <tr
                          key={req._id}
                          className="hover:bg-secondary/40 transition-colors"
                        >
                          <td className="py-3.5 px-4 font-bold text-[#0F3D2E] whitespace-nowrap">
                            {req.requestNumber}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-foreground">
                              {req.customerName}
                            </p>
                            <p className="text-xs text-muted-foreground max-w-xs truncate">
                              {req.pickupAddress} ({req.serviceAreaName})
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                            {formatDate(
                              req.confirmedPickupDate || req.preferredDate
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-xs">
                            <p className="font-medium text-foreground max-w-[180px] truncate">
                              {req.items.map((i) => i.categoryName).join(", ")}
                            </p>
                            <p className="text-muted-foreground">
                              Est. {formatWeight(totalEstKg)}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap space-y-1">
                            <div>
                              <RequestStatusBadge status={req.requestStatus} />
                            </div>
                            <div>
                              <PaymentStatusBadge status={req.paymentStatus} />
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <Button asChild size="sm" variant="default">
                              <Link href={`/operator/requests/${req._id}`}>
                                Manage
                                <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                            </Button>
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
    </div>
  );
}
