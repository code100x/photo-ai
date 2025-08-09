"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { useToast } from "../hooks/use-toast";
import { useAuth } from "../hooks/useAuth";
import { BACKEND_URL } from "@/app/config";
import { Loader2, Plus, Video } from "lucide-react";

export const AddVideosButton = () => {
  const [isAdding, setIsAdding] = useState(false);
  const { toast } = useToast();
  const { user, getToken } = useAuth();

  const addVideos = async () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to add videos",
        variant: "destructive",
      });
      return;
    }

    setIsAdding(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/text-to-video/add-manual`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${await getToken()}`,
          'Content-Type': 'application/json'
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add videos');
      }

      const data = await response.json();
      
      toast({
        title: "Videos added successfully!",
        description: `Added ${data.count} videos to your history`,
      });

      // Refresh the page after 2 seconds to show the new videos
      setTimeout(() => {
        window.location.reload();
      }, 2000);

    } catch (error) {
      console.error('Add videos error:', error);
      toast({
        title: "Failed to add videos",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsAdding(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <Button
      onClick={addVideos}
      disabled={isAdding}
      className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white"
    >
      {isAdding ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Adding Videos...
        </>
      ) : (
        <>
          <Plus className="w-4 h-4 mr-2" />
          Add My Missing Videos
        </>
      )}
    </Button>
  );
};
