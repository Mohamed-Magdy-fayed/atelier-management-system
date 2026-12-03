import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { marketingEnabled } from "@/features/marketing/page-factory";
import { getRow, visibleRows } from "@/features/marketing/pseo";
import { PseoPage } from "@/features/marketing/pseo/pseo-page";
import { rowMetadata } from "@/features/marketing/pseo/seo";

export function generateStaticParams() {
  const params = visibleRows("software").map((r) => ({ slug: r.slug }));
  // Cache Components needs at least one param; the page 404s for the placeholder.
  return params.length > 0 ? params : [{ slug: "__none" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const row = getRow("software", slug);
  if (!row || !marketingEnabled()) return {};
  return rowMetadata(row);
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const row = getRow("software", slug);
  if (!row || !marketingEnabled()) notFound();
  return <PseoPage row={row} />;
}
