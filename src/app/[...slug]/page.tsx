import { LegacyApplication } from "@/components/legacy-application";
export const dynamic = "force-dynamic";
export default async function LegacyRoute({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  return <LegacyApplication path={slug.join("/")} />;
}