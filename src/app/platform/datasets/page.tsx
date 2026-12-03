import { connection } from "next/server";
import { PlatformDatasets } from "@/components/platform/PlatformPages";
import { getPlatformDatasets } from "@/services/platform/platform-read.service";

export default async function PlatformDatasetsPage() {
  await connection();
  const datasets = await getPlatformDatasets();
  return <PlatformDatasets rows={datasets.map((dataset) => ({ ...dataset, action: "View" }))} />;
}
