"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getModuleById, getModulePath } from "@/lib/curriculum";
import { getExplanation } from "@/lib/explanations";
import { MODULE_PAGE_COPY } from "@/i18n/labels";

/**
 * The correction, written in the margin: the concept to re-read, then the
 * explanation. Two pen rules, nothing else.
 */
export function ConceptFeedback({
  moduleId,
  questionId,
  category,
}: {
  moduleId: string;
  questionId: string;
  category?: string;
}) {
  const owner = getModuleById(moduleId);
  const concept =
    owner?.concepts.find((item) => item.name === category) ??
    owner?.concepts.find(
      (item) =>
        category &&
        (item.name.includes(category) || category.includes(item.name)),
    );
  const note =
    concept && concept.description && concept.description !== concept.name
      ? concept.description
      : null;
  const explanation = getExplanation(moduleId, questionId);
  const moduleHref = getModulePath(moduleId);

  return (
    <div className="mt-5 space-y-4">
      <div className="margin-note margin-note--ink">
        <p className="text-[13px] font-medium text-ink">
          {concept ? `المفهوم: ${concept.name}` : "راجع هذا المحور"}
        </p>
        {note && (
          <p className="mt-1 text-[13px] leading-[1.75] text-ink-2">{note}</p>
        )}
        {moduleHref && (
          <Link
            href={moduleHref}
            className="mt-1.5 inline-flex items-center gap-1 text-[13px] text-ink-3 transition-colors hover:text-ink"
          >
            المحور كاملاً
            <ChevronRight
              aria-hidden="true"
              className="h-3.5 w-3.5 rtl:-scale-x-100"
            />
          </Link>
        )}
      </div>

      {explanation && (
        <div className="margin-note margin-note--tint">
          <p className="text-[13px] font-medium text-pen">
            {MODULE_PAGE_COPY.explanationLabel}
          </p>
          <p className="mt-1 font-reading text-[15px] leading-[1.8] text-ink-2">
            {explanation}
          </p>
        </div>
      )}
    </div>
  );
}
