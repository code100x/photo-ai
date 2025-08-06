"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { useToast } from "../hooks/use-toast";
import { 
  Video, 
  Play, 
  Download, 
  Loader2, 
  Sparkles,
  Clock,
  Zap,
  Settings
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { BACKEND_URL } from "@/app/config";

interface VideoGenerationResult {
  videoUrl?: string;
  status: 'idle' | 'generating' | 'completed' | 'error';
  progress?: number;
  error?: string;
}

export const VideoGenerator = () => {
  const { toast } = useToast();
  const { user, getToken } = useAuth();
  
  const [prompt, setPrompt] = useState("");
  const [duration, setDuration] = useState("5");
  const [style, setStyle] = useState("realistic");
  const [quality, setQuality] = useState("standard");
  const [result, setResult] = useState<VideoGenerationResult>({ status: 'idle' });
  
  const videoStyles = [
    { value: "realistic", label: "Realistic", description: "Photorealistic video generation" },
    { value: "animated", label: "Animated", description: "Cartoon/animated style" },
    { value: "cinematic", label: "Cinematic", description: "Movie-like quality" },
    { value: "abstract", label: "Abstract", description: "Artistic and abstract" },
  ];

  const qualityOptions = [
    { value: "standard", label: "Standard (720p)", credits: 2 },
    { value: "hd", label: "HD (1080p)", credits: 4 },
    { value: "4k", label: "4K (2160p)", credits: 8 },
  ];

  const generateVideo = async () => {
    if (!prompt.trim()) {
      toast({
        title: "Prompt required",
        description: "Please enter a prompt for video generation",
        variant: "destructive",
      });
      return;
    }

    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to generate videos",
        variant: "destructive",
      });
      return;
    }

    setResult({ status: 'generating', progress: 0 });

    try {
      const response = await fetch(`${BACKEND_URL}/api/video/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await getToken()}`,
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          duration: parseInt(duration),
          style,
          quality,
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate video');
      }

      const data = await response.json();

      // Poll for completion if we get a job ID
      if (data.jobId) {
        pollVideoGeneration(data.jobId);
      } else if (data.videoUrl) {
        setResult({
          status: 'completed',
          videoUrl: data.videoUrl,
          progress: 100
        });
        toast({
          title: "Video generated!",
          description: "Your AI video has been created successfully",
        });
      }

    } catch (error) {
      console.error('Video generation error:', error);
      setResult({
        status: 'error',
        error: error instanceof Error ? error.message : 'Failed to generate video'
      });
      toast({
        title: "Generation failed",
        description: error instanceof Error ? error.message : "There was an error generating your video",
        variant: "destructive",
      });
    }
  };

  const pollVideoGeneration = async (jobId: string) => {
    const maxAttempts = 60; // 5 minutes max
    let attempts = 0;

    const poll = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/video/status`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${await getToken()}`
          },
          body: JSON.stringify({ jobId })
        });

        if (!response.ok) {
          throw new Error('Failed to check video status');
        }

        const data = await response.json();

        if (data.status === 'completed' && data.videoUrl) {
          // Fetch presigned URL for the video
          const presignedUrlResponse = await fetch(`${BACKEND_URL}/api/files/download/${encodeURIComponent(data.videoUrl)}`, {
            headers: { 'Authorization': `Bearer ${await getToken()}` }
          });

          if (presignedUrlResponse.ok) {
            const presignedUrlData = await presignedUrlResponse.json();
            setResult({
              status: 'completed',
              videoUrl: presignedUrlData.downloadUrl,
              progress: 100
            });
            toast({
              title: "Video generated!",
              description: "Your AI video has been created successfully",
            });
          } else {
            throw new Error('Failed to get video download URL');
          }
          return;
        }

        if (data.status === 'failed') {
          throw new Error(data.error || 'Video generation failed');
        }

        // Update progress
        const progress = Math.min((attempts / maxAttempts) * 90, 90);
        setResult(prev => ({ ...prev, progress }));

        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 5000); // Poll every 5 seconds
        } else {
          throw new Error('Video generation timeout');
        }

      } catch (error) {
        setResult({
          status: 'error',
          error: error instanceof Error ? error.message : 'Polling failed'
        });
      }
    };

    poll();
  };

  const downloadVideo = () => {
    if (!result.videoUrl) return;
    
    const link = document.createElement('a');
    link.href = result.videoUrl;
    link.download = 'ai-generated-video.mp4';
    link.click();
    
    toast({
      title: "Download started",
      description: "Your video is being downloaded",
    });
  };

  const resetGenerator = () => {
    setResult({ status: 'idle' });
    setPrompt("");
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
            AI Video Generator
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Transform your ideas into stunning videos with artificial intelligence
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Generation Controls */}
          <Card className="border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Video className="w-5 h-5 text-purple-600" />
                Video Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="prompt" className="text-sm font-medium mb-2 block">
                  Video Prompt
                </Label>
                <Textarea
                  id="prompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe the video you want to create... (e.g., 'A serene sunset over a calm ocean with gentle waves')"
                  className="min-h-[100px] resize-none"
                  disabled={result.status === 'generating'}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Be descriptive for better results
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="duration" className="text-sm font-medium mb-2 block">
                    Duration (seconds)
                  </Label>
                  <Select value={duration} onValueChange={setDuration} disabled={result.status === 'generating'}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3 seconds</SelectItem>
                      <SelectItem value="5">5 seconds</SelectItem>
                      <SelectItem value="10">10 seconds</SelectItem>
                      <SelectItem value="15">15 seconds</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="quality" className="text-sm font-medium mb-2 block">
                    Quality
                  </Label>
                  <Select value={quality} onValueChange={setQuality} disabled={result.status === 'generating'}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {qualityOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center justify-between w-full">
                            <span>{option.label}</span>
                            <Badge variant="secondary" className="ml-2">
                              {option.credits} credits
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium mb-2 block">Style</Label>
                <div className="grid grid-cols-2 gap-2">
                  {videoStyles.map((styleOption) => (
                    <Button
                      key={styleOption.value}
                      variant={style === styleOption.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => setStyle(styleOption.value)}
                      disabled={result.status === 'generating'}
                      className="flex flex-col items-start p-3 h-auto"
                    >
                      <span className="font-medium">{styleOption.label}</span>
                      <span className="text-xs text-gray-500">
                        {styleOption.description}
                      </span>
                    </Button>
                  ))}
                </div>
              </div>

              {result.status === 'generating' && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">Generating video...</span>
                  </div>
                  <Progress value={result.progress || 0} className="w-full" />
                  <p className="text-xs text-gray-500">
                    This may take a few minutes depending on duration and quality
                  </p>
                </div>
              )}

              <Button
                onClick={generateVideo}
                disabled={!prompt.trim() || result.status === 'generating' || !user}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:opacity-90"
                size="lg"
              >
                {result.status === 'generating' ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Video
                  </>
                )}
              </Button>

              {!user && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    Please sign in to generate videos
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Result Display */}
          <Card className="border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Play className="w-5 h-5 text-purple-600" />
                Generated Video
              </CardTitle>
            </CardHeader>
            <CardContent>
              {result.status === 'idle' && (
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
                  <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Video className="w-8 h-8 text-purple-600" />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400">
                    Your generated video will appear here
                  </p>
                </div>
              )}

              {result.status === 'generating' && (
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
                  <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 mb-2">
                    Creating your video...
                  </p>
                  <Progress value={result.progress || 0} className="w-full max-w-xs mx-auto" />
                </div>
              )}

              {result.status === 'completed' && result.videoUrl && (
                <div className="space-y-4">
                  <video
                    src={result.videoUrl}
                    controls
                    className="w-full rounded-lg shadow-lg"
                    poster="/placeholder.svg"
                  >
                    Your browser does not support the video tag.
                  </video>
                  <div className="flex gap-2">
                    <Button
                      onClick={downloadVideo}
                      variant="outline"
                      className="flex-1"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                    <Button
                      onClick={resetGenerator}
                      variant="outline"
                      className="flex-1"
                    >
                      Generate New
                    </Button>
                  </div>
                </div>
              )}

              {result.status === 'error' && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <p className="text-sm text-red-800 dark:text-red-200">
                    {result.error}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Feature Info */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="text-center p-6">
            <Zap className="w-8 h-8 text-purple-600 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Fast Generation</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Videos generated in minutes with cutting-edge AI
            </p>
          </Card>
          
          <Card className="text-center p-6">
            <Settings className="w-8 h-8 text-purple-600 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Customizable</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Multiple styles, qualities, and duration options
            </p>
          </Card>
          
          <Card className="text-center p-6">
            <Clock className="w-8 h-8 text-purple-600 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Various Lengths</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              From quick 3-second clips to longer 15-second videos
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};