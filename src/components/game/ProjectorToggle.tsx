"use client";

import { useEffect, useState } from "react";
import { Presentation } from "lucide-react";
import { cn } from "@/lib/utils";

const KEY = "zeos-projector";

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Classroom mode: larger type and a forced light scheme so a teacher can
 * project a quiz. Persisted on the device; the attribute lives on <html>.
 */
export function ProjectorToggle() {
  const [on, setOn] = useState(read);

  useEffect(() => {
    const root = document.documentElement;
    if (on) root.dataset.projector = "on";
    else delete root.dataset.projector;
    try {
      localStorage.setItem(KEY, on ? "1" : "0");
    } catch {
      // Storage can be unavailable; the mode still applies to this page.
    }
    return () => {
      delete root.dataset.projector;
    };
  }, [on]);

  return (
    <button
      type="button"
      onClick={() => setOn((value) => !value)}
      aria-pressed={on}
      title="وضع العرض للقسم"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] transition-colors",
        on
          ? "bg-well text-ink"
          : "text-ink-3 hover:bg-well hover:text-ink",
      )}
    >
      <Presentation aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
      <span className="hidden sm:inline">وضع العرض</span>
    </button>
  );
}
