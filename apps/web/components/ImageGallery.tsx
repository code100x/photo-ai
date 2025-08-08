"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { RefreshCw, Download, Clock, CheckCircle, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { BACKEND_URL } from "@/app/config";
import axios from "axios";
import Image from "next/image";

interface OutputImage {
  id: string;
  prompt: string;
  imageUrl: string;
  status: "Pending" | "Generated" | "Failed";
  createdAt: string;
  modelId: string;
  falAiRequestId?: string;
}

export function ImageGallery() {
  const { getToken } = useAuth();
  const [images, setImages] = useState<OutputImage[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchImages = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      
      // Get all image IDs first - we'll need to implement this endpoint or use existing one
      // For now, let's use a simple approach and get recent images
      const response = await axios.get(`${BACKEND_URL}/image/bulk?limit=50&offset=0`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data?.images) {
        setImages(response.data.images);
      }
    } catch (error) {
      console.error("Failed to fetch images:", error);
    } finally {
      setLoading(false);
    }
  };

  const updatePendingImages = async () => {
    try {
      const token = await getToken();
      const pendingImages = images.filter(img => img.status === "Pending" && img.falAiRequestId);
      
      console.log(`Updating ${pendingImages.length} pending images...`);
      
      for (const image of pendingImages) {
        if (image.falAiRequestId) {
          try {
            console.log(`Updating image with request ID: ${image.falAiRequestId}`);
            await axios.post(
              `${BACKEND_URL}/image/manual-update/${image.falAiRequestId}`,
              {},
              {
                headers: { Authorization: `Bearer ${token}` },
              }
            );
          } catch (error) {
            console.error(`Failed to update image ${image.id}:`, error);
          }
        }
      }
      
      // Refresh the images list after updating
      await fetchImages();
    } catch (error) {
      console.error("Failed to update pending images:", error);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Generated":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "Failed":
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Generated":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "Failed":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default:
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    }
  };

  const downloadImage = (imageUrl: string, prompt: string) => {
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = `${prompt.slice(0, 30)}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="aspect-square bg-muted rounded-lg mb-4"></div>
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Your Generated Images</h2>
          <p className="text-muted-foreground">
            View all your AI-generated images
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchImages} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={updatePendingImages} variant="outline" size="sm">
            <Clock className="w-4 h-4 mr-2" />
            Update Pending
          </Button>
        </div>
      </div>

      {images.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-64">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">No images yet</h3>
              <p className="text-muted-foreground">
                Generate some images to see them here!
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {images.map((image, index) => (
            <motion.div
              key={image.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card className="group hover:shadow-lg transition-shadow">
                <CardContent className="p-4 space-y-4">
                  {/* Image or Placeholder */}
                  <div className="aspect-square rounded-lg overflow-hidden bg-muted relative">
                    {image.imageUrl && image.status === "Generated" ? (
                      <Image
                        src={image.imageUrl}
                        alt={image.prompt}
                        fill
                        className="object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        {getStatusIcon(image.status)}
                      </div>
                    )}
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(image.status)}>
                      {getStatusIcon(image.status)}
                      <span className="ml-1">{image.status}</span>
                    </Badge>
                  </div>

                  {/* Prompt */}
                  <div>
                    <p className="text-sm font-medium line-clamp-2">
                      {image.prompt}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(image.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Actions */}
                  {image.imageUrl && image.status === "Generated" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadImage(image.imageUrl, image.prompt)}
                      className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}