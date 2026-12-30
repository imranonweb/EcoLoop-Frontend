"use client";

import { useCallback, useEffect, useState } from "react";
import { Factory, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { RecyclingCenter } from "@/types";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { PaginationControls } from "@/components/shared/PaginationControls";
import { Badge } from "@/components/ui/badge";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export default function AdminRecyclingCentersPage() {
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCenter, setEditingCenter] = useState<RecyclingCenter | null>(
    null
  );
  const [form, setForm] = useState({
    name: "",
    location: "",
    description: "",
    isActive: true,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<RecyclingCenter | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const fetchCenters = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        status: statusFilter,
      });
      if (search.trim()) params.set("search", search.trim());

      const res = await apiFetch<{
        success: boolean;
        data: RecyclingCenter[];
        pagination: typeof pagination;
      }>(`/api/recycling-centers?${params.toString()}`);

      setCenters(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load recycling centers"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchCenters();
  }, [fetchCenters]);

  const openCreate = () => {
    setEditingCenter(null);
    setForm({ name: "", location: "", description: "", isActive: true });
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (center: RecyclingCenter) => {
    setEditingCenter(center);
    setForm({
      name: center.name,
      location: center.location,
      description: center.description || "",
      isActive: center.isActive,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = "Facility name is required";
    if (form.location.trim().length < 3) errs.location = "Location is required";
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        location: form.location.trim(),
        description: form.description.trim(),
        isActive: form.isActive,
      };
      if (editingCenter) {
        await apiFetch(`/api/recycling-centers/${editingCenter._id}`, {
          method: "PATCH",
          body: payload,
        });
        toast.success("Recycling center updated");
      } else {
        await apiFetch("/api/recycling-centers", {
          method: "POST",
          body: payload,
        });
        toast.success("Recycling center created");
      }
      setModalOpen(false);
      fetchCenters();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to save recycling center"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (
    center: RecyclingCenter,
    nextState: boolean
  ) => {
    try {
      await apiFetch(`/api/recycling-centers/${center._id}`, {
        method: "PATCH",
        body: { isActive: nextState },
      });
      setCenters((prev) =>
        prev.map((c) =>
          c._id === center._id ? { ...c, isActive: nextState } : c
        )
      );
      toast.success(
        `Facility "${center.name}" marked ${nextState ? "Active" : "Inactive"}`
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update status"
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        `/api/recycling-centers/${deleteTarget._id}`,
        { method: "DELETE" }
      );
      toast.success(res.message);
      setDeleteTarget(null);
      fetchCenters();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to remove recycling center"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold text-[#0B261E]">
            Manage Recycling Centers
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
            Maintain partner sorting and recovery facilities selectable by
            Operators during waste processing.
          </p>
        </div>
        <Button onClick={openCreate} variant="emerald" size="sm" className="rounded-full h-9 px-4 self-start sm:self-auto shrink-0">
          <Plus className="h-4 w-4" />
          Add Facility
        </Button>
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
              placeholder="Search facilities by name or location..."
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {(["all", "active", "inactive"] as const).map((status) => (
              <Button
                key={status}
                type="button"
                size="sm"
                variant={statusFilter === status ? "default" : "outline"}
                onClick={() => {
                  setStatusFilter(status);
                  setPage(1);
                }}
                className="capitalize rounded-full h-8 px-3 text-xs"
              >
                {status}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0 sm:p-6">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : centers.length === 0 ? (
            <div className="py-16 px-4 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E]">
                <Factory className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-[#0F3D2E]">
                No recycling facilities found
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Add active recycling centers to track recovery facility
                performance.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">
                        Facility Name
                      </th>
                      <th className="py-3.5 px-4 font-semibold">Location</th>
                      <th className="py-3.5 px-4 font-semibold hidden md:table-cell">
                        Specialization
                      </th>
                      <th className="py-3.5 px-4 font-semibold">Status</th>
                      <th className="py-3.5 px-4 font-semibold text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {centers.map((center) => (
                      <tr
                        key={center._id}
                        className="hover:bg-secondary/40 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-semibold text-[#0F3D2E]">
                          {center.name}
                        </td>
                        <td className="py-3.5 px-4">{center.location}</td>
                        <td className="py-3.5 px-4 hidden md:table-cell text-xs text-muted-foreground max-w-xs truncate">
                          {center.description || "—"}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <Switch
                              checked={center.isActive}
                              onCheckedChange={(checked) =>
                                handleToggleActive(center, checked)
                              }
                            />
                            <Badge
                              variant={
                                center.isActive ? "emerald" : "secondary"
                              }
                            >
                              {center.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => openEdit(center)}
                              aria-label="Edit facility"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              onClick={() => setDeleteTarget(center)}
                              aria-label="Delete facility"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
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

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-md max-h-[90vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingCenter ? "Edit Recycling Facility" : "Add Recycling Facility"}
            </DialogTitle>
            <DialogDescription>
              Operators select from active facilities when recording recycled
              weights.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="rc-name">Facility Name</Label>
              <Input
                id="rc-name"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="EcoLoop Central MRF"
              />
              {formErrors.name && (
                <p className="text-xs text-red-600">{formErrors.name}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rc-loc">Location / Address</Label>
              <Input
                id="rc-loc"
                value={form.location}
                onChange={(e) =>
                  setForm((f) => ({ ...f, location: e.target.value }))
                }
                placeholder="Industrial Park Way, Metro City"
              />
              {formErrors.location && (
                <p className="text-xs text-red-600">{formErrors.location}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rc-desc">Specialization / Notes (Optional)</Label>
              <Textarea
                id="rc-desc"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Optical plastic sorting, metals recovery..."
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3">
              <span className="text-sm font-semibold">Active Facility</span>
              <Switch
                checked={form.isActive}
                onCheckedChange={(checked) =>
                  setForm((f) => ({ ...f, isActive: checked }))
                }
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingCenter ? "Save Changes" : "Create Facility"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Remove "${deleteTarget?.name || ""}"?`}
        description="Unused facilities are permanently deleted. Facilities tied to processed recycling records are safely deactivated instead."
        confirmLabel="Delete / Deactivate"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
