"use client";

import { useState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Download, Video, Play } from "lucide-react";

export default function VideosPage() {
  const [videos] = useState([
    {
      id: "9caa63ed-9582-4854-a164-8f8f7f8b5ed1",
      prompt: "Energetic Concrete Dreams (Remix) - Energetic yet smooth—danceable Afropop with bouncy percussion and melodic hooks",
      videoUrl: "https://v3.fal.media/files/zebra/LcHQK0kI0E7708T8q7BJI_output.mp4",
      resolution: "480p",
      aspect_ratio: "1:1",
      num_frames: 81,
      frames_per_second: 16,
      status: "completed",
      createdAt: new Date().toISOString()
    },
    {
      id: "f79584da-c592-4e83-b690-a4e8c64aeab2", 
      prompt: "Fashion model with piercing green eyes - Image to Video",
      imageUrl: "https://v3.fal.media/files/lion/GHY5KRMGds03_wJdZsMRv_Flux_Dev_A_stunning_25yearold_fashion_model_with_piercing_gree_0.jpg",
        videoUrl: "https://storage.googleapis.com/isolate-dev-hot-rooster_toolkit_public_bucket/github_110602490/a8736beec69946fab518dba050a5ef99_b5124369-55be-4b75-801e-fd05605d8159.mp4",
      resolution: "720p", 
      aspect_ratio: "16:9",
      num_frames: 25,
      frames_per_second: 25,
      status: "completed", 
      createdAt: new Date().toISOString()
    }
  ]);

  const downloadVideo = async (videoUrl: string, prompt: string) => {
    try {
      console.log('Downloading video from:', videoUrl);
      const response = await fetch(videoUrl);
      if (!response.ok) throw new Error('Failed to fetch video');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `${prompt.substring(0, 30).replace(/[^a-zA-Z0-9]/g, '_')}-video.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
      alert('Download failed. The video URL might have expired.');
    }
  };

  const getDurationText = (frames: number, fps: number) => {
    const seconds = frames / fps;
    return `${seconds.toFixed(1)}s`;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
            Your Generated Videos
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            View and download your AI-generated videos
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {videos.map((video) => (
            <Card key={video.id} className="border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between mb-2">
                  <Badge className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                    Completed
                  </Badge>
                </div>
                <CardTitle className="text-sm line-clamp-2 text-gray-800 dark:text-gray-200">
                  {video.prompt}
                </CardTitle>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="space-y-3">
                  {/* Video Player */}
                  <video
                    src={video.videoUrl}
                    controls
                    className="w-full rounded-lg aspect-video object-cover"
                    poster={video.imageUrl || "/placeholder.svg"}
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
                  
                  {/* Error fallback */}
                  <div className="video-error hidden bg-muted rounded-lg aspect-video flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <Video className="w-8 h-8 mx-auto mb-2" />
                      <p className="text-sm">Video unavailable or expired</p>
                      <p className="text-xs">Try downloading instead</p>
                    </div>
                  </div>
                  
                  {/* Video Info */}
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center">
                      <span>{video.resolution} • {video.aspect_ratio}</span>
                    </div>
                    <div className="flex items-center">
                      <span>{getDurationText(video.num_frames, video.frames_per_second)}</span>
                    </div>
                  </div>

                  {/* Download Button */}
                  <Button
                    onClick={() => downloadVideo(video.videoUrl, video.prompt)}
                    className="w-full"
                    size="sm"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download Video
                  </Button>

                  {/* Direct Link */}
                  <div className="text-xs text-gray-500 break-all">
                    Direct URL: <a href={video.videoUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{video.videoUrl}</a>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-8">
          <p className="text-sm text-gray-500">
            Can't see your videos? Check the <a href="/gallery" className="text-blue-600 hover:underline">Gallery page</a> or try the <a href="/text-to-video" className="text-blue-600 hover:underline">Text to Video generator</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
