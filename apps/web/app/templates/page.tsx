"use client";

import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { TemplatesList } from "@/components/TemplatesList";
import { ProfessionalTemplates } from "@/components/ProfessionalTemplates";
import { ProfessionalProfileBuilder, ProfessionalProfile } from "@/components/ProfessionalProfileBuilder";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { User, FileText, Sparkles, Crown } from "lucide-react";
import { useRouter } from "next/navigation";

export default function TemplatesPage() {
  const { userId, isSignedIn } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("professional");
  const [showProfileBuilder, setShowProfileBuilder] = useState(false);

  if (!isSignedIn) {
    redirect("/");
  }

  const handleTemplateSelect = (template: any) => {
    // Navigate to creator with selected template
    router.push(`/creator?templateType=professional&templateId=${template.id}`);
  };

  const handleProfileComplete = (profile: ProfessionalProfile) => {
    console.log('Profile completed:', profile);
    // Save profile and redirect to photo generation
    setShowProfileBuilder(false);
    // Here you would typically save the profile and navigate to the next step
  };

  if (showProfileBuilder) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 min-h-screen">
        <ProfessionalProfileBuilder 
          onProfileComplete={handleProfileComplete}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-24 min-h-screen">
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
            Professional Templates & Tools
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Access professional photo templates, create custom designs, and build detailed profiles for personalized AI photos
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Sparkles className="w-5 h-5 text-primary" />
                Professional Templates
                <Badge className="bg-green-500 text-green-900">New</Badge>
              </CardTitle>
              <CardDescription>
                Industry-standard photo templates for LinkedIn, business headshots, and more
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 border-secondary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="w-5 h-5 text-secondary" />
                Profile Builder
                <Badge variant="secondary">Enhanced</Badge>
              </CardTitle>
              <CardDescription>
                Create detailed profiles with physical characteristics and preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => setShowProfileBuilder(true)}
                className="w-full mt-2"
                variant="outline"
              >
                Build Professional Profile
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="w-5 h-5" />
                My Custom Templates
              </CardTitle>
              <CardDescription>
                Your saved and custom-created design templates
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <Separator />

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="professional" className="flex items-center gap-2">
              <Crown className="w-4 h-4" />
              Professional Templates
            </TabsTrigger>
            <TabsTrigger value="custom" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              My Templates
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Profile Management
            </TabsTrigger>
          </TabsList>

          <TabsContent value="professional" className="mt-8">
            <ProfessionalTemplates onSelectTemplate={handleTemplateSelect} />
          </TabsContent>

          <TabsContent value="custom" className="mt-8">
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-bold mb-2">Your Custom Templates</h3>
                <p className="text-muted-foreground">
                  Manage and reuse your saved design templates.
                </p>
              </div>
              <TemplatesList />
            </div>
          </TabsContent>

          <TabsContent value="profile" className="mt-8">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Professional Profile Management
                  </CardTitle>
                  <CardDescription>
                    Create and manage your detailed professional profiles for personalized AI photo generation
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Button 
                      onClick={() => setShowProfileBuilder(true)}
                      className="w-full"
                      size="lg"
                    >
                      <User className="w-4 h-4 mr-2" />
                      Create New Professional Profile
                    </Button>
                    
                    <div className="text-sm text-muted-foreground bg-muted p-4 rounded-lg">
                      <h4 className="font-semibold mb-2">What's included in your profile:</h4>
                      <ul className="space-y-1 list-disc list-inside">
                        <li>Personal characteristics (age, height, eye color, etc.)</li>
                        <li>Professional details (industry, experience level, dress code)</li>
                        <li>Photo style preferences (lighting, background, poses)</li>
                        <li>Brand requirements and special considerations</li>
                        <li>AI model customization settings</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
