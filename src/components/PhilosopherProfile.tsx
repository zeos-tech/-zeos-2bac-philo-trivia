"use client";

import { useId, useRef } from "react";
import { createPortal } from "react-dom";
import { useDialog } from "@/hooks/use-dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Philosopher } from "@/types";

interface PhilosopherProfileProps {
  philosopher: Philosopher;
  onClose: () => void;
}

/** A philosopher's card: name, era, one verified quote and the short bio. */
export function PhilosopherProfile({
  philosopher,
  onClose,
}: PhilosopherProfileProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  useDialog(true, onClose, closeRef);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4"
      onClick={onClose}
    >
      <div
        className="enter sheet lift w-full max-w-md overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-rule px-5 py-4">
          <div>
            <p className="text-[13px] text-ink-3">
              {philosopher.era}
            </p>
            <h2 id={titleId} className="mt-1 text-2xl text-ink">
              {philosopher.name}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="-me-1 rounded-md p-1.5 text-ink-3 transition-colors hover:text-ink"
          >
            <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="space-y-5 px-5 py-5">
          <blockquote className="margin-note">
            <p className="font-reading text-lg leading-[1.8] text-ink">
              «{philosopher.quote}»
            </p>
          </blockquote>

          <p className="text-sm leading-[1.85] text-ink-2">
            {philosopher.bio}
          </p>
        </div>

        <div className="border-t border-rule px-5 py-4">
          <Button variant="outline" className="w-full" onClick={onClose}>
            إغلاق
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
