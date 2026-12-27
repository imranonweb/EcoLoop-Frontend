"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Scale } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { WasteCategory } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CategoryDetailModalProps {
  category: WasteCategory | null;
  onClose: () => void;
  pickupHref: string;
}

export function CategoryDetailModal({
  category,
  onClose,
  pickupHref,
}: CategoryDetailModalProps) {
  return (
    <Dialog open={Boolean(category)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        {category && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="emerald">Active Category</Badge>
                <Badge variant="outline">
                  <Scale className="h-3 w-3" />
                  {formatCurrency(category.pricePerKg)} / kg
                </Badge>
              </div>
              <DialogTitle className="text-xl">{category.name}</DialogTitle>
              <DialogDescription>
                Verified doorstep pickup and certified sorting for this waste
                stream.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="overflow-hidden rounded-2xl border border-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-52 w-full object-cover"
                />
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                {category.description}
              </p>

              {category.examples && category.examples.length > 0 && (
                <div className="rounded-2xl bg-secondary/45 border border-border p-4 space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                    Accepted Waste Examples
                  </p>
                  <ul className="grid sm:grid-cols-2 gap-2">
                    {category.examples.map((example) => (
                      <li
                        key={example}
                        className="flex items-start gap-2 text-xs text-foreground"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                        <span>{example}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-xs text-muted-foreground bg-amber-50/80 border border-amber-200/70 rounded-xl px-3.5 py-2.5">
                <strong className="text-amber-900">Transparent Pricing:</strong>{" "}
                Your initial fee is estimated from your entered weight. Final
                billing is calculated strictly from the actual collected weight
                verified on-site by your assigned Operator.
              </p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Close
              </Button>
              <Button asChild variant="emerald">
                <Link href={pickupHref}>
                  Request Pickup
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
