"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Scale } from "lucide-react";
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
      <DialogContent className="max-w-lg bg-[#FDFBF7] border-[#D8D2C5]">
        {category && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2 mb-1.5">
                <Badge variant="emerald">Active Stream</Badge>
                <Badge variant="outline">
                  <Scale className="h-3 w-3" />
                  {formatCurrency(category.pricePerKg)} / KG
                </Badge>
              </div>
              <DialogTitle className="text-2xl font-heading">
                {category.name}
              </DialogTitle>
              <DialogDescription>
                Verified doorstep weighing and audited recovery sorting.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="overflow-hidden rounded-lg border border-[#D8D2C5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-52 w-full object-cover"
                />
              </div>

              <p className="text-sm text-[#4C5E56] leading-relaxed">
                {category.description}
              </p>

              {category.examples && category.examples.length > 0 && (
                <div className="rounded-lg border border-[#D8D2C5] bg-[#F5F1E8] p-4 space-y-2.5">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#102A22]">
                    Accepted Materials
                  </p>
                  <ul className="grid sm:grid-cols-2 gap-2">
                    {category.examples.map((example) => (
                      <li
                        key={example}
                        className="flex items-start gap-2 text-xs text-[#102A22]"
                      >
                        <Check className="h-3.5 w-3.5 text-[#1E7E4C] shrink-0 mt-0.5" />
                        <span>{example}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-xs text-[#4C5E56] border-l-2 border-[#C25934] pl-3 py-0.5">
                <strong className="text-[#102A22]">Honest Weighing:</strong>{" "}
                Your initial estimate is only for planning. Final fee is
                computed strictly from actual kilograms recorded by your
                Operator.
              </p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Close
              </Button>
              <Button asChild variant="default">
                <Link href={pickupHref}>
                  Request Pickup
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
