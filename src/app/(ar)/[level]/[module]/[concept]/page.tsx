import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConceptPage } from "@/components/site/ConceptPage";
import {
  CONCEPT_PAGES,
  findConcept,
  questionsForConcept,
} from "@/lib/curriculum";
import { buildConceptMetadata } from "@/lib/seo";

type PageParams = { level: string; module: string; concept: string };

/** Every concept page is known at build time. */
export function generateStaticParams(): PageParams[] {
  return CONCEPT_PAGES.map(({ levelSlug, moduleId, conceptId }) => ({
    level: levelSlug,
    module: moduleId,
    concept: conceptId,
  }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { level, module: moduleId, concept: conceptId } = await params;
  const found = findConcept(level, moduleId, conceptId);
  if (!found) return {};

  return buildConceptMetadata(
    found.level,
    found.module,
    found.concept,
    questionsForConcept(found.module, found.concept, 999).length,
  );
}

export default async function ConceptRoute({
  params,
}: {
  params: Promise<PageParams>;
}) {
  const { level, module: moduleId, concept: conceptId } = await params;
  const found = findConcept(level, moduleId, conceptId);
  if (!found) notFound();

  return (
    <ConceptPage
      level={found.level}
      module={found.module}
      concept={found.concept}
    />
  );
}
