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
  Settings,
  Upload,
  X
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { BACKEND_URL } from "@/app/config";

interface VideoGenerationResult {
  videoUrl?: string;
  jobId?: string;
  status: 'idle' | 'generating' | 'completed' | 'error';
  progress?: number;
  error?: string;
}

export const VideoGenerator = () => {
  const { toast } = useToast();
  const { user, getToken } = useAuth();
  
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [motionBucketId, setMotionBucketId] = useState(127);
  const [condAug, setCondAug] = useState(0.02);
  const [fps, setFps] = useState(25);
  const [seed, setSeed] = useState<number | undefined>(undefined);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<VideoGenerationResult>({ status: 'idle' });
  
  const motionLevels = [
    { value: 50, label: "Minimal", description: "Subtle movement" },
    { value: 127, label: "Normal", description: "Balanced motion" },
    { value: 180, label: "High", description: "More dynamic movement" },
    { value: 255, label: "Maximum", description: "Very dynamic motion" },
  ];

  const fpsOptions = [
    { value: 12, label: "12 FPS", description: "Cinematic look" },
    { value: 24, label: "24 FPS", description: "Standard film" },
    { value: 25, label: "25 FPS", description: "PAL standard" },
    { value: 30, label: "30 FPS", description: "Smooth motion" },
  ];

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid file type",
          description: "Please upload an image file (JPG, PNG, WebP, etc.)",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload an image smaller than 10MB",
          variant: "destructive",
        });
        return;
      }

      setUploadedImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setImagePreview(e.target.result as string);
        }
      };
      reader.readAsDataURL(file);

      toast({
        title: "Image uploaded",
        description: "Ready to generate video from your image",
      });
    }
  };

  const removeImage = () => {
    setUploadedImage(null);
    setImagePreview("");
  };

  const generateVideo = async () => {
    if (!uploadedImage) {
      toast({
        title: "Image required",
        description: "Please upload an image for video generation",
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
    setIsUploading(true);

    try {
      // First, upload the image to get a URL
      const formData = new FormData();
      formData.append('image', uploadedImage);
      
      const uploadResponse = await fetch(`${BACKEND_URL}/api/upload/image`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${await getToken()}`,
        },
        body: formData
      });

      if (!uploadResponse.ok) {
        const uploadError = await uploadResponse.json();
        throw new Error(uploadError.error || 'Failed to upload image');
      }

      const uploadData = await uploadResponse.json();
      const imageUrl = uploadData.url;

      setIsUploading(false);

      // Now generate the video with the uploaded image URL
      const response = await fetch(`${BACKEND_URL}/api/video/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await getToken()}`,
        },
        body: JSON.stringify({
          image_url: imageUrl,
          motion_bucket_id: motionBucketId,
          cond_aug: condAug,
          fps: fps,
          ...(seed !== undefined && { seed })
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
      setIsUploading(false);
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
              jobId: jobId,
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

  const downloadVideo = async () => {
    if (!result.jobId) {
      toast({
        title: "Download not available",
        description: "Video download is not ready yet",
        variant: "destructive",
      });
      return;
    }
    
    try {
      // Use the backend proxy endpoint for download
      const response = await fetch(`${BACKEND_URL}/api/video/download/${result.jobId}`, {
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
      link.download = 'ai-generated-video.mp4';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up the blob URL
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
    }
  };

  const resetGenerator = () => {
    setResult({ status: 'idle' });
    setUploadedImage(null);
    setImagePreview("");
    setSeed(undefined);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
            Image to Video AI
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Transform your images into dynamic videos with Stable Video Diffusion
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Looking for text-to-video? Check out our <a href="/text-to-video" className="text-purple-600 hover:underline">Text to Video generator</a>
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
                <Label className="text-sm font-medium mb-2 block">
                  Upload Image
                </Label>
                
                {!imagePreview ? (
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-purple-400 transition-colors duration-200 cursor-pointer">
                    <label htmlFor="image-upload" className="cursor-pointer">
                      <input
                        id="image-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        disabled={result.status === 'generating'}
                      />
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center">
                          <Upload className="w-6 h-6 text-purple-600" />
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            Click to upload image
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            JPG, PNG, WebP up to 10MB
                          </p>
                        </div>
                      </div>
                    </label>
                  </div>
                ) : (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Uploaded image"
                      className="w-full max-h-48 object-cover rounded-lg border border-gray-300 dark:border-gray-600"
                    />
                    <button
                      onClick={removeImage}
                      className="absolute top-2 right-2 w-8 h-8 bg-red-600 text-white rounded-full flex items-center justify-center hover:bg-red-700 transition-colors duration-200"
                      disabled={result.status === 'generating'}
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="absolute bottom-2 left-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                      {uploadedImage?.name}
                    </div>
                  </div>
                )}
                
                <p className="text-xs text-gray-500 mt-1">
                  Upload an image to animate. Best results with clear, well-lit photos.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fps" className="text-sm font-medium mb-2 block">
                    Frame Rate (FPS)
                  </Label>
                  <Select value={fps.toString()} onValueChange={(value) => setFps(parseInt(value))} disabled={result.status === 'generating'}>
                    <SelectTrigger className="border-2 border-gray-300 dark:border-gray-600 hover:border-purple-400 transition-colors duration-200 h-12 font-medium">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {fpsOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value.toString()}>
                          <div className="flex flex-col">
                            <span>{option.label}</span>
                            <span className="text-xs text-gray-500">{option.description}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="seed" className="text-sm font-medium mb-2 block">
                    Seed (Optional)
                  </Label>
                  <input
                    type="number"
                    id="seed"
                    value={seed || ""}
                    onChange={(e) => setSeed(e.target.value ? parseInt(e.target.value) : undefined)}
                    placeholder="Random seed"
                    className="border-2 border-gray-300 dark:border-gray-600 hover:border-purple-400 transition-colors duration-200 h-12 font-medium w-full px-3 rounded-md"
                    disabled={result.status === 'generating'}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    For reproducible results
                  </p>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium mb-2 block">Motion Level</Label>
                <div className="grid grid-cols-2 gap-2">
                  {motionLevels.map((motionOption) => (
                    <Button
                      key={motionOption.value}
                      variant={motionBucketId === motionOption.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => setMotionBucketId(motionOption.value)}
                      disabled={result.status === 'generating'}
                      className={`flex flex-col items-start p-4 h-auto transition-all duration-200 hover:scale-105 ${
                        motionBucketId === motionOption.value 
                          ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg border-2 border-purple-500' 
                          : 'border-2 border-gray-300 dark:border-gray-600 hover:border-purple-400 hover:shadow-md'
                      }`}
                    >
                      <span className="font-bold text-sm">{motionOption.label}</span>
                      <span className={`text-xs mt-1 ${
                        motionBucketId === motionOption.value ? 'text-purple-100' : 'text-gray-500 dark:text-gray-400'
                      }`}>
                        {motionOption.description}
                      </span>
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Higher values create more dynamic motion in the video
                </p>
              </div>
              
              <div>
                <Label htmlFor="condAug" className="text-sm font-medium mb-2 block">
                  Conditioning Augmentation: {condAug}
                </Label>
                <input
                  type="range"
                  id="condAug"
                  min="0"
                  max="0.3"
                  step="0.01"
                  value={condAug}
                  onChange={(e) => setCondAug(parseFloat(e.target.value))}
                  disabled={result.status === 'generating'}
                  className="w-full"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Higher values add more variation but reduce similarity to input image
                </p>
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
                disabled={!uploadedImage || result.status === 'generating' || isUploading || !user}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold text-lg py-4 px-6 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:transform-none"
                size="lg"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                    Uploading Image...
                  </>
                ) : result.status === 'generating' ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                    Generating Video...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-3" />
                    Animate Image
                  </>
                )}
              </Button>

              {!user && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    Please sign in to animate images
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
                    onError={(e) => {
                      console.error('Video playback error:', result.videoUrl);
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
                      <p className="text-xs">Try generating a new video</p>
                    </div>
                  </div>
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
            <h3 className="font-semibold mb-2">Stable Video Diffusion</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Powered by state-of-the-art image-to-video AI technology
            </p>
          </Card>
          
          <Card className="text-center p-6">
            <Settings className="w-8 h-8 text-purple-600 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Fine-Tuned Control</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Adjust motion levels, frame rates, and conditioning parameters
            </p>
          </Card>
          
          <Card className="text-center p-6">
            <Clock className="w-8 h-8 text-purple-600 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">High Quality Output</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Generate smooth, high-resolution videos from your images
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};