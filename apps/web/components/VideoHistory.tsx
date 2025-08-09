"use client";

import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { useToast } from "../hooks/use-toast";
import { 
  Video, 
  Play, 
  Download, 
  Loader2, 
  Calendar,
  Clock,
  Settings,
  Trash2
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { BACKEND_URL } from "@/app/config";
import { AddVideosButton } from "./AddVideosButton";

interface VideoJob {
  id: string;
  prompt: string;
  negative_prompt?: string;
  num_frames: number;
  frames_per_second: number;
  resolution: string;
  aspect_ratio: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  videoUrl?: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export const VideoHistory = () => {
  const { toast } = useToast();
  const { user, getToken } = useAuth();
  
  const [videos, setVideos] = useState<VideoJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingIds, setDownloadingIds] = useState<Set<string>>(new Set());

  const fetchVideoHistory = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      
      // Fetch both text-to-video and image-to-video history
      const [textToVideoResponse, imageToVideoResponse] = await Promise.all([
        fetch(`${BACKEND_URL}/api/text-to-video/history?limit=25`, {
          headers: {
            'Authorization': `Bearer ${await getToken()}`,
          },
        }),
        fetch(`${BACKEND_URL}/api/video/history?limit=25`, {
          headers: {
            'Authorization': `Bearer ${await getToken()}`,
          },
        })
      ]);

      const textToVideoData = textToVideoResponse.ok ? await textToVideoResponse.json() : { videos: [] };
      const imageToVideoData = imageToVideoResponse.ok ? await imageToVideoResponse.json() : { videos: [] };

      // Combine and sort all videos by creation date
      const allVideos = [
        ...(textToVideoData.videos || []).map((v: any) => ({ ...v, type: 'text-to-video' })),
        ...(imageToVideoData.videos || []).map((v: any) => ({ ...v, type: 'image-to-video', prompt: v.prompt || 'Image to Video Generation' }))
      ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      setVideos(allVideos);
      
    } catch (error) {
      console.error('Failed to fetch video history:', error);
      toast({
        title: "Failed to load videos",
        description: "There was an error loading your video history",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideoHistory();
  }, [user]);

  const downloadVideo = async (jobId: string, prompt: string) => {
    setDownloadingIds(prev => new Set(prev).add(jobId));
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/text-to-video/download/${jobId}`, {
        headers: {
          'Authorization': `Bearer ${await getToken()}`,
        },
      });
      
      if (!response.ok) {
        // Try to get the error message from the response
        let errorMessage = 'Failed to download video';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          // If we can't parse JSON, use the status text
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `${prompt.substring(0, 30).replace(/[^a-zA-Z0-9]/g, '_')}-video.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Download started",
        description: "Your video is being downloaded",
      });
    } catch (error) {
      console.error('Download error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      toast({
        title: "Download failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setDownloadingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(jobId);
        return newSet;
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'processing':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'failed':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDurationText = (frames: number, fps: number) => {
    const seconds = frames / fps;
    return `${seconds.toFixed(1)}s`;
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Please sign in to view your video history
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
            Video History
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            View and download all your AI-generated videos
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
            <span className="ml-2 text-gray-600 dark:text-gray-400">Loading your videos...</span>
          </div>
        ) : videos.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Video className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No videos yet</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Start creating amazing videos with our text-to-video generator
              </p>
              <Button asChild>
                <a href="/text-to-video">Create Your First Video</a>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => (
              <Card key={video.id} className="border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <Badge className={`px-2 py-1 text-xs font-medium ${getStatusColor(video.status)}`}>
                      {video.status.charAt(0).toUpperCase() + video.status.slice(1)}
                    </Badge>
                    <div className="flex items-center text-xs text-gray-500">
                      <Calendar className="w-3 h-3 mr-1" />
                      {formatDate(video.createdAt)}
                    </div>
                  </div>
                  <CardTitle className="text-sm line-clamp-2 text-gray-800 dark:text-gray-200">
                    {video.prompt}
                  </CardTitle>
                </CardHeader>

                <CardContent className="pt-0">
                  {video.status === 'completed' && video.videoUrl ? (
                    <div className="space-y-3">
                      <video
                        src={video.videoUrl}
                        controls
                        className="w-full rounded-lg aspect-video object-cover"
                        poster="/placeholder.svg"
                        preload="metadata"
                        onError={(e) => {
                          console.error('Video playback error:', video.videoUrl);
                          e.currentTarget.style.display = 'none';
                          const errorDiv = e.currentTarget.nextElementSibling as HTMLElement;
                          if (errorDiv && errorDiv.classList.contains('video-error')) {
                            errorDiv.style.display = 'block';
                          }
                        }}
                      >
                        Your browser does not support the video tag.
                      </video>
                      
                      <div className="video-error hidden bg-muted rounded-lg aspect-video flex items-center justify-center text-muted-foreground">
                        <div className="text-center">
                          <Video className="w-8 h-8 mx-auto mb-2" />
                          <p className="text-sm">Video unavailable or expired</p>
                          <p className="text-xs">Try downloading instead</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center">
                          <Settings className="w-3 h-3 mr-1" />
                          {video.resolution} • {video.aspect_ratio}
                        </div>
                        <div className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {getDurationText(video.num_frames, video.frames_per_second)}
                        </div>
                      </div>

                      <Button
                        onClick={() => downloadVideo(video.id, video.prompt)}
                        disabled={downloadingIds.has(video.id)}
                        className="w-full"
                        size="sm"
                      >
                        {downloadingIds.has(video.id) ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Downloading...
                          </>
                        ) : (
                          <>
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </>
                        )}
                      </Button>
                    </div>
                  ) : video.status === 'processing' || video.status === 'pending' ? (
                    <div className="flex items-center justify-center py-8 text-gray-500">
                      <Loader2 className="w-6 h-6 animate-spin mr-2" />
                      <span>Processing...</span>
                    </div>
                  ) : video.status === 'failed' ? (
                    <div className="text-center py-8">
                      <div className="text-red-500 text-sm">
                        {video.error || 'Video generation failed'}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center py-8 text-gray-500">
                      <Video className="w-6 h-6 mr-2" />
                      <span>Video not ready</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="text-center mt-8 space-y-4">
          <div className="flex justify-center gap-4">
            <Button variant="outline" onClick={fetchVideoHistory} disabled={loading}>
              <Loader2 className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : 'hidden'}`} />
              Refresh
            </Button>
            <AddVideosButton />
          </div>
          <p className="text-sm text-gray-500">
            Missing videos? Click "Add My Missing Videos" to restore your completed video generations.
          </p>
        </div>
      </div>
    </div>
  );
};