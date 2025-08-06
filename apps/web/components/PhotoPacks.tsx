import { BACKEND_URL } from "@/app/config";
import { PhotoPack } from "./PhotoPacksClient";
import axios from "axios";
import { PhotoPacksClient } from "./PhotoPacksClient";

async function getPhotoPacks(category: string, search: string): Promise<PhotoPack[]> {
  const params = new URLSearchParams({
    category,
    search,
    limit: "50"
  });

  const response = await fetch(`${BACKEND_URL}/api/photopacks?${params}`);
  if (response.ok) {
    const data = await response.json();
    return data.photoPacks || [];
  }
  return [];
}

async function getCategories() {
  const response = await fetch(`${BACKEND_URL}/api/photopacks/categories`);
  if (response.ok) {
    const data = await response.json();
    return [{ name: "all", count: 0 }, ...data.categories];
  }
  return [{ name: "all", count: 0 }];
}

export async function PhotoPacks({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const params = await searchParams;
  const packs = await getPhotoPacks(params?.category as string || 'all', params?.search as string || '');
  const categories = await getCategories();

  return <PhotoPacksClient packs={packs} categories={categories} />;
}