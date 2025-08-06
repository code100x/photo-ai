import { PhotoPacks } from "../../components/PhotoPacks";

export default function PacksPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  return (
    <div className="min-h-screen bg-background">
      <PhotoPacks searchParams={searchParams} />
    </div>
  );
}