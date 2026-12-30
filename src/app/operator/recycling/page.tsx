"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Loader2, Recycle, Save, Search } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate, formatWeight } from "@/lib/utils";
import type {
  CollectionRequest,
  ProcessingStatus,
  RecyclingCenter,
} from "@/types";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { PaginationControls } from "@/components/shared/PaginationControls";
import {
  ProcessingStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

interface ItemRecyclingDraft {
  recyclableWeightKg: string;
  nonRecyclableWeightKg: string;
  recyclingCenterId: string;
  processingNotes: string;
  processingStatus: ProcessingStatus;
}

export default function OperatorRecyclingPage() {
  const [tab, setTab] = useState<"PAID" | "COMPLETED">("PAID");
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  // Draft map keyed by `${requestId}:${categoryId}`
  const [drafts, setDrafts] = useState<Record<string, ItemRecyclingDraft>>({});
  const [savingReqId, setSavingReqId] = useState<string | null>(null);
  const [completeTarget, setCompleteTarget] =
    useState<CollectionRequest | null>(null);
  const [completing, setCompleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status: tab,
        sort,
        page: String(page),
        limit: "10",
      });
      if (search.trim()) params.set("search", search.trim());

      const [reqRes, centersRes] = await Promise.all([
        apiFetch<{
          success: boolean;
          data: CollectionRequest[];
          pagination?: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
          };
        }>(`/api/requests/assigned?${params.toString()}`),
        apiFetch<{ success: boolean; data: RecyclingCenter[] }>(
          "/api/recycling-centers/active"
        ),
      ]);

      const reqList = reqRes.data || [];
      setRequests(reqList);
      if (reqRes.pagination) setPagination(reqRes.pagination);
      setCenters(centersRes.data || []);

      const nextDrafts: Record<string, ItemRecyclingDraft> = {};
      for (const req of reqList) {
        for (const item of req.items) {
          const actual = item.actualWeightKg ?? 0;
          const rec =
            item.recyclableWeightKg !== null &&
            item.recyclableWeightKg !== undefined
              ? String(item.recyclableWeightKg)
              : String(actual);
          const nonRec =
            item.nonRecyclableWeightKg !== null &&
            item.nonRecyclableWeightKg !== undefined
              ? String(item.nonRecyclableWeightKg)
              : "0";

          nextDrafts[`${req._id}:${item.categoryId}`] = {
            recyclableWeightKg: rec,
            nonRecyclableWeightKg: nonRec,
            recyclingCenterId: item.recyclingCenterId || "",
            processingNotes: item.processingNotes || "",
            processingStatus: item.processingStatus || "PENDING",
          };
        }
      }
      setDrafts(nextDrafts);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load recycling workspace"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, sort, tab]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateItemDraft = (
    reqId: string,
    catId: string,
    patch: Partial<ItemRecyclingDraft>
  ) => {
    const key = `${reqId}:${catId}`;
    setDrafts((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        ...patch,
      },
    }));
  };

  const handleRecyclableChange = (
    reqId: string,
    catId: string,
    actualKg: number,
    rawVal: string
  ) => {
    const num = Number(rawVal);
    if (!Number.isNaN(num) && num >= 0 && num <= actualKg) {
      const rem = Math.max(0, Math.round((actualKg - num) * 100) / 100);
      updateItemDraft(reqId, catId, {
        recyclableWeightKg: rawVal,
        nonRecyclableWeightKg: String(rem),
      });
    } else {
      updateItemDraft(reqId, catId, { recyclableWeightKg: rawVal });
    }
  };

  const handleSaveRecycling = async (req: CollectionRequest) => {
    const itemsPayload = [];

    for (const item of req.items) {
      const key = `${req._id}:${item.categoryId}`;
      const d = drafts[key];
      const actualKg = Number(item.actualWeightKg || 0);
      const recKg = Number(d?.recyclableWeightKg);
      const nonRecKg = Number(d?.nonRecyclableWeightKg);

      if (Number.isNaN(recKg) || Number.isNaN(nonRecKg) || recKg < 0 || nonRecKg < 0) {
        toast.error(`Enter valid non-negative weights for ${item.categoryName}.`);
        return;
      }

      if (Math.abs(recKg + nonRecKg - actualKg) > 0.01) {
        toast.error(
          `${item.categoryName}: Recyclable (${recKg} kg) + Non-recyclable (${nonRecKg} kg) must equal Actual Weight (${actualKg} kg).`
        );
        return;
      }

      itemsPayload.push({
        categoryId: item.categoryId,
        recyclableWeightKg: recKg,
        nonRecyclableWeightKg: nonRecKg,
        recyclingCenterId: d?.recyclingCenterId || "",
        processingNotes: d?.processingNotes?.trim() || "",
        processingStatus: d?.processingStatus || "PENDING",
      });
    }

    setSavingReqId(req._id);
    try {
      const res = await apiFetch<{
        success: boolean;
        message: string;
        data: CollectionRequest;
      }>(`/api/requests/${req._id}/recycling`, {
        method: "PATCH",
        body: { items: itemsPayload },
      });

      setRequests((prev) =>
        prev.map((r) => (r._id === req._id ? res.data : r))
      );
      toast.success(res.message);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to save recycling data"
      );
    } finally {
      setSavingReqId(null);
    }
  };

  const handleMarkComplete = async () => {
    if (!completeTarget) return;
    setCompleting(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        `/api/requests/${completeTarget._id}/complete`,
        { method: "PATCH" }
      );
      toast.success(res.message);
      setCompleteTarget(null);
      loadData();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not complete request"
      );
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold text-[#0B261E]">
            Waste Sorting &amp; Recycling
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
            Record recyclable vs. non-recyclable quantities for paid requests
            and mark fully processed pickups as Completed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            size="sm"
            className="rounded-full h-8.5 text-xs"
            variant={tab === "PAID" ? "emerald" : "outline"}
            onClick={() => {
              setTab("PAID");
              setPage(1);
            }}
          >
            Ready to Process (PAID)
          </Button>
          <Button
            type="button"
            size="sm"
            className="rounded-full h-8.5 text-xs"
            variant={tab === "COMPLETED" ? "default" : "outline"}
            onClick={() => {
              setTab("COMPLETED");
              setPage(1);
            }}
          >
            Completed
          </Button>
        </div>
      </div>

      <Card className="rounded-2xl border-[#E2EAE5]">
        <CardContent className="p-3.5 sm:p-4 flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search request #, customer, or area..."
              className="pl-9"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="flex h-10 sm:w-52 rounded-xl border border-input bg-white px-3.5 text-sm"
            aria-label="Sort recycling queue"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
          </select>
        </CardContent>
      </Card>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full rounded-2xl" />
          ))}
        </div>
      ) : requests.length === 0 ? (
        <Card className="p-14 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E]">
            <Recycle className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-[#0F3D2E]">
            {tab === "PAID"
              ? "No paid requests awaiting sorting"
              : "No completed recycling records yet"}
          </h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            {tab === "PAID"
              ? "Once Customers complete Stripe payment on your collected pickups, they will appear here for recycling entry."
              : "Completed collections will appear here for reference."}
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          {requests.map((req) => {
            const allProcessedInDB = req.items.every(
              (item) => item.processingStatus === "PROCESSED"
            );
            const isSaving = savingReqId === req._id;

            return (
              <Card key={req._id}>
                <CardHeader className="border-b border-border bg-secondary/30 rounded-t-2xl">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <CardTitle>{req.requestNumber}</CardTitle>
                        <RequestStatusBadge status={req.requestStatus} />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Customer: {req.customerName} · Collected:{" "}
                        {formatDate(req.collectedAt)}
                      </p>
                    </div>

                    {tab === "PAID" && (
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isSaving}
                          onClick={() => handleSaveRecycling(req)}
                        >
                          {isSaving ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Save className="h-4 w-4" />
                          )}
                          Save Sorting Records
                        </Button>
                        <Button
                          type="button"
                          variant="emerald"
                          size="sm"
                          disabled={!allProcessedInDB || isSaving}
                          onClick={() => setCompleteTarget(req)}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Mark Completed
                        </Button>
                      </div>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="p-3.5 sm:p-5 space-y-3.5 sm:space-y-4">
                  {req.items.map((item) => {
                    const key = `${req._id}:${item.categoryId}`;
                    const d = drafts[key];
                    const actualKg = Number(item.actualWeightKg || 0);
                    const recNum = Number(d?.recyclableWeightKg || 0);
                    const nonRecNum = Number(d?.nonRecyclableWeightKg || 0);
                    const sumMatches =
                      Math.abs(recNum + nonRecNum - actualKg) <= 0.01;

                    return (
                      <div
                        key={item.categoryId}
                        className="rounded-2xl border border-[#E2EAE5] bg-white p-3.5 sm:p-4 space-y-3.5 sm:space-y-4 min-w-0"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-[#0B261E]">
                              {item.categoryName}
                            </span>
                            <Badge variant="outline">
                              Actual: {formatWeight(actualKg)}
                            </Badge>
                          </div>
                          <ProcessingStatusBadge status={item.processingStatus} />
                        </div>

                        {tab === "PAID" && d ? (
                          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3 items-end">
                            <div className="space-y-1">
                              <Label className="text-xs">
                                Recyclable (kg)
                              </Label>
                              <Input
                                type="number"
                                step="0.1"
                                min="0"
                                max={actualKg}
                                value={d.recyclableWeightKg}
                                onChange={(e) =>
                                  handleRecyclableChange(
                                    req._id,
                                    item.categoryId,
                                    actualKg,
                                    e.target.value
                                  )
                                }
                              />
                            </div>

                            <div className="space-y-1">
                              <Label className="text-xs">
                                Non-Recyclable (kg)
                              </Label>
                              <Input
                                type="number"
                                step="0.1"
                                min="0"
                                max={actualKg}
                                value={d.nonRecyclableWeightKg}
                                onChange={(e) =>
                                  updateItemDraft(req._id, item.categoryId, {
                                    nonRecyclableWeightKg: e.target.value,
                                  })
                                }
                              />
                            </div>

                            <div className="space-y-1">
                              <Label className="text-xs">
                                Recycling Center (Optional)
                              </Label>
                              <select
                                value={d.recyclingCenterId}
                                onChange={(e) =>
                                  updateItemDraft(req._id, item.categoryId, {
                                    recyclingCenterId: e.target.value,
                                  })
                                }
                                className="flex h-10 w-full rounded-xl border border-input bg-white px-3 text-xs"
                              >
                                <option value="">None / General</option>
                                {centers.map((c) => (
                                  <option key={c._id} value={c._id}>
                                    {c.name}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1">
                              <Label className="text-xs">
                                Processing Status
                              </Label>
                              <select
                                value={d.processingStatus}
                                onChange={(e) =>
                                  updateItemDraft(req._id, item.categoryId, {
                                    processingStatus: e.target
                                      .value as ProcessingStatus,
                                  })
                                }
                                className="flex h-10 w-full rounded-xl border border-input bg-white px-3 text-xs font-semibold"
                              >
                                <option value="PENDING">PENDING</option>
                                <option value="PROCESSED">PROCESSED</option>
                              </select>
                            </div>

                            <div className="space-y-1 col-span-2 lg:col-span-1">
                              <Label className="text-xs">
                                Processing Notes
                              </Label>
                              <Input
                                value={d.processingNotes}
                                onChange={(e) =>
                                  updateItemDraft(req._id, item.categoryId, {
                                    processingNotes: e.target.value,
                                  })
                                }
                                placeholder="Sorting notes..."
                              />
                            </div>

                            {!sumMatches && (
                              <p className="col-span-2 lg:col-span-5 text-xs text-red-600 font-medium">
                                Validation: Recyclable ({recNum} kg) +
                                Non-recyclable ({nonRecNum} kg) ={" "}
                                {(recNum + nonRecNum).toFixed(2)} kg. Must equal{" "}
                                {actualKg} kg.
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="grid sm:grid-cols-4 gap-3 text-xs">
                            <div>
                              <span className="text-muted-foreground">
                                Recyclable:
                              </span>{" "}
                              <strong className="text-[#16A34A]">
                                {formatWeight(item.recyclableWeightKg)}
                              </strong>
                            </div>
                            <div>
                              <span className="text-muted-foreground">
                                Non-Recyclable:
                              </span>{" "}
                              <strong>
                                {formatWeight(item.nonRecyclableWeightKg)}
                              </strong>
                            </div>
                            <div>
                              <span className="text-muted-foreground">
                                Facility:
                              </span>{" "}
                              <strong>{item.recyclingCenterName || "—"}</strong>
                            </div>
                            <div>
                              <span className="text-muted-foreground">
                                Notes:
                              </span>{" "}
                              <span>{item.processingNotes || "—"}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {tab === "PAID" && !allProcessedInDB && (
                    <p className="text-xs text-muted-foreground">
                      Tip: Set all waste categories to{" "}
                      <strong>PROCESSED</strong> and click{" "}
                      <strong>Save Sorting Records</strong> to unlock{" "}
                      <strong>Mark Completed</strong>.
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}

          <PaginationControls
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={setPage}
          />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(completeTarget)}
        onOpenChange={(open) => !open && setCompleteTarget(null)}
        variant="default"
        title={`Complete Request ${completeTarget?.requestNumber || ""}?`}
        description="All waste categories are processed. Marking this request as COMPLETED will publish the final recycling summary to the Customer and Admin."
        confirmLabel="Mark as Completed"
        loading={completing}
        onConfirm={handleMarkComplete}
      />
    </div>
  );
}
