import { connection } from "next/server";
import { PlatformUsers } from "@/components/platform/PlatformPages";
import { getPlatformUsers } from "@/services/platform/platform-read.service";

export default async function PlatformUsersPage() {
  await connection();
  const users = await getPlatformUsers();
  return <PlatformUsers rows={users.map((user) => ({ ...user, action: "View" }))} />;
}
