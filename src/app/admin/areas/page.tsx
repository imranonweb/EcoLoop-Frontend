"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, MapPin, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { ServiceArea } from "@/types";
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

export default function AdminAreasPage() {
  const [areas, setAreas] = useState<ServiceArea[]>([]);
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
  const [editingArea, setEditingArea] = useState<ServiceArea | null>(null);
  const [form, setForm] = useState({
    name: "",
    city: "",
    description: "",
    isActive: true,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ServiceArea | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAreas = useCallback(async () => {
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
        data: ServiceArea[];
        pagination: typeof pagination;
      }>(`/api/areas?${params.toString()}`);

      setAreas(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load service areas"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchAreas();
  }, [fetchAreas]);

  const openCreate = () => {
    setEditingArea(null);
    setForm({ name: "", city: "", description: "", isActive: true });
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (area: ServiceArea) => {
    setEditingArea(area);
    setForm({
      name: area.name,
      city: area.city,
      description: area.description,
      isActive: area.isActive,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = "Area name is required";
    if (form.city.trim().length < 2) errs.city = "City or district is required";
    if (form.description.trim().length < 5) {
      errs.description = "Short description must be at least 5 characters";
    }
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
        city: form.city.trim(),
        description: form.description.trim(),
        isActive: form.isActive,
      };

      if (editingArea) {
        await apiFetch(`/api/areas/${editingArea._id}`, {
          method: "PATCH",
          body: payload,
        });
        toast.success("Service area updated");
      } else {
        await apiFetch("/api/areas", {
          method: "POST",
          body: payload,
        });
        toast.success("Service area created");
      }
      setModalOpen(false);
      fetchAreas();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save service area"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (area: ServiceArea, nextState: boolean) => {
    try {
      await apiFetch(`/api/areas/${area._id}`, {
        method: "PATCH",
        body: { isActive: nextState },
      });
      setAreas((prev) =>
        prev.map((a) => (a._id === area._id ? { ...a, isActive: nextState } : a))
      );
      toast.success(
        `Area "${area.name}" marked ${nextState ? "Active" : "Inactive"}`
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
        `/api/areas/${deleteTarget._id}`,
        { method: "DELETE" }
      );
      toast.success(res.message);
      setDeleteTarget(null);
      fetchAreas();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete area"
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
            Manage Collection Areas
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
            Define active neighborhoods and cities where Customers can book
            waste collection pickups.
          </p>
        </div>
        <Button onClick={openCreate} variant="emerald" size="sm" className="rounded-full h-9 px-4 self-start sm:self-auto shrink-0">
          <Plus className="h-4 w-4" />
          Add Service Area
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
              placeholder="Search by area name or city..."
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
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : areas.length === 0 ? (
            <div className="py-16 px-4 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E]">
                <MapPin className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-[#0F3D2E]">
                No service areas found
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Add active collection zones so Customers can select their pickup
                area.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">Area Name</th>
                      <th className="py-3.5 px-4 font-semibold">
                        City / District
                      </th>
                      <th className="py-3.5 px-4 font-semibold hidden md:table-cell">
                        Description
                      </th>
                      <th className="py-3.5 px-4 font-semibold">Status</th>
                      <th className="py-3.5 px-4 font-semibold text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {areas.map((area) => (
                      <tr
                        key={area._id}
                        className="hover:bg-secondary/40 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-semibold text-[#0F3D2E]">
                          {area.name}
                        </td>
                        <td className="py-3.5 px-4">{area.city}</td>
                        <td className="py-3.5 px-4 hidden md:table-cell text-xs text-muted-foreground max-w-sm truncate">
                          {area.description}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <Switch
                              checked={area.isActive}
                              onCheckedChange={(checked) =>
                                handleToggleActive(area, checked)
                              }
                            />
                            <Badge
                              variant={area.isActive ? "emerald" : "secondary"}
                            >
                              {area.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => openEdit(area)}
                              aria-label="Edit area"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              onClick={() => setDeleteTarget(area)}
                              aria-label="Delete area"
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
              {editingArea ? "Edit Service Area" : "Add Service Area"}
            </DialogTitle>
            <DialogDescription>
              Customers can only request pickups from active service areas.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="area-name">Area Name</Label>
              <Input
                id="area-name"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="e.g. Greenfield Downtown"
              />
              {formErrors.name && (
                <p className="text-xs text-red-600">{formErrors.name}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="area-city">City or District</Label>
              <Input
                id="area-city"
                value={form.city}
                onChange={(e) =>
                  setForm((f) => ({ ...f, city: e.target.value }))
                }
                placeholder="e.g. Metro City"
              />
              {formErrors.city && (
                <p className="text-xs text-red-600">{formErrors.city}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="area-desc">Short Description</Label>
              <Textarea
                id="area-desc"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Residential & commercial coverage notes..."
              />
              {formErrors.description && (
                <p className="text-xs text-red-600">{formErrors.description}</p>
              )}
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3">
              <span className="text-sm font-semibold">Active Service Zone</span>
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
                {editingArea ? "Save Changes" : "Create Area"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Remove Area "${deleteTarget?.name || ""}"?`}
        description="Unused areas are permanently deleted. Areas referenced by existing collection requests are safely deactivated instead."
        confirmLabel="Delete / Deactivate"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
