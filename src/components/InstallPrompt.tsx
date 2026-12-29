"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

declare global {
  interface Window {
    __zeosInstallPrompt?: BeforeInstallPromptEvent;
  }
}

const VISITS_KEY = "zeos-visits";
const DISMISS_KEY = "zeos-install-dismissed";

/**
 * Offers "add to home screen" after the second visit. Only renders when the
 * browser has provided an install prompt; dismissing is permanent on the
 * device, and an accepted install clears the banner.
 */
export function InstallPrompt() {
  const [promptEvent, setPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [eligible, setEligible] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISS_KEY) === "1") return;
      if (!sessionStorage.getItem("zeos-visit-counted")) {
        const visits = Number(localStorage.getItem(VISITS_KEY) ?? "0") + 1;
        localStorage.setItem(VISITS_KEY, String(visits));
        sessionStorage.setItem("zeos-visit-counted", "1");
      }
      const visits = Number(localStorage.getItem(VISITS_KEY) ?? "0");
      if (visits < 2) return;
    } catch {
      return;
    }

    // Defer the initial state update out of the effect body (lint + avoids a
    // synchronous re-render while the dashboard is mounting).
    const timer = window.setTimeout(() => {
      setEligible(true);
      const stored = window.__zeosInstallPrompt;
      if (stored) setPromptEvent(stored);
    }, 0);

    const onAvailable = () => {
      const event = window.__zeosInstallPrompt;
      if (event) setPromptEvent(event);
    };
    const onInstalled = () => {
      setHidden(true);
      setPromptEvent(null);
    };
    window.addEventListener("zeos-install-available", onAvailable);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("zeos-install-available", onAvailable);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!eligible || !promptEvent || hidden) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage failures; the banner still hides for this visit.
    }
    setHidden(true);
  };

  const install = async () => {
    const event = promptEvent;
    setPromptEvent(null);
    window.__zeosInstallPrompt = undefined;
    try {
      await event.prompt();
      const choice = await event.userChoice;
      if (choice.outcome === "accepted") {
        setHidden(true);
        return;
      }
    } catch {
      // Prompt rejected; allow the banner to be offered again next visit.
    }
    setPromptEvent(event);
  };

  return (
    <div className="border-b border-rule bg-pen-soft px-5 py-4">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-pen/30 bg-sheet text-pen"
        >
          <Download className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h2 className="font-sans text-sm font-medium text-ink">
            ثبّت «رحلة الفيلسوف» على جهازك
          </h2>
          <p className="mt-0.5 text-[13px] leading-[1.7] text-ink-2">
            افتح التطبيق مباشرة من الشاشة الرئيسية، ويعمل بدون إنترنت.
          </p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <Button size="sm" className="flex-1" onClick={() => void install()}>
          ثبّت التطبيق
        </Button>
        <Button variant="outline" size="sm" onClick={dismiss}>
          ليس الآن
        </Button>
      </div>
    </div>
  );
}
