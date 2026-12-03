import { connection } from "next/server";
import { PlatformActivity } from "@/components/platform/PlatformPages";
import { getPlatformActivity } from "@/services/platform/platform-read.service";

export default async function PlatformActivityPage() {
  await connection();
  const activity = await getPlatformActivity();
  return <PlatformActivity rows={activity} />;
}
