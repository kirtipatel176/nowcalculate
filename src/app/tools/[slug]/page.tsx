import { notFound } from "next/navigation";
import { ToolDetail, toolMetadata } from "@/components/calculators/tool-detail";
import { CALCULATORS } from "@/data/calculators";
import { getPublishedCalculators } from "@/lib/validation/registry";
export const dynamicParams = false;
const tools = getPublishedCalculators(CALCULATORS).filter(
  (c) => c.canonicalPath === `/tools/${c.slug}`
);
export function generateStaticParams() {
  return tools.map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
async function resolve({ params }: Props) {
  const { slug } = await params;
  return tools.find((c) => c.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  return toolMetadata(await resolve(props));
}
export default async function Page(props: Props) {
  return <ToolDetail calc={await resolve(props)} />;
}
