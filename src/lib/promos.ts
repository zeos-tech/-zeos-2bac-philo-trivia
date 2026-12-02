import promosData from "@/data/promos.json";

export type PromoPlacement = "result" | "mistakes";

export interface Promo {
  id: string;
  placement: PromoPlacement;
  label: string;
  title: string;
  body: string;
  cta: string;
  url: string;
}

/**
 * Optional cross-promotion to a live Zeos-Tech product. Entries without a URL
 * are dropped, so the slot renders nothing until a real destination exists.
 */
const PROMOS = (promosData as unknown as Promo[]).filter(
  (promo) => typeof promo.url === "string" && promo.url.trim().length > 0,
);

export function promoFor(placement: PromoPlacement): Promo | undefined {
  return PROMOS.find((promo) => promo.placement === placement);
}
