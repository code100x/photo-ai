import { GenerateImage } from "@/components/GenerateImage";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Train } from "@/components/Train";
import { Packs } from "@/components/Packs";
import { Camera } from "@/components/Camera";
import { PhotoEditor } from "@/components/PhotoEditor";
import { VideoGenerator } from "@/components/VideoGenerator";
import { FileManager } from "@/components/FileManager";
import { AnalyticsDashboard } from "@/components/AnalyticsDashboard";
import { BillingPortal } from "@/components/BillingPortal";
import { AdminPhotoPackManagement } from "@/components/AdminPhotoPackManagement";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-24 min-h-screen">
      <div className="space-y-8">
        <Tabs defaultValue="camera">
          <TabsList className="inline-flex h-10 items-center justify-start rounded-lg p-1 dark:bg-muted/50 bg-pink-50 flex-wrap gap-1">
            <TabsTrigger
              value="camera"
              className="data-[state=active]:bg-pink-500/70 backdrop-blur-sm data-[state=active]:text-pink-50 cursor-pointer px-3 py-1.5"
            >
              Camera
            </TabsTrigger>
            <TabsTrigger
              value="generate"
              className="data-[state=active]:bg-pink-500/70 backdrop-blur-sm data-[state=active]:text-pink-50 cursor-pointer px-3 py-1.5"
            >
              Generate
            </TabsTrigger>
            <TabsTrigger
              value="editor"
              className="data-[state=active]:bg-pink-500/70 backdrop-blur-sm data-[state=active]:text-pink-50 cursor-pointer px-3 py-1.5"
            >
              Editor
            </TabsTrigger>
            <TabsTrigger
              value="video"
              className="data-[state=active]:bg-pink-500/70 backdrop-blur-sm data-[state=active]:text-pink-50 cursor-pointer px-3 py-1.5"
            >
              Video
            </TabsTrigger>
            <TabsTrigger
              value="files"
              className="data-[state=active]:bg-pink-500/70 backdrop-blur-sm data-[state=active]:text-pink-50 cursor-pointer px-3 py-1.5"
            >
              Files
            </TabsTrigger>
            <TabsTrigger
              value="packs"
              className="data-[state=active]:bg-pink-500/70 backdrop-blur-sm data-[state=active]:text-pink-50 cursor-pointer px-3 py-1.5"
            >
              Packs
            </TabsTrigger>
            <TabsTrigger
              value="train"
              className="data-[state=active]:bg-pink-500/70 backdrop-blur-sm data-[state=active]:text-pink-50 cursor-pointer px-3 py-1.5"
            >
              Train
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className="data-[state=active]:bg-pink-500/70 backdrop-blur-sm data-[state=active]:text-pink-50 cursor-pointer px-3 py-1.5"
            >
              Analytics
            </TabsTrigger>
            <TabsTrigger
              value="billing"
              className="data-[state=active]:bg-pink-500/70 backdrop-blur-sm data-[state=active]:text-pink-50 cursor-pointer px-3 py-1.5"
            >
              Billing
            </TabsTrigger>
            <TabsTrigger
              value="admin"
              className="data-[state=active]:bg-pink-500/70 backdrop-blur-sm data-[state=active]:text-pink-50 cursor-pointer px-3 py-1.5"
            >
              Admin
            </TabsTrigger>
          </TabsList>

          <div className="mt-8 bg-card rounded-lg">
            <TabsContent
              value="camera"
              className="mt-0 focus-visible:outline-none"
            >
              <Camera />
            </TabsContent>
            <TabsContent
              value="generate"
              className="mt-0 focus-visible:outline-none"
            >
              <GenerateImage />
            </TabsContent>
            <TabsContent
              value="editor"
              className="mt-0 focus-visible:outline-none"
            >
              <PhotoEditor />
            </TabsContent>
            <TabsContent
              value="video"
              className="mt-0 focus-visible:outline-none"
            >
              <VideoGenerator />
            </TabsContent>
            <TabsContent
              value="files"
              className="mt-0 focus-visible:outline-none"
            >
              <FileManager />
            </TabsContent>
            <TabsContent
              value="packs"
              className="mt-0 focus-visible:outline-none"
            >
              <Packs />
            </TabsContent>
            <TabsContent
              value="train"
              className="mt-0 focus-visible:outline-none"
            >
              <Train />
            </TabsContent>
            <TabsContent
              value="analytics"
              className="mt-0 focus-visible:outline-none"
            >
              <AnalyticsDashboard />
            </TabsContent>
            <TabsContent
              value="billing"
              className="mt-0 focus-visible:outline-none"
            >
              <BillingPortal />
            </TabsContent>
            <TabsContent
              value="admin"
              className="mt-0 focus-visible:outline-none"
            >
              <AdminPhotoPackManagement />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
