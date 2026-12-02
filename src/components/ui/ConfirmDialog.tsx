"use client";

import { useId, useRef } from "react";
import { createPortal } from "react-dom";
import { useDialog } from "@/hooks/use-dialog";
import { Button } from "@/components/ui/Button";

/** One confirmation dialog for "this replaces something you have". */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  useDialog(open, onCancel, cancelRef);

  if (typeof document === "undefined" || !open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4"
      onClick={onCancel}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="enter sheet lift w-full max-w-sm p-6"
      >
        <h2 id={titleId} className="text-xl text-ink">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-[1.8] text-ink-2">{body}</p>
        <div className="mt-5 grid gap-2">
          <Button onClick={onConfirm}>{confirmLabel}</Button>
          <Button ref={cancelRef} variant="outline" onClick={onCancel}>
            {cancelLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
