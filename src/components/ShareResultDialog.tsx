"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Download, Share2, X } from "lucide-react";
import { useDialog } from "@/hooks/use-dialog";
import { Button } from "@/components/ui/Button";
import { renderScorecard } from "@/lib/scorecard";
import { buildPromoCaptions, type PromoPlatform } from "@/lib/share";
import type { QuizResult } from "@/types/quiz";

interface ShareResultDialogProps {
  result: QuizResult;
  challengeUrl: string | null;
  siteUrl: string;
  onClose: () => void;
}

/** The share sheet: generated image, challenge link and platform captions. */
export function ShareResultDialog({
  result,
  challengeUrl,
  siteUrl,
  onClose,
}: ShareResultDialogProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  useDialog(true, onClose, closeRef);

  const [image, setImage] = useState<{ blob: Blob; url: string } | null>(null);
  const [platform, setPlatform] = useState<PromoPlatform>("whatsapp");
  const [copied, setCopied] = useState<string | null>(null);

  const captions = useMemo(
    () => buildPromoCaptions({ result, siteUrl, challengeUrl }),
    [result, siteUrl, challengeUrl],
  );
  const activeCaption =
    captions.find((caption) => caption.id === platform) ?? captions[0];

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    void renderScorecard(result, {
      challengeUrl: challengeUrl ?? undefined,
    }).then((blob) => {
      if (cancelled || !blob) return;
      objectUrl = URL.createObjectURL(blob);
      setImage({ blob, url: objectUrl });
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [result, challengeUrl]);

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(
        () => setCopied((current) => (current === key ? null : current)),
        1800,
      );
    } catch {
      // Clipboard permission can be denied; the text stays selectable.
    }
  };

  const shareImage = async () => {
    if (!image) return;
    const file = new File([image.blob], "zeos-philo-score.png", {
      type: "image/png",
    });
    try {
      if (
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: "رحلة الفيلسوف",
          text: activeCaption.text,
          files: [file],
        });
        return;
      }
    } catch {
      // Cancelled share; keep the dialog open.
      return;
    }
    const link = document.createElement("a");
    link.href = image.url;
    link.download = `zeos-philo-${result.moduleId}-${result.correct}-${result.total}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const canFileShare =
    image &&
    typeof navigator !== "undefined" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({
      files: [
        new File([image.blob], "zeos-philo-score.png", {
          type: "image/png",
        }),
      ],
    });

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4"
      onClick={onClose}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="enter sheet lift max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto p-5 sm:p-6"
      >
        <header className="flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="text-xl text-ink">
              شارك نتيجتك
            </h2>
            <p className="mt-1 text-[13px] leading-[1.7] text-ink-3">
              بطاقة باسمك ونتيجتك مع رمز QR يقود صديقك إلى نفس التحدي.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink-3 transition-colors hover:bg-well hover:text-ink"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </header>

        <div className="mt-4 grid gap-4 sm:grid-cols-[180px_1fr]">
          <div className="mx-auto w-full max-w-[220px]">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element -- blob preview
              <img
                src={image.url}
                alt="بطاقة النتيجة الجاهزة للمشاركة"
                className="aspect-square w-full rounded-xl border border-rule bg-sheet"
              />
            ) : (
              <div
                aria-hidden="true"
                className="grid aspect-square w-full place-items-center rounded-xl border border-rule bg-well text-[13px] text-ink-3"
              >
                جارٍ توليد البطاقة…
              </div>
            )}
            <div className="mt-3 grid gap-1.5">
              <Button
                size="sm"
                onClick={() => void shareImage()}
                disabled={!image}
                className="w-full"
              >
                {canFileShare ? (
                  <Share2 aria-hidden="true" className="h-3.5 w-3.5" />
                ) : (
                  <Download aria-hidden="true" className="h-3.5 w-3.5" />
                )}
                {canFileShare ? "مشاركة الصورة" : "تحميل الصورة"}
              </Button>
              {challengeUrl && (
                <button
                  type="button"
                  onClick={() =>
                    void copyText(challengeUrl, "challenge-link")
                  }
                  className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-rule-strong bg-sheet px-3 text-[13px] text-ink transition-colors hover:border-ink-3 hover:bg-well"
                >
                  {copied === "challenge-link" ? (
                    <Check aria-hidden="true" className="h-3.5 w-3.5" />
                  ) : (
                    <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                  )}
                  {copied === "challenge-link"
                    ? "تم نسخ رابط التحدي"
                    : "نسخ رابط التحدي"}
                </button>
              )}
            </div>
          </div>

          <div className="min-w-0">
            <h3 className="text-sm text-ink">نص جاهز للنشر</h3>
            <p className="mt-1 text-[13px] leading-[1.7] text-ink-3">
              اختر المنصة وانسخ النص مع رابط التحدي.
            </p>
            <div
              role="group"
              aria-label="المنصة"
              className="mt-3 flex flex-wrap gap-1.5"
            >
              {captions.map((caption) => {
                const active = caption.id === platform;
                return (
                  <button
                    key={caption.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPlatform(caption.id)}
                    className={
                      active
                        ? "rounded-lg border border-ink bg-action px-3 py-1.5 text-[13px] text-on-action"
                        : "rounded-lg border border-rule-strong bg-sheet px-3 py-1.5 text-[13px] text-ink-2 transition-colors hover:border-ink-3 hover:bg-well hover:text-ink"
                    }
                  >
                    {caption.label}
                  </button>
                );
              })}
            </div>
            <p
              dir="auto"
              className="mt-3 max-h-44 overflow-y-auto whitespace-pre-wrap rounded-lg border border-rule bg-well p-3 text-[13px] leading-[1.8] text-ink-2"
            >
              {activeCaption.text}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full"
              onClick={() =>
                void copyText(activeCaption.text, `caption-${activeCaption.id}`)
              }
            >
              {copied === `caption-${activeCaption.id}` ? (
                <Check aria-hidden="true" className="h-3.5 w-3.5" />
              ) : (
                <Copy aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              {copied === `caption-${activeCaption.id}`
                ? "تم نسخ النص"
                : `انسخ نص ${activeCaption.label}`}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
