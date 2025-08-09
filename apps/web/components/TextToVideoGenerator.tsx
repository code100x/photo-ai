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
  Type,
  Film,
  ChevronDown,
  ChevronUp,
  Plus,
  Minus,
  RotateCcw
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { BACKEND_URL } from "@/app/config";

interface LoRAWeight {
  path: string;
  scale: number;
}

interface TextToVideoResult {
  videoUrl?: string;
  jobId?: string;
  status: 'idle' | 'generating' | 'completed' | 'error';
  progress?: number;
  error?: string;
}

export const TextToVideoGenerator = () => {
  const { toast } = useToast();
  const { user, getToken } = useAuth();
  
  // Basic parameters
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [numFrames, setNumFrames] = useState(81);
  const [framesPerSecond, setFramesPerSecond] = useState(16);
  const [resolution, setResolution] = useState("720p");
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [enablePromptExpansion, setEnablePromptExpansion] = useState(false);
  const [seed, setSeed] = useState<number | undefined>(undefined);
  
  // Advanced parameters
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loras, setLoras] = useState<LoRAWeight[]>([]);
  const [interpolatorModel, setInterpolatorModel] = useState<'RIFE' | 'FILM' | undefined>(undefined);
  const [numInterpolatedFrames, setNumInterpolatedFrames] = useState<number | undefined>(undefined);
  const [adjustFpsForInterpolation, setAdjustFpsForInterpolation] = useState(false);
  const [reverseVideo, setReverseVideo] = useState(false);
  const [motionAugmentation, setMotionAugmentation] = useState<number | undefined>(undefined);
  const [guidanceScale, setGuidanceScale] = useState(3.5);
  const [guidanceScale2, setGuidanceScale2] = useState(4);
  const [shift, setShift] = useState(5);
  const [numInferenceSteps, setNumInferenceSteps] = useState(27);
  const [acceleration, setAcceleration] = useState<'none' | 'regular'>('none');
  
  const [result, setResult] = useState<TextToVideoResult>({ status: 'idle' });

  const resolutionOptions = [
    { value: "480p", label: "480p", description: "Standard quality" },
    { value: "580p", label: "580p", description: "Good quality" },
    { value: "720p", label: "720p", description: "High quality" },
  ];

  const aspectRatioOptions = [
    { value: "16:9", label: "16:9", description: "Landscape" },
    { value: "9:16", label: "9:16", description: "Portrait" },
    { value: "1:1", label: "1:1", description: "Square" },
  ];

  const frameOptions = [
    { value: 81, label: "81 frames", description: "~5 seconds" },
    { value: 97, label: "97 frames", description: "~6 seconds" },
    { value: 113, label: "113 frames", description: "~7 seconds" },
    { value: 121, label: "121 frames", description: "~7.5 seconds" },
  ];

  const fpsOptions = [
    { value: 12, label: "12 FPS", description: "Cinematic" },
    { value: 16, label: "16 FPS", description: "Standard" },
    { value: 24, label: "24 FPS", description: "Film quality" },
    { value: 30, label: "30 FPS", description: "Smooth" },
  ];

  const accelerationOptions = [
    { value: "none", label: "None", description: "Standard processing" },
    { value: "regular", label: "Regular", description: "Faster processing" },
  ];

  const interpolatorOptions = [
    { value: "RIFE", label: "RIFE", description: "Real-time Intermediate Flow Estimation" },
    { value: "FILM", label: "FILM", description: "Frame Interpolation for Large Motion" },
  ];

  const addLora = () => {
    setLoras([...loras, { path: "", scale: 1.0 }]);
  };

  const removeLora = (index: number) => {
    setLoras(loras.filter((_, i) => i !== index));
  };

  const updateLora = (index: number, field: 'path' | 'scale', value: string | number) => {
    const updated = [...loras];
    const currentLora = updated[index];
    
    // Ensure the lora at this index exists
    if (!currentLora) return;
    
    if (field === 'path') {
      updated[index] = { path: value as string, scale: currentLora.scale };
    } else {
      updated[index] = { path: currentLora.path, scale: value as number };
    }
    setLoras(updated);
  };

  const generateVideo = async () => {
    if (!prompt.trim()) {
      toast({
        title: "Prompt required",
        description: "Please enter a text prompt for video generation",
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
      const response = await fetch(`${BACKEND_URL}/api/text-to-video/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await getToken()}`,
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          negative_prompt: negativePrompt.trim() || undefined,
          num_frames: numFrames,
          frames_per_second: framesPerSecond,
          resolution,
          aspect_ratio: aspectRatio,
          enable_prompt_expansion: enablePromptExpansion,
          num_inference_steps: numInferenceSteps,
          acceleration,
          guidance_scale: guidanceScale,
          guidance_scale_2: guidanceScale2,
          shift,
          reverse_video: reverseVideo,
          ...(seed !== undefined && { seed }),
          ...(loras.length > 0 && { loras: loras.filter(lora => lora.path.trim()) }),
          ...(interpolatorModel && { interpolator_model: interpolatorModel }),
          ...(numInterpolatedFrames !== undefined && { num_interpolated_frames: numInterpolatedFrames }),
          ...(adjustFpsForInterpolation && { adjust_fps_for_interpolation: adjustFpsForInterpolation }),
          ...(motionAugmentation !== undefined && { motion_augmentation: motionAugmentation })
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate video');
      }

      const data = await response.json();

      // Poll for completion if we get a job ID
      if (data.jobId) {
        setResult(prev => ({ ...prev, jobId: data.jobId }));
        pollVideoGeneration(data.jobId);
      } else if (data.videoUrl) {
        setResult({
          status: 'completed',
          videoUrl: data.videoUrl,
          jobId: data.jobId,
          progress: 100
        });
        toast({
          title: "Video generated!",
          description: "Your AI video has been created successfully",
        });
      }

    } catch (error) {
      console.error('Text-to-video generation error:', error);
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
    const maxAttempts = 120; // 10 minutes max (text-to-video takes longer)
    let attempts = 0;

    const poll = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/text-to-video/status`, {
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
          setResult({
            status: 'completed',
            videoUrl: data.videoUrl,
            jobId: jobId,
            progress: 100
          });
          toast({
            title: "Video generated!",
            description: "Your AI video has been created successfully",
          });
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
        description: "Video download is not available. Please generate a new video.",
        variant: "destructive",
      });
      return;
    }
    
    try {
      // Use the backend proxy endpoint to download the video
      const response = await fetch(`${BACKEND_URL}/api/text-to-video/download/${result.jobId}`, {
        headers: {
          'Authorization': `Bearer ${await getToken()}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to download video');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = 'ai-generated-text-to-video.mp4';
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
      toast({
        title: "Download failed",
        description: "There was an error downloading the video. Try right-clicking and 'Save video as'",
        variant: "destructive",
      });
    }
  };

  const resetGenerator = () => {
    setResult({ status: 'idle' });
    setPrompt("");
    setNegativePrompt("");
    setSeed(undefined);
    // Reset advanced parameters to defaults
    setLoras([]);
    setInterpolatorModel(undefined);
    setNumInterpolatedFrames(undefined);
    setAdjustFpsForInterpolation(false);
    setReverseVideo(false);
    setMotionAugmentation(undefined);
    setGuidanceScale(3.5);
    setGuidanceScale2(4);
    setShift(5);
    setNumInferenceSteps(27);
    setAcceleration('none');
    setShowAdvanced(false);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
            Text to Video AI
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Create stunning videos from text prompts using Wan-2.2 AI technology
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Have an image to animate? Try our <a href="/video" className="text-purple-600 hover:underline">Image to Video generator</a>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Generation Controls */}
          <Card className="border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Type className="w-5 h-5 text-purple-600" />
                Text to Video Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="prompt" className="text-sm font-medium mb-2 block">
                  Video Prompt *
                </Label>
                <Textarea
                  id="prompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe the video you want to create... (e.g., 'A serene sunset over a calm ocean with gentle waves, birds flying in the distance')"
                  className="min-h-[100px] resize-none"
                  disabled={result.status === 'generating'}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Be descriptive and specific for better results
                </p>
              </div>

              <div>
                <Label htmlFor="negativePrompt" className="text-sm font-medium mb-2 block">
                  Negative Prompt (Optional)
                </Label>
                <Textarea
                  id="negativePrompt"
                  value={negativePrompt}
                  onChange={(e) => setNegativePrompt(e.target.value)}
                  placeholder="Describe what you don't want in the video... (e.g., 'blurry, low quality, distorted')"
                  className="min-h-[60px] resize-none"
                  disabled={result.status === 'generating'}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Help avoid unwanted elements
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="frames" className="text-sm font-medium mb-2 block">
                    Duration
                  </Label>
                  <Select value={numFrames.toString()} onValueChange={(value) => setNumFrames(parseInt(value))} disabled={result.status === 'generating'}>
                    <SelectTrigger className="border-2 border-gray-300 dark:border-gray-600 hover:border-purple-400 transition-colors duration-200 h-12 font-medium">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {frameOptions.map((option) => (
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
                  <Label htmlFor="fps" className="text-sm font-medium mb-2 block">
                    Frame Rate
                  </Label>
                  <Select value={framesPerSecond.toString()} onValueChange={(value) => setFramesPerSecond(parseInt(value))} disabled={result.status === 'generating'}>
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
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="resolution" className="text-sm font-medium mb-2 block">
                    Quality
                  </Label>
                  <Select value={resolution} onValueChange={setResolution} disabled={result.status === 'generating'}>
                    <SelectTrigger className="border-2 border-gray-300 dark:border-gray-600 hover:border-purple-400 transition-colors duration-200 h-12 font-medium">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {resolutionOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center justify-between w-full">
                            <span>{option.label}</span>
                            <Badge variant="secondary" className="ml-2 bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                              {option.description}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="aspectRatio" className="text-sm font-medium mb-2 block">
                    Aspect Ratio
                  </Label>
                  <Select value={aspectRatio} onValueChange={setAspectRatio} disabled={result.status === 'generating'}>
                    <SelectTrigger className="border-2 border-gray-300 dark:border-gray-600 hover:border-purple-400 transition-colors duration-200 h-12 font-medium">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {aspectRatioOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex flex-col">
                            <span>{option.label}</span>
                            <span className="text-xs text-gray-500">{option.description}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="promptExpansion"
                  checked={enablePromptExpansion}
                  onChange={(e) => setEnablePromptExpansion(e.target.checked)}
                  disabled={result.status === 'generating'}
                  className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                />
                <Label htmlFor="promptExpansion" className="text-sm font-medium">
                  Enable Prompt Expansion
                </Label>
                <Badge variant="outline" className="text-xs">
                  AI Enhanced
                </Badge>
              </div>

              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="reverseVideo"
                  checked={reverseVideo}
                  onChange={(e) => setReverseVideo(e.target.checked)}
                  disabled={result.status === 'generating'}
                  className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                />
                <Label htmlFor="reverseVideo" className="text-sm font-medium">
                  Reverse Video
                </Label>
                <RotateCcw className="w-4 h-4 text-purple-600" />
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
                  placeholder="Random seed for reproducible results"
                  className="border-2 border-gray-300 dark:border-gray-600 hover:border-purple-400 transition-colors duration-200 h-12 font-medium w-full px-3 rounded-md"
                  disabled={result.status === 'generating'}
                />
              </div>

              {/* Advanced Controls Toggle */}
              <div className="border-t pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="w-full flex items-center justify-center gap-2"
                  disabled={result.status === 'generating'}
                >
                  <Settings className="w-4 h-4" />
                  Advanced Settings
                  {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
              </div>

              {/* Advanced Controls */}
              {showAdvanced && (
                <div className="space-y-6 pt-4 border-t">
                  {/* Guidance and Inference Controls */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="guidanceScale" className="text-sm font-medium mb-2 block">
                        Guidance Scale: {guidanceScale}
                      </Label>
                      <input
                        type="range"
                        id="guidanceScale"
                        min="1"
                        max="10"
                        step="0.1"
                        value={guidanceScale}
                        onChange={(e) => setGuidanceScale(parseFloat(e.target.value))}
                        disabled={result.status === 'generating'}
                        className="w-full"
                      />
                      <p className="text-xs text-gray-500 mt-1">How closely to follow the prompt</p>
                    </div>

                    <div>
                      <Label htmlFor="guidanceScale2" className="text-sm font-medium mb-2 block">
                        Guidance Scale 2: {guidanceScale2}
                      </Label>
                      <input
                        type="range"
                        id="guidanceScale2"
                        min="1"
                        max="10"
                        step="0.1"
                        value={guidanceScale2}
                        onChange={(e) => setGuidanceScale2(parseFloat(e.target.value))}
                        disabled={result.status === 'generating'}
                        className="w-full"
                      />
                      <p className="text-xs text-gray-500 mt-1">Secondary guidance control</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="shift" className="text-sm font-medium mb-2 block">
                        Shift: {shift}
                      </Label>
                      <input
                        type="range"
                        id="shift"
                        min="1"
                        max="10"
                        step="1"
                        value={shift}
                        onChange={(e) => setShift(parseInt(e.target.value))}
                        disabled={result.status === 'generating'}
                        className="w-full"
                      />
                      <p className="text-xs text-gray-500 mt-1">Shift parameter for generation</p>
                    </div>

                    <div>
                      <Label htmlFor="inferenceSteps" className="text-sm font-medium mb-2 block">
                        Inference Steps: {numInferenceSteps}
                      </Label>
                      <input
                        type="range"
                        id="inferenceSteps"
                        min="10"
                        max="50"
                        step="1"
                        value={numInferenceSteps}
                        onChange={(e) => setNumInferenceSteps(parseInt(e.target.value))}
                        disabled={result.status === 'generating'}
                        className="w-full"
                      />
                      <p className="text-xs text-gray-500 mt-1">More steps = higher quality</p>
                    </div>
                  </div>

                  {/* Acceleration and Motion */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium mb-2 block">Acceleration</Label>
                      <Select value={acceleration} onValueChange={(value: 'none' | 'regular') => setAcceleration(value)} disabled={result.status === 'generating'}>
                        <SelectTrigger className="border-2 border-gray-300 dark:border-gray-600 hover:border-purple-400 transition-colors duration-200 h-12 font-medium">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {accelerationOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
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
                      <Label htmlFor="motionAug" className="text-sm font-medium mb-2 block">
                        Motion Augmentation
                      </Label>
                      <input
                        type="number"
                        id="motionAug"
                        value={motionAugmentation || ""}
                        onChange={(e) => setMotionAugmentation(e.target.value ? parseFloat(e.target.value) : undefined)}
                        placeholder="Optional motion boost"
                        step="0.1"
                        min="0"
                        max="2"
                        className="border-2 border-gray-300 dark:border-gray-600 hover:border-purple-400 transition-colors duration-200 h-12 font-medium w-full px-3 rounded-md"
                        disabled={result.status === 'generating'}
                      />
                      <p className="text-xs text-gray-500 mt-1">Boost motion in the video</p>
                    </div>
                  </div>

                  {/* Interpolation Controls */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-sm flex items-center gap-2">
                      <Zap className="w-4 h-4 text-purple-600" />
                      Interpolation Controls
                    </h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium mb-2 block">Interpolator Model</Label>
                        <Select value={interpolatorModel || "none"} onValueChange={(value: 'RIFE' | 'FILM' | 'none') => setInterpolatorModel(value === 'none' ? undefined : value)} disabled={result.status === 'generating'}>
                          <SelectTrigger className="border-2 border-gray-300 dark:border-gray-600 hover:border-purple-400 transition-colors duration-200 h-12 font-medium">
                            <SelectValue placeholder="None" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            {interpolatorOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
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
                        <Label htmlFor="interpFrames" className="text-sm font-medium mb-2 block">
                          Interpolated Frames
                        </Label>
                        <input
                          type="number"
                          id="interpFrames"
                          value={numInterpolatedFrames || ""}
                          onChange={(e) => setNumInterpolatedFrames(e.target.value ? parseInt(e.target.value) : undefined)}
                          placeholder="Auto"
                          min="1"
                          max="240"
                          className="border-2 border-gray-300 dark:border-gray-600 hover:border-purple-400 transition-colors duration-200 h-12 font-medium w-full px-3 rounded-md"
                          disabled={result.status === 'generating'}
                        />
                        <p className="text-xs text-gray-500 mt-1">Number of frames to interpolate</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        id="adjustFps"
                        checked={adjustFpsForInterpolation}
                        onChange={(e) => setAdjustFpsForInterpolation(e.target.checked)}
                        disabled={result.status === 'generating'}
                        className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                      />
                      <Label htmlFor="adjustFps" className="text-sm font-medium">
                        Adjust FPS for Interpolation
                      </Label>
                    </div>
                  </div>

                  {/* LoRA Controls */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-purple-600" />
                        LoRA Models
                      </h4>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addLora}
                        disabled={result.status === 'generating' || loras.length >= 5}
                        className="flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        Add LoRA
                      </Button>
                    </div>

                    {loras.map((lora, index) => (
                      <div key={index} className="flex gap-2 p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div className="flex-1">
                          <input
                            type="text"
                            value={lora.path}
                            onChange={(e) => updateLora(index, 'path', e.target.value)}
                            placeholder="LoRA model path or URL"
                            className="border-2 border-gray-300 dark:border-gray-600 hover:border-purple-400 transition-colors duration-200 h-10 font-medium w-full px-3 rounded-md text-sm"
                            disabled={result.status === 'generating'}
                          />
                        </div>
                        <div className="w-20">
                          <input
                            type="number"
                            value={lora.scale}
                            onChange={(e) => updateLora(index, 'scale', parseFloat(e.target.value) || 0)}
                            placeholder="1.0"
                            step="0.1"
                            min="0"
                            max="2"
                            className="border-2 border-gray-300 dark:border-gray-600 hover:border-purple-400 transition-colors duration-200 h-10 font-medium w-full px-2 rounded-md text-sm"
                            disabled={result.status === 'generating'}
                          />
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeLora(index)}
                          disabled={result.status === 'generating'}
                          className="h-10 px-2"
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                    
                    {loras.length === 0 && (
                      <p className="text-xs text-gray-500 text-center py-2">
                        No LoRA models added. Click "Add LoRA" to include custom style models.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {result.status === 'generating' && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">Generating video from text...</span>
                  </div>
                  <Progress value={result.progress || 0} className="w-full" />
                  <p className="text-xs text-gray-500">
                    This may take several minutes for high-quality text-to-video generation
                  </p>
                </div>
              )}

              <Button
                onClick={generateVideo}
                disabled={!prompt.trim() || result.status === 'generating' || !user}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold text-lg py-4 px-6 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:transform-none"
                size="lg"
              >
                {result.status === 'generating' ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                    Generating Video...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-3" />
                    Create Video from Text
                  </>
                )}
              </Button>

              {!user && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    Please sign in to generate videos from text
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
                    Your text-to-video generation will appear here
                  </p>
                </div>
              )}

              {result.status === 'generating' && (
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
                  <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 mb-2">
                    Creating video from your text prompt...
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
            <h3 className="font-semibold mb-2">Wan-2.2 Technology</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Powered by cutting-edge text-to-video AI model with high visual quality
            </p>
          </Card>
          
          <Card className="text-center p-6">
            <Settings className="w-8 h-8 text-purple-600 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Advanced Controls</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Fine-tune resolution, aspect ratio, frame rate, and prompt expansion
            </p>
          </Card>
          
          <Card className="text-center p-6">
            <Film className="w-8 h-8 text-purple-600 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Professional Quality</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Generate high-quality videos up to 720p with smooth motion
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};