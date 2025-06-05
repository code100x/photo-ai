import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { DashboardClient } from "@/components/DashboardClient";
import { getPacks } from '../../components/Packs';
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { userId } = await auth();
  const packs = await getPacks();

  if (!userId) {
    redirect("/");
  }

  return (
    <DashboardClient packs={packs}/>
  );
}
