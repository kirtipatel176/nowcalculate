import { notFound } from "next/navigation";
import { ToolDetail, toolMetadata } from "@/components/calculators/tool-detail";
import { CALCULATORS } from "@/data/calculators";
import { getPublishedCalculators } from "@/lib/validation/registry";
export const dynamicParams = false;
const tools = getPublishedCalculators(CALCULATORS).filter(
  (c) => c.category !== "unit-conversion" && !c.canonicalPath
);
export function generateStaticParams() {
  return tools.map(({ category, slug }) => ({ category, slug }));
}
type Props = { params: Promise<{ category: string; slug: string }> };
async function resolve({ params }: Props) {
  const { category, slug } = await params;
  return tools.find((c) => c.category === category && c.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  return toolMetadata(await resolve(props));
}
export default async function Page(props: Props) {
  return <ToolDetail calc={await resolve(props)} />;
}
