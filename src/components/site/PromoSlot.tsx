import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { promoFor, type PromoPlacement } from "@/lib/promos";

/** One quiet, contextual link to a live product; nothing when unconfigured. */
export function PromoSlot({ placement }: { placement: PromoPlacement }) {
  const promo = promoFor(placement);
  if (!promo) return null;

  const external = /^https?:/i.test(promo.url);
  const className = buttonStyles({
    variant: "outline",
    size: "sm",
    className: "mt-3",
  });

  return (
    <aside className="border-t border-rule px-5 py-4">
      <p className="text-[13px] text-ink-3">{promo.label}</p>
      <p className="mt-1 text-sm text-ink">{promo.title}</p>
      <p className="mt-0.5 text-[13px] leading-[1.7] text-ink-2">
        {promo.body}
      </p>
      {external ? (
        <a
          href={promo.url}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {promo.cta}
        </a>
      ) : (
        <Link href={promo.url} className={className}>
          {promo.cta}
        </Link>
      )}
    </aside>
  );
}
