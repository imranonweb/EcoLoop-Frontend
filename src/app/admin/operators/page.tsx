"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Eye,
  Loader2,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate, formatWeight } from "@/lib/utils";
import type { CollectionRequest, SessionUser } from "@/types";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ImageUpload } from "@/components/shared/ImageUpload";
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

interface OperatorStats {
  totalAssigned: number;
  scheduledCount: number;
  collectedCount: number;
  completedCount: number;
  totalCollectedKg: number;
}

interface OperatorRow extends SessionUser {
  createdAt?: string | null;
  stats: OperatorStats;
}

interface OperatorDetails extends OperatorRow {
  assignedRequests: CollectionRequest[];
}

export default function AdminOperatorsPage() {
  const [operators, setOperators] = useState<OperatorRow[]>([]);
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
  const [editingOp, setEditingOp] = useState<OperatorRow | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    temporaryPassword: "",
    address: "",
    image: "",
    isActive: true,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedDetails, setSelectedDetails] =
    useState<OperatorDetails | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<OperatorRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchOperators = useCallback(async () => {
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
        data: OperatorRow[];
        pagination: typeof pagination;
      }>(`/api/operators?${params.toString()}`);

      setOperators(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load operators"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchOperators();
  }, [fetchOperators]);

  const openCreateModal = () => {
    setEditingOp(null);
    setForm({
      name: "",
      email: "",
      phone: "",
      temporaryPassword: "",
      address: "",
      image: "",
      isActive: true,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (op: OperatorRow) => {
    setEditingOp(op);
    setForm({
      name: op.name,
      email: op.email,
      phone: op.phone || "",
      temporaryPassword: "",
      address: op.address || "",
      image: op.image || "",
      isActive: op.isActive,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const openDetailsModal = async (opId: string) => {
    setDetailsOpen(true);
    setDetailsLoading(true);
    setSelectedDetails(null);
    try {
      const res = await apiFetch<{ success: boolean; data: OperatorDetails }>(
        `/api/operators/${opId}`
      );
      setSelectedDetails(res.data);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load operator details"
      );
      setDetailsOpen(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  const validateForm = () => {
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      errs.name = "Full name must be at least 2 characters";
    }
    if (!editingOp && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = "Enter a valid email address";
    }
    if (form.phone.trim().length < 7) {
      errs.phone = "Enter a valid phone number";
    }
    if (!editingOp && form.temporaryPassword.length < 8) {
      errs.temporaryPassword =
        "Temporary password must be at least 8 characters";
    }
    if (
      editingOp &&
      form.temporaryPassword &&
      form.temporaryPassword.length < 8
    ) {
      errs.temporaryPassword = "New password must be at least 8 characters";
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveOperator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      if (editingOp) {
        const body: Record<string, unknown> = {
          name: form.name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          image: form.image.trim(),
          isActive: form.isActive,
        };
        if (form.temporaryPassword) {
          body.temporaryPassword = form.temporaryPassword;
        }
        await apiFetch(`/api/operators/${editingOp.id}`, {
          method: "PATCH",
          body,
        });
        toast.success("Operator updated successfully");
      } else {
        await apiFetch("/api/operators", {
          method: "POST",
          body: {
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim(),
            temporaryPassword: form.temporaryPassword,
            address: form.address.trim(),
            image: form.image.trim(),
          },
        });
        toast.success("Operator account created");
      }
      setModalOpen(false);
      fetchOperators();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save operator"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (op: OperatorRow, nextState: boolean) => {
    try {
      await apiFetch(`/api/operators/${op.id}`, {
        method: "PATCH",
        body: { isActive: nextState },
      });
      setOperators((prev) =>
        prev.map((item) =>
          item.id === op.id ? { ...item, isActive: nextState } : item
        )
      );
      toast.success(
        `Operator ${op.name} ${nextState ? "activated" : "deactivated"}`
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update operator"
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiFetch<{
        success: boolean;
        action: string;
        message: string;
      }>(`/api/operators/${deleteTarget.id}`, {
        method: "DELETE",
      });
      toast.success(res.message);
      setDeleteTarget(null);
      fetchOperators();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to remove operator"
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
            Manage Operators
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
            Create field Operator accounts, monitor collection performance, and
            control active access.
          </p>
        </div>
        <Button onClick={openCreateModal} variant="emerald" size="sm" className="rounded-full h-9 px-4 self-start sm:self-auto shrink-0">
          <Plus className="h-4 w-4" />
          Create Operator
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
              placeholder="Search operators by name, email, or phone..."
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
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : operators.length === 0 ? (
            <div className="py-16 px-4 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E]">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-[#0F3D2E]">
                No Operator accounts found
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Click &ldquo;Create Operator&rdquo; to provision a new field
                collection staff member.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">Operator</th>
                      <th className="py-3.5 px-4 font-semibold hidden md:table-cell">
                        Phone
                      </th>
                      <th className="py-3.5 px-4 font-semibold">
                        Collection Stats
                      </th>
                      <th className="py-3.5 px-4 font-semibold">Status</th>
                      <th className="py-3.5 px-4 font-semibold text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {operators.map((op) => (
                      <tr
                        key={op.id}
                        className="hover:bg-secondary/40 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            {op.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={op.image}
                                alt={op.name}
                                className="h-10 w-10 rounded-xl object-cover border border-border"
                              />
                            ) : (
                              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] text-xs font-bold text-white shrink-0">
                                {op.name.slice(0, 2).toUpperCase()}
                              </span>
                            )}
                            <div>
                              <p className="font-semibold text-[#0F3D2E]">
                                {op.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {op.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 hidden md:table-cell text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5" />
                            {op.phone || "—"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1.5">
                            <Badge variant="outline">
                              {op.stats.totalAssigned} Assigned
                            </Badge>
                            <Badge variant="emerald">
                              {op.stats.completedCount} Completed
                            </Badge>
                            <Badge variant="blue">
                              {formatWeight(op.stats.totalCollectedKg)}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <Switch
                              checked={op.isActive}
                              onCheckedChange={(checked) =>
                                handleToggleActive(op, checked)
                              }
                            />
                            <Badge
                              variant={op.isActive ? "emerald" : "secondary"}
                            >
                              {op.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => openDetailsModal(op.id)}
                              aria-label="View operator details"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditModal(op)}
                              aria-label="Edit operator"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              onClick={() => setDeleteTarget(op)}
                              aria-label="Delete operator"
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

      {/* Create / Edit Operator Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingOp ? "Update Operator Account" : "Create Operator Account"}
            </DialogTitle>
            <DialogDescription>
              {editingOp
                ? "Edit Operator profile information, active status, or issue a new temporary password."
                : "Only Administrators can create Operator accounts. Provide a temporary password for first sign-in."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveOperator} className="space-y-4" noValidate>
            <ImageUpload
              shape="avatar"
              folder="profiles"
              label="Operator Photo (Optional)"
              value={form.image}
              onChange={(url) => setForm((f) => ({ ...f, image: url }))}
            />

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="op-name">Full Name</Label>
                <Input
                  id="op-name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  placeholder="Marcus Rivera"
                />
                {formErrors.name && (
                  <p className="text-xs text-red-600">{formErrors.name}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="op-phone">Phone Number</Label>
                <Input
                  id="op-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  placeholder="+1 (555) 010-0099"
                />
                {formErrors.phone && (
                  <p className="text-xs text-red-600">{formErrors.phone}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="op-email">Email Address</Label>
              <Input
                id="op-email"
                type="email"
                value={form.email}
                disabled={Boolean(editingOp)}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
                placeholder="operator@ecoloop.com"
                className={editingOp ? "bg-muted/60" : ""}
              />
              {formErrors.email && (
                <p className="text-xs text-red-600">{formErrors.email}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="op-password">
                {editingOp
                  ? "Reset Temporary Password (Optional)"
                  : "Temporary Password"}
              </Label>
              <Input
                id="op-password"
                type="password"
                value={form.temporaryPassword}
                onChange={(e) =>
                  setForm((f) => ({ ...f, temporaryPassword: e.target.value }))
                }
                placeholder={
                  editingOp
                    ? "Leave blank to keep existing password"
                    : "Minimum 8 characters"
                }
              />
              {formErrors.temporaryPassword && (
                <p className="text-xs text-red-600">
                  {formErrors.temporaryPassword}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="op-address">Depot / Base Address (Optional)</Label>
              <Input
                id="op-address"
                value={form.address}
                onChange={(e) =>
                  setForm((f) => ({ ...f, address: e.target.value }))
                }
                placeholder="24 Fleet Depot, Metro City"
              />
            </div>

            {editingOp && (
              <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Account Active
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Deactivating immediately revokes login sessions
                  </p>
                </div>
                <Switch
                  checked={form.isActive}
                  onCheckedChange={(checked) =>
                    setForm((f) => ({ ...f, isActive: checked }))
                  }
                />
              </div>
            )}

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
                {editingOp ? "Save Changes" : "Create Operator"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Operator Details & Stats Modal */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle>Operator Details &amp; Performance</DialogTitle>
            <DialogDescription>
              Assigned collection metrics and recent pickup history.
            </DialogDescription>
          </DialogHeader>

          {detailsLoading || !selectedDetails ? (
            <div className="space-y-3 py-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-secondary/35 p-4">
                <div>
                  <p className="font-bold text-base text-[#0F3D2E]">
                    {selectedDetails.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {selectedDetails.email} · {selectedDetails.phone || "No phone"}
                  </p>
                </div>
                <Badge
                  variant={selectedDetails.isActive ? "emerald" : "secondary"}
                >
                  {selectedDetails.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  {
                    label: "Assigned",
                    value: selectedDetails.stats.totalAssigned,
                  },
                  {
                    label: "Scheduled",
                    value: selectedDetails.stats.scheduledCount,
                  },
                  {
                    label: "Completed",
                    value: selectedDetails.stats.completedCount,
                  },
                  {
                    label: "Collected",
                    value: formatWeight(selectedDetails.stats.totalCollectedKg),
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-border bg-white p-3 text-center"
                  >
                    <p className="text-lg font-bold text-[#0F3D2E]">
                      {stat.value}
                    </p>
                    <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Assigned Collection Requests ({selectedDetails.assignedRequests.length})
                </p>
                {selectedDetails.assignedRequests.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border py-6 text-center text-xs text-muted-foreground">
                    No collection requests assigned to this operator yet.
                  </p>
                ) : (
                  <div className="max-h-52 overflow-y-auto divide-y divide-border rounded-xl border border-border">
                    {selectedDetails.assignedRequests.map((req) => (
                      <div
                        key={req._id}
                        className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#0F3D2E]">
                            {req.requestNumber}
                          </p>
                          <p className="text-muted-foreground">
                            {req.customerName} · {formatDate(req.preferredDate)}
                          </p>
                        </div>
                        <Badge variant="outline">{req.requestStatus}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Remove Operator "${deleteTarget?.name || ""}"?`}
        description="Unused Operator accounts are permanently deleted. Operators with historical collection records are safely deactivated instead so audit trails remain intact."
        confirmLabel="Delete / Deactivate"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
