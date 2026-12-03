import { connection } from "next/server";
import { PlatformAnalyses } from "@/components/platform/PlatformPages";
import { getPlatformAnalyses } from "@/services/platform/platform-read.service";

export default async function PlatformAnalysesPage() {
  await connection();
  const analyses = await getPlatformAnalyses();
  return <PlatformAnalyses rows={analyses.map((analysis) => ({ ...analysis, action: "View" }))} />;
}
