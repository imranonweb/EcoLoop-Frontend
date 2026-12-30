"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Eye,
  FolderKanban,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { WasteCategory } from "@/types";
import { ImageUpload } from "@/components/shared/ImageUpload";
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

interface CategoryFormState {
  name: string;
  description: string;
  image: string;
  pricePerKg: string;
  examplesText: string;
  isActive: boolean;
}

const EMPTY_FORM: CategoryFormState = {
  name: "",
  description: "",
  image: "",
  pricePerKg: "1.50",
  examplesText: "",
  isActive: true,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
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
  const [editingCategory, setEditingCategory] = useState<WasteCategory | null>(
    null
  );
  const [form, setForm] = useState<CategoryFormState>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const [detailsCategory, setDetailsCategory] = useState<WasteCategory | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<WasteCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = useCallback(async () => {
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
        data: WasteCategory[];
        pagination: typeof pagination;
      }>(`/api/categories?${params.toString()}`);

      setCategories(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load categories"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (cat: WasteCategory) => {
    setEditingCategory(cat);
    setForm({
      name: cat.name,
      description: cat.description,
      image: cat.image,
      pricePerKg: String(cat.pricePerKg),
      examplesText: (cat.examples || []).join(", "),
      isActive: cat.isActive,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const validateForm = () => {
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      errs.name = "Category name must be at least 2 characters";
    }
    if (form.description.trim().length < 10) {
      errs.description = "Description must be at least 10 characters";
    }
    if (!form.image.trim()) {
      errs.image = "Category image is required (upload via Cloudinary)";
    }
    const price = Number(form.pricePerKg);
    if (Number.isNaN(price) || price < 0.05) {
      errs.pricePerKg = "Price per kg must be at least $0.05";
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const examples = form.examplesText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      pricePerKg: Number(form.pricePerKg),
      examples,
      isActive: form.isActive,
    };

    setSubmitting(true);
    try {
      if (editingCategory) {
        await apiFetch(`/api/categories/${editingCategory._id}`, {
          method: "PATCH",
          body: payload,
        });
        toast.success("Waste category updated");
      } else {
        await apiFetch("/api/categories", {
          method: "POST",
          body: payload,
        });
        toast.success("Waste category created");
      }
      setModalOpen(false);
      fetchCategories();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save category"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (cat: WasteCategory, nextState: boolean) => {
    try {
      await apiFetch(`/api/categories/${cat._id}`, {
        method: "PATCH",
        body: { isActive: nextState },
      });
      setCategories((prev) =>
        prev.map((c) => (c._id === cat._id ? { ...c, isActive: nextState } : c))
      );
      toast.success(
        `Category "${cat.name}" marked ${nextState ? "Active" : "Inactive"}`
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
      const res = await apiFetch<{
        success: boolean;
        action: "deleted" | "deactivated";
        message: string;
      }>(`/api/categories/${deleteTarget._id}`, {
        method: "DELETE",
      });
      toast.success(res.message);
      setDeleteTarget(null);
      fetchCategories();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete category"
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
            Manage Waste Categories
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
            Configure waste streams, per-kilogram collection pricing, and
            accepted item examples shown across the public site and pickup form.
          </p>
        </div>
        <Button onClick={openCreateModal} variant="emerald" size="sm" className="rounded-full h-9 px-4 self-start sm:self-auto shrink-0">
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      {/* Search & Status Filters */}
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
              placeholder="Search categories by name or description..."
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

      {/* Categories Table */}
      <Card>
        <CardContent className="p-0 sm:p-6">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="py-16 px-4 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E]">
                <FolderKanban className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-[#0F3D2E]">
                No waste categories found
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Create your first waste category or adjust your search and
                status filters.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">Category</th>
                      <th className="py-3.5 px-4 font-semibold">Price / KG</th>
                      <th className="py-3.5 px-4 font-semibold hidden md:table-cell">
                        Accepted Examples
                      </th>
                      <th className="py-3.5 px-4 font-semibold">Status</th>
                      <th className="py-3.5 px-4 font-semibold text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {categories.map((cat) => (
                      <tr
                        key={cat._id}
                        className="hover:bg-secondary/40 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={cat.image}
                              alt={cat.name}
                              className="h-11 w-11 rounded-xl object-cover border border-border shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-[#0F3D2E] truncate">
                                {cat.name}
                              </p>
                              <p className="text-xs text-muted-foreground line-clamp-1 max-w-xs">
                                {cat.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-foreground whitespace-nowrap">
                          {formatCurrency(cat.pricePerKg)}/kg
                        </td>
                        <td className="py-3.5 px-4 hidden md:table-cell">
                          <span className="text-xs text-muted-foreground">
                            {cat.examples?.length
                              ? cat.examples.slice(0, 2).join(", ") +
                                (cat.examples.length > 2
                                  ? ` +${cat.examples.length - 2}`
                                  : "")
                              : "—"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <Switch
                              checked={cat.isActive}
                              onCheckedChange={(checked) =>
                                handleToggleActive(cat, checked)
                              }
                              aria-label={`Toggle ${cat.name}`}
                            />
                            <Badge
                              variant={cat.isActive ? "emerald" : "secondary"}
                            >
                              {cat.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => setDetailsCategory(cat)}
                              aria-label="View details"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditModal(cat)}
                              aria-label="Edit category"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              onClick={() => setDeleteTarget(cat)}
                              aria-label="Delete category"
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

      {/* Create / Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Edit Waste Category" : "Create Waste Category"}
            </DialogTitle>
            <DialogDescription>
              Inactive categories are hidden from new pickup requests while
              preserving historical request snapshots.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveCategory} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label>Category Image (Required)</Label>
              <ImageUpload
                folder="categories"
                label="Upload Category Image"
                value={form.image}
                onChange={(url) => setForm((f) => ({ ...f, image: url }))}
              />
              {formErrors.image && (
                <p className="text-xs text-red-600">{formErrors.image}</p>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="cat-name">Category Name</Label>
                <Input
                  id="cat-name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  placeholder="e.g. Plastic & Polymers"
                />
                {formErrors.name && (
                  <p className="text-xs text-red-600">{formErrors.name}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cat-price">Price per KG (USD)</Label>
                <Input
                  id="cat-price"
                  type="number"
                  step="0.05"
                  min="0.05"
                  value={form.pricePerKg}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, pricePerKg: e.target.value }))
                  }
                  placeholder="1.50"
                />
                {formErrors.pricePerKg && (
                  <p className="text-xs text-red-600">
                    {formErrors.pricePerKg}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea
                id="cat-desc"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Explain how this material is collected and recycled..."
              />
              {formErrors.description && (
                <p className="text-xs text-red-600">{formErrors.description}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-examples">
                Accepted Waste Examples (comma-separated)
              </Label>
              <Input
                id="cat-examples"
                value={form.examplesText}
                onChange={(e) =>
                  setForm((f) => ({ ...f, examplesText: e.target.value }))
                }
                placeholder="PET bottles, HDPE jugs, clean containers"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Active for Customer Pickups
                </p>
                <p className="text-xs text-muted-foreground">
                  Show on public website and new collection forms
                </p>
              </div>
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
                {editingCategory ? "Save Changes" : "Create Category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Details Modal */}
      <Dialog
        open={Boolean(detailsCategory)}
        onOpenChange={(open) => !open && setDetailsCategory(null)}
      >
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-md max-h-[90vh] overflow-y-auto rounded-2xl">
          {detailsCategory && (
            <>
              <DialogHeader>
                <DialogTitle>{detailsCategory.name}</DialogTitle>
                <DialogDescription>
                  Created {formatDate(detailsCategory.createdAt)}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={detailsCategory.image}
                  alt={detailsCategory.name}
                  className="h-48 w-full rounded-2xl object-cover border border-border"
                />
                <div className="flex items-center justify-between">
                  <Badge
                    variant={detailsCategory.isActive ? "emerald" : "secondary"}
                  >
                    {detailsCategory.isActive ? "Active" : "Inactive"}
                  </Badge>
                  <span className="text-base font-bold text-[#0F3D2E]">
                    {formatCurrency(detailsCategory.pricePerKg)} / kg
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {detailsCategory.description}
                </p>
                {detailsCategory.examples?.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Accepted Examples
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {detailsCategory.examples.map((ex) => (
                        <Badge key={ex} variant="outline">
                          {ex}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Safe Delete / Deactivate Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Remove "${deleteTarget?.name || ""}"?`}
        description="Unused categories are permanently deleted. If this category is already referenced by historical collection requests, EcoLoop will automatically deactivate it instead so past records stay intact."
        confirmLabel="Delete / Deactivate"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
