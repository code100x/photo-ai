"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Separator } from "./ui/separator";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { 
  User, 
  Camera, 
  Briefcase, 
  Upload, 
  Sparkles, 
  Download, 
  Clock,
  Check,
  Star,
  Image as ImageIcon,
  ArrowLeft,
  ArrowRight,
  Settings,
  Zap
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ProfessionalProfile, ProfessionalProfileBuilder } from "./ProfessionalProfileBuilder";
import axios from "axios";

interface ProfessionalPhotoCreatorProps {
  templateId?: string | null;
}

interface ProfessionalTemplate {
  id: string;
  title: string;
  category: string;
  description: string;
  preview: string;
  tags: string[];
  isPremium: boolean;
}

interface GenerationJob {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  images: string[];
  template?: ProfessionalTemplate;
  profile?: ProfessionalProfile;
  createdAt: Date;
}

export function ProfessionalPhotoCreator({ templateId }: ProfessionalPhotoCreatorProps) {
  const { userId, isSignedIn } = useAuth();
  const router = useRouter();

  // State management
  const [currentStep, setCurrentStep] = useState<'upload' | 'profile' | 'template' | 'generate' | 'results'>('upload');
  const [uploadedPhotos, setUploadedPhotos] = useState<File[]>([]);
  const [profile, setProfile] = useState<ProfessionalProfile | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<ProfessionalTemplate | null>(null);
  const [generationJob, setGenerationJob] = useState<GenerationJob | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);

  // Mock professional templates (in real app, would fetch from API)
  const professionalTemplates: ProfessionalTemplate[] = [
    {
      id: "business-executive",
      title: "Executive Headshot",
      category: "Business",
      description: "Professional corporate headshot with neutral background, perfect for C-suite executives",
      preview: "/templates/executive.jpg",
      tags: ["formal", "corporate", "executive", "leadership"],
      isPremium: true
    },
    {
      id: "linkedin-professional",
      title: "LinkedIn Professional",
      category: "LinkedIn",
      description: "Optimized for LinkedIn profiles with approachable yet professional styling",
      preview: "/templates/linkedin.jpg",
      tags: ["linkedin", "networking", "approachable", "professional"],
      isPremium: false
    },
    {
      id: "startup-founder",
      title: "Startup Founder",
      category: "Entrepreneurship",
      description: "Modern, confident look perfect for startup founders and entrepreneurs",
      preview: "/templates/startup.jpg",
      tags: ["startup", "entrepreneur", "innovative", "confident"],
      isPremium: true
    },
    {
      id: "consulting-expert",
      title: "Consulting Expert",
      category: "Consulting",
      description: "Authoritative and trustworthy appearance for consulting professionals",
      preview: "/templates/consulting.jpg",
      tags: ["consulting", "expert", "trustworthy", "authority"],
      isPremium: true
    }
  ];

  useEffect(() => {
    if (!isSignedIn) {
      router.push("/");
    }
  }, [isSignedIn, router]);

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setUploadedPhotos(prev => [...prev, ...files]);
  };

  const removePhoto = (index: number) => {
    setUploadedPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleProfileComplete = (completedProfile: ProfessionalProfile) => {
    setProfile(completedProfile);
    setCurrentStep('template');
  };

  const handleTemplateSelect = (template: ProfessionalTemplate) => {
    setSelectedTemplate(template);
    setCurrentStep('generate');
  };

  const startGeneration = async () => {
    if (!profile || !selectedTemplate || uploadedPhotos.length === 0) return;

    setIsGenerating(true);
    const jobId = `job_${Date.now()}`;
    
    const newJob: GenerationJob = {
      id: jobId,
      status: 'processing',
      progress: 0,
      images: [],
      template: selectedTemplate,
      profile: profile,
      createdAt: new Date()
    };

    setGenerationJob(newJob);
    setCurrentStep('results');

    // Simulate AI generation process
    const progressSteps = [10, 25, 40, 60, 80, 95, 100];
    
    for (let i = 0; i < progressSteps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setGenerationJob(prev => {
        if (!prev) return null;
        return {
          ...prev,
          progress: progressSteps[i] ?? 0
        };
      });
    }

    // Simulate completion with mock generated images
    const mockImages = [
      "/generated/professional_1.jpg",
      "/generated/professional_2.jpg", 
      "/generated/professional_3.jpg",
      "/generated/professional_4.jpg",
      "/generated/professional_5.jpg",
      "/generated/professional_6.jpg"
    ];

    setGenerationJob(prev => {
      if (!prev) return null;
      return {
        ...prev,
        status: 'completed',
        progress: 100,
        images: mockImages
      };
    });

    setGeneratedImages(mockImages);
    setIsGenerating(false);
  };

  const downloadImage = (imageUrl: string, index: number) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `professional_headshot_${index + 1}.jpg`;
    link.click();
  };

  const renderUploadStep = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <Card className="border-2 border-dashed border-primary/20 hover:border-primary/40 transition-colors">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-center">
            <Upload className="w-6 h-6 text-primary" />
            Upload Your Photos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center space-y-4">
            <div className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-950/30 dark:to-green-950/30 p-6 rounded-lg">
              <h3 className="font-semibold text-lg mb-2">📸 Quick Photo Requirements</h3>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Upload 4-10 high-quality selfies</li>
                <li>• Good lighting and clear face visibility</li>
                <li>• Different angles and expressions</li>
                <li>• No group photos or heavy filters</li>
              </ul>
            </div>

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotoUpload}
              className="hidden"
              id="photo-upload"
            />
            <label htmlFor="photo-upload">
              <Button size="lg" className="cursor-pointer">
                <Upload className="w-5 h-5 mr-2" />
                Choose Photos
              </Button>
            </label>
          </div>

          {uploadedPhotos.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Uploaded Photos ({uploadedPhotos.length})</h4>
                <Badge variant={uploadedPhotos.length >= 4 ? "default" : "secondary"}>
                  {uploadedPhotos.length >= 4 ? "✓ Ready" : `${uploadedPhotos.length}/4 minimum`}
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {uploadedPhotos.map((photo, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={URL.createObjectURL(photo)}
                      alt={`Upload ${index + 1}`}
                      className="w-full aspect-square object-cover rounded-lg"
                    />
                    <Button
                      size="sm"
                      variant="destructive"
                      className="absolute top-1 right-1 w-6 h-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removePhoto(index)}
                    >
                      ×
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={() => router.push("/templates")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Templates
            </Button>
            <Button
              disabled={uploadedPhotos.length < 4}
              onClick={() => setCurrentStep('profile')}
            >
              Continue to Profile
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  const renderProfileStep = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <ProfessionalProfileBuilder onProfileComplete={handleProfileComplete} />
      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setCurrentStep('upload')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Upload
        </Button>
      </div>
    </motion.div>
  );

  const renderTemplateStep = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            Choose Your Professional Style
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {professionalTemplates.map((template) => (
              <Card 
                key={template.id} 
                className={`cursor-pointer transition-all hover:scale-105 hover:shadow-lg ${
                  selectedTemplate?.id === template.id ? 'ring-2 ring-primary border-primary' : ''
                }`}
                onClick={() => handleTemplateSelect(template)}
              >
                <CardContent className="p-0">
                  <div className="relative aspect-[3/4] rounded-t-lg overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900">
                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <Camera className="w-12 h-12 mx-auto mb-2" />
                        <p className="text-sm">Preview Coming Soon</p>
                      </div>
                    </div>
                    
                    {template.isPremium && (
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-yellow-500 text-yellow-900">
                          <Star className="w-3 h-3 mr-1" />
                          Premium
                        </Badge>
                      </div>
                    )}

                    <div className="absolute top-3 left-3">
                      <Badge variant="secondary" className="text-xs">
                        {template.category}
                      </Badge>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="font-semibold text-lg">{template.title}</h3>
                      <p className="text-sm text-muted-foreground">{template.description}</p>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {template.tags.map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex justify-between pt-6">
            <Button variant="outline" onClick={() => setCurrentStep('profile')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Profile
            </Button>
            <Button
              disabled={!selectedTemplate}
              onClick={() => setCurrentStep('generate')}
            >
              Continue to Generation
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  const renderGenerateStep = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-6 h-6 text-primary" />
            Final Generation Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <ImageIcon className="w-4 h-4 text-muted-foreground" />
                  <h4 className="font-medium">Photos</h4>
                </div>
                <p className="text-sm text-muted-foreground">{uploadedPhotos.length} photos uploaded</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <h4 className="font-medium">Profile</h4>
                </div>
                <p className="text-sm text-muted-foreground">{profile?.name || "Profile complete"}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-muted-foreground" />
                  <h4 className="font-medium">Template</h4>
                </div>
                <p className="text-sm text-muted-foreground">{selectedTemplate?.title}</p>
              </CardContent>
            </Card>
          </div>

          {/* Generation Options */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Generation Options</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Number of Images</Label>
                <Select defaultValue="6">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="4">4 images</SelectItem>
                    <SelectItem value="6">6 images (recommended)</SelectItem>
                    <SelectItem value="8">8 images</SelectItem>
                    <SelectItem value="12">12 images (premium)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Quality</Label>
                <Select defaultValue="high">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="high">High Quality (recommended)</SelectItem>
                    <SelectItem value="ultra">Ultra HD (premium)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Professional Features Highlight */}
          <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950/30 dark:to-blue-950/30 p-6 rounded-lg">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              Professional AI Features
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 mt-0.5" />
                <span>Studio-quality lighting optimization</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 mt-0.5" />
                <span>Professional background replacement</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 mt-0.5" />
                <span>Skin tone and color correction</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 mt-0.5" />
                <span>Industry-specific styling</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 mt-0.5" />
                <span>Multiple pose variations</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 mt-0.5" />
                <span>High-resolution outputs</span>
              </div>
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={() => setCurrentStep('template')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Templates
            </Button>
            <Button
              size="lg"
              onClick={startGeneration}
              disabled={isGenerating}
              className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Generate Professional Photos
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  const renderResultsStep = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {generationJob?.status === 'completed' ? (
              <Check className="w-6 h-6 text-green-500" />
            ) : (
              <Clock className="w-6 h-6 text-primary animate-pulse" />
            )}
            {generationJob?.status === 'completed' 
              ? "Your Professional Photos Are Ready!" 
              : "Generating Your Professional Photos"
            }
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {generationJob?.status !== 'completed' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Generation Progress</span>
                  <span>{generationJob?.progress || 0}%</span>
                </div>
                <Progress value={generationJob?.progress || 0} className="h-2" />
              </div>
              
              <div className="bg-muted p-4 rounded-lg text-center">
                <Clock className="w-8 h-8 mx-auto mb-2 text-muted-foreground animate-pulse" />
                <p className="text-sm text-muted-foreground">
                  This usually takes 2-5 minutes. We're creating professional studio-quality images for you.
                </p>
              </div>
            </div>
          )}

          {generationJob?.status === 'completed' && generatedImages.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Your Professional Headshots</h3>
                <Badge className="bg-green-500 text-green-900">
                  ✓ {generatedImages.length} images generated
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {generatedImages.map((image, index) => (
                  <div key={index} className="relative group">
                    <div className="aspect-[3/4] bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-lg overflow-hidden">
                      <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                        <div className="text-center">
                          <Camera className="w-8 h-8 mx-auto mb-2" />
                          <p className="text-xs">Professional Photo {index + 1}</p>
                        </div>
                      </div>
                    </div>
                    
                    <Button
                      size="sm"
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => downloadImage(image, index)}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="space-y-4 pt-4">
                <div className="flex flex-wrap gap-2">
                  <Button size="lg">
                    <Download className="w-5 h-5 mr-2" />
                    Download All Images
                  </Button>
                  <Button variant="outline" onClick={() => router.push("/gallery")}>
                    View in Gallery
                  </Button>
                  <Button variant="outline" onClick={() => {
                    setCurrentStep('upload');
                    setUploadedPhotos([]);
                    setProfile(null);
                    setSelectedTemplate(null);
                    setGenerationJob(null);
                    setGeneratedImages([]);
                  }}>
                    Create New Photos
                  </Button>
                </div>

                <div className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-950/30 dark:to-green-950/30 p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">🎉 Success! What's next?</h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>• Use these for LinkedIn, business cards, and professional profiles</li>
                    <li>• Share on social media to boost your professional brand</li>
                    <li>• Create additional styles with different templates</li>
                    <li>• Save your favorites to your gallery</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );

  if (!isSignedIn) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 min-h-screen">
      {/* Header */}
      <div className="text-center space-y-4 mb-8">
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
          Professional Photo Creator
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Create studio-quality professional headshots with AI. Perfect for LinkedIn, business profiles, and corporate use.
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-8">
        <div className="flex items-center space-x-4">
          {[
            { step: 'upload', label: 'Upload', icon: Upload },
            { step: 'profile', label: 'Profile', icon: User },
            { step: 'template', label: 'Template', icon: Sparkles },
            { step: 'generate', label: 'Generate', icon: Settings },
            { step: 'results', label: 'Results', icon: Camera }
          ].map(({ step, label, icon: Icon }, index) => (
            <div key={step} className="flex items-center">
              <div className={`
                flex items-center justify-center w-10 h-10 rounded-full
                ${currentStep === step 
                  ? 'bg-primary text-primary-foreground' 
                  : ['upload', 'profile', 'template', 'generate', 'results'].indexOf(currentStep) > index
                  ? 'bg-green-500 text-white'
                  : 'bg-muted text-muted-foreground'
                }
              `}>
                <Icon className="w-4 h-4" />
              </div>
              <span className="ml-2 text-sm font-medium hidden md:block">{label}</span>
              {index < 4 && <div className="w-8 h-0.5 bg-muted mx-2 hidden md:block" />}
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <AnimatePresence mode="wait">
        {currentStep === 'upload' && renderUploadStep()}
        {currentStep === 'profile' && renderProfileStep()}
        {currentStep === 'template' && renderTemplateStep()}
        {currentStep === 'generate' && renderGenerateStep()}
        {currentStep === 'results' && renderResultsStep()}
      </AnimatePresence>
    </div>
  );
}
