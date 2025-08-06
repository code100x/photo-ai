"use client";

import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { useToast } from "../hooks/use-toast";
import { useAuth } from "../hooks/useAuth";
import { Camera, Crown, Search, Sparkles, Star, Upload } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { BACKEND_URL } from "@/app/config";

export interface PhotoPack {
  id: string;
  name: string;
  description: string;
  category: string;
  previewImageUrl: string | null;
  promptTemplate: string;
  styleKeywords: string[];
  popularityScore: number;
  isPremium: boolean;
  _count?: {
    generations: number;
  };
}

interface Category {
  name: string;
  count: number;
}

export const PhotoPacksClient = ({ packs, categories }: { packs: PhotoPack[], categories: Category[] }) => {
  const { user, getToken } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    setSearchTerm(params.get('search') || "");
    setSelectedCategory(params.get('category') || "all");
  }, []);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (searchTerm) {
      params.set('search', searchTerm);
    } else {
      params.delete('search');
    }
    if (selectedCategory !== 'all') {
      params.set('category', selectedCategory);
    } else {
      params.delete('category');
    }
    router.replace(`/packs?${params.toString()}`);
  }, [searchTerm, selectedCategory]);

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const generateWithPack = async (pack: PhotoPack) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to generate photos",
        variant: "destructive",
      });
      return;
    }

    if (!uploadedImage) {
      toast({
        title: "Upload required",
        description: "Please upload a photo first",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    try {
      const token = await getToken();
      const response = await fetch(`${BACKEND_URL}/api/photopacks/${pack.id}/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          imageData: uploadedImage
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        toast({
          title: "Photo Generated!",
          description: `Your ${pack.name} style photo has been created`,
        });

        // Download the result
        if (data.generatedImageUrl) {
          const link = document.createElement('a');
          link.href = data.generatedImageUrl;
          link.download = `${pack.name.toLowerCase().replace(/\s+/g, '-')}-photo.jpg`;
          link.click();
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Generation failed');
      }
    } catch (error) {
      console.error('Generation error:', error);
      toast({
        title: "Generation failed",
        description: error instanceof Error ? error.message : "Failed to generate photo",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
            Photo Style Packs
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Transform your photos with professional themed styles. Upload your photo and choose from our curated collection of style packs.
          </p>
        </div>

        {/* Upload Section */}
        <div className="max-w-md mx-auto mb-8">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Camera className="w-5 h-5 text-purple-600" />
              Upload Your Photo
            </h3>
            {!uploadedImage ? (
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <Button 
                  variant="outline" 
                  onClick={() => document.getElementById('pack-file-input')?.click()}
                  className="w-full"
                >
                  Choose Photo
                </Button>
                <input
                  id="pack-file-input"
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                  className="hidden"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Supports JPG, PNG, WebP up to 10MB
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <img
                  src={uploadedImage}
                  alt="Uploaded"
                  className="w-full h-48 object-cover rounded-lg"
                />
                <Button
                  variant="outline"
                  onClick={() => setUploadedImage(null)}
                  className="w-full"
                >
                  Change Photo
                </Button>
              </div>
            )}
          </Card>
        </div>

        {/* Search and Filters */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search photo packs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid grid-cols-2 lg:grid-cols-5 w-full">
              {categories.slice(0, 5).map((category) => (
                <TabsTrigger key={category.name} value={category.name} className="text-xs">
                  {category.name === "all" ? "All" : category.name}
                  {category.count > 0 && ` (${category.count})`}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Photo Packs Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-32 bg-muted rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : packs.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center h-64">
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-2">No photo packs found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search terms or category filter
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packs.map((pack) => (
              <Card key={pack.id} className="group hover:shadow-lg transition-shadow">
                {pack.isPremium && (
                  <Badge className="absolute top-4 right-4 bg-gradient-to-r from-purple-600 to-blue-600 z-10">
                    <Crown className="w-3 h-3 mr-1" />
                    Premium
                  </Badge>
                )}
                
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{pack.name}</CardTitle>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                      <span className="text-sm text-muted-foreground">{pack.popularityScore}</span>
                    </div>
                  </div>
                  <CardDescription>{pack.description}</CardDescription>
                </CardHeader>
                
                <CardContent>
                  {pack.previewImageUrl && (
                    <img
                      src={pack.previewImageUrl}
                      alt={pack.name}
                      className="w-full h-32 object-cover rounded-lg mb-4"
                    />
                  )}
                  
                  <div className="flex flex-wrap gap-1 mb-4">
                    {pack.styleKeywords.slice(0, 3).map((keyword, index) => (
                      <Badge key={`${keyword}-${index}`} variant="secondary" className="text-xs">
                        {keyword}
                      </Badge>
                    ))}
                    {pack.styleKeywords.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{pack.styleKeywords.length - 3}
                      </Badge>
                    )}
                  </div>
                  
                  {pack._count && (
                    <p className="text-xs text-muted-foreground">
                      {pack._count.generations} generations
                    </p>
                  )}
                </CardContent>
                
                <CardFooter>
                  <Button 
                    onClick={() => generateWithPack(pack)}
                    disabled={!uploadedImage || isGenerating || !user}
                    className="w-full"
                    variant="default"
                  >
                    {isGenerating ? (
                      "Generating..."
                    ) : !user ? (
                      "Sign In Required"
                    ) : !uploadedImage ? (
                      "Upload Photo First"
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Generate Style
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {/* Feature Info */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="text-center p-6">
            <Sparkles className="w-8 h-8 text-purple-600 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">AI-Powered Styles</h3>
            <p className="text-sm text-muted-foreground">
              Professional-grade style transfers powered by advanced AI
            </p>
          </Card>
          
          <Card className="text-center p-6">
            <Crown className="w-8 h-8 text-purple-600 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Premium Packs</h3>
            <p className="text-sm text-muted-foreground">
              Exclusive high-quality styles for premium subscribers
            </p>
          </Card>
          
          <Card className="text-center p-6">
            <Camera className="w-8 h-8 text-purple-600 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Easy to Use</h3>
            <p className="text-sm text-muted-foreground">
              Upload your photo, choose a style, and get instant results
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};