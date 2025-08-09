import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { HeadshotsHub } from "@/components/headshots/HeadshotsHub";

export const dynamic = "force-dynamic";

export default async function HeadshotsPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-black">
      <HeadshotsHub />
    </div>
  );
}
