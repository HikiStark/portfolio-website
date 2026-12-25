import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { experience } from "@/content/cv";
import { EntryPage } from "@/components/work/entry-page";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return experience.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = experience.find((e) => e.slug === slug);
  return entry ? { title: entry.name, description: entry.tagline } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const entry = experience.find((e) => e.slug === slug);
  if (!entry) notFound();
  return <EntryPage entry={entry} />;
}
