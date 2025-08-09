"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Separator } from "./ui/separator";
import { User, Camera, Briefcase, Eye, Users, Palette } from "lucide-react";
import { motion } from "framer-motion";

export interface ProfessionalProfile {
  // Personal Details
  name: string;
  email: string;
  age: string;
  gender: string;
  height: string;
  
  // Physical Characteristics
  eyeColor: string;
  hairColor: string;
  skinTone: string;
  bodyType: string;
  ethnicity: string;
  
  // Professional Details  
  industry: string;
  jobTitle: string;
  experienceLevel: string;
  dresscode: string;
  
  // Photo Preferences
  photoStyle: string;
  backgroundPreference: string;
  lightingPreference: string;
  posePreference: string;
  
  // Accessories & Style
  glasses: boolean;
  facialHair: string;
  accessories: string[];
  clothingStyle: string[];
  
  // Additional Options
  hijab?: boolean;
  tattoos?: boolean;
  piercings?: boolean;
  
  // Special Requirements
  specialRequirements?: string;
  brandColors?: string[];
  logoPlacement?: string;
}

const initialProfile: ProfessionalProfile = {
  name: "",
  email: "",
  age: "",
  gender: "",
  height: "",
  eyeColor: "",
  hairColor: "",
  skinTone: "",
  bodyType: "",
  ethnicity: "",
  industry: "",
  jobTitle: "",
  experienceLevel: "",
  dresscode: "",
  photoStyle: "",
  backgroundPreference: "",
  lightingPreference: "",
  posePreference: "",
  glasses: false,
  facialHair: "",
  accessories: [],
  clothingStyle: [],
  specialRequirements: "",
  brandColors: [],
  logoPlacement: ""
};

interface ProfessionalProfileBuilderProps {
  onProfileComplete: (profile: ProfessionalProfile) => void;
  initialData?: Partial<ProfessionalProfile>;
}

export function ProfessionalProfileBuilder({ onProfileComplete, initialData }: ProfessionalProfileBuilderProps) {
  const [profile, setProfile] = useState<ProfessionalProfile>({
    ...initialProfile,
    ...initialData
  });
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;

  const updateProfile = (field: keyof ProfessionalProfile, value: any) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const toggleArrayValue = (field: keyof ProfessionalProfile, value: string) => {
    const currentArray = profile[field] as string[] || [];
    if (currentArray.includes(value)) {
      updateProfile(field, currentArray.filter(item => item !== value));
    } else {
      updateProfile(field, [...currentArray, value]);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={profile.name}
                    onChange={(e) => updateProfile("name", e.target.value)}
                    placeholder="Enter your full name"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profile.email}
                    onChange={(e) => updateProfile("email", e.target.value)}
                    placeholder="Enter your email"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Age Range</Label>
                  <Select value={profile.age} onValueChange={(value) => updateProfile("age", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select age range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="20-25 years">20-25 years</SelectItem>
                      <SelectItem value="26-30 years">26-30 years</SelectItem>
                      <SelectItem value="31-35 years">31-35 years</SelectItem>
                      <SelectItem value="36-40 years">36-40 years</SelectItem>
                      <SelectItem value="41-45 years">41-45 years</SelectItem>
                      <SelectItem value="46-50 years">46-50 years</SelectItem>
                      <SelectItem value="50+ years">50+ years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Gender</Label>
                  <Select value={profile.gender} onValueChange={(value) => updateProfile("gender", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="woman">Woman</SelectItem>
                      <SelectItem value="man">Man</SelectItem>
                      <SelectItem value="non-binary">Non-binary</SelectItem>
                      <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Height Range</Label>
                  <Select value={profile.height} onValueChange={(value) => updateProfile("height", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select height" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Below 160 cm">Below 160 cm</SelectItem>
                      <SelectItem value="160-170 cm">160-170 cm</SelectItem>
                      <SelectItem value="170-180 cm">170-180 cm</SelectItem>
                      <SelectItem value="180-190 cm">180-190 cm</SelectItem>
                      <SelectItem value="Above 190 cm">Above 190 cm</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 2:
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Physical Characteristics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Eye Color</Label>
                  <Select value={profile.eyeColor} onValueChange={(value) => updateProfile("eyeColor", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select eye color" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Brown">Brown</SelectItem>
                      <SelectItem value="Light brown">Light brown</SelectItem>
                      <SelectItem value="Hazel">Hazel</SelectItem>
                      <SelectItem value="Green">Green</SelectItem>
                      <SelectItem value="Blue">Blue</SelectItem>
                      <SelectItem value="Gray">Gray</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Hair Color</Label>
                  <Select value={profile.hairColor} onValueChange={(value) => updateProfile("hairColor", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select hair color" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Black">Black</SelectItem>
                      <SelectItem value="Dark brown">Dark brown</SelectItem>
                      <SelectItem value="Light brown">Light brown</SelectItem>
                      <SelectItem value="Blonde">Blonde</SelectItem>
                      <SelectItem value="Red">Red</SelectItem>
                      <SelectItem value="Gray">Gray</SelectItem>
                      <SelectItem value="White">White</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Skin Tone</Label>
                  <Select value={profile.skinTone} onValueChange={(value) => updateProfile("skinTone", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select skin tone" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Fair">Fair</SelectItem>
                      <SelectItem value="Light">Light</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Olive">Olive</SelectItem>
                      <SelectItem value="Dark">Dark</SelectItem>
                      <SelectItem value="Deep">Deep</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Body Type</Label>
                  <Select value={profile.bodyType} onValueChange={(value) => updateProfile("bodyType", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select body type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Ectomorph (slim)">Ectomorph (slim)</SelectItem>
                      <SelectItem value="Mesomorph (athletic)">Mesomorph (athletic)</SelectItem>
                      <SelectItem value="Endomorph (curvy)">Endomorph (curvy)</SelectItem>
                      <SelectItem value="Average">Average</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Glasses and Facial Hair */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="glasses"
                    checked={profile.glasses}
                    onChange={(e) => updateProfile("glasses", e.target.checked)}
                    className="rounded"
                  />
                  <Label htmlFor="glasses">Wears glasses</Label>
                </div>
                
                <div>
                  <Label>Facial Hair</Label>
                  <Select value={profile.facialHair} onValueChange={(value) => updateProfile("facialHair", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select facial hair style" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="None">None</SelectItem>
                      <SelectItem value="Mustache">Mustache</SelectItem>
                      <SelectItem value="Goatee">Goatee</SelectItem>
                      <SelectItem value="Full beard">Full beard</SelectItem>
                      <SelectItem value="Stubble">Stubble</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 3:
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="w-5 h-5" />
                Professional Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Industry</Label>
                  <Select value={profile.industry} onValueChange={(value) => updateProfile("industry", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your industry" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Technology">Technology</SelectItem>
                      <SelectItem value="Finance">Finance</SelectItem>
                      <SelectItem value="Healthcare">Healthcare</SelectItem>
                      <SelectItem value="Legal">Legal</SelectItem>
                      <SelectItem value="Marketing">Marketing</SelectItem>
                      <SelectItem value="Education">Education</SelectItem>
                      <SelectItem value="Consulting">Consulting</SelectItem>
                      <SelectItem value="Real Estate">Real Estate</SelectItem>
                      <SelectItem value="Creative">Creative</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Experience Level</Label>
                  <Select value={profile.experienceLevel} onValueChange={(value) => updateProfile("experienceLevel", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select experience level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Entry Level">Entry Level</SelectItem>
                      <SelectItem value="Mid Level">Mid Level</SelectItem>
                      <SelectItem value="Senior Level">Senior Level</SelectItem>
                      <SelectItem value="Executive">Executive</SelectItem>
                      <SelectItem value="C-Suite">C-Suite</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label htmlFor="jobTitle">Job Title</Label>
                <Input
                  id="jobTitle"
                  value={profile.jobTitle}
                  onChange={(e) => updateProfile("jobTitle", e.target.value)}
                  placeholder="e.g., Software Engineer, Marketing Manager"
                />
              </div>
              
              <div>
                <Label>Dress Code</Label>
                <Select value={profile.dresscode} onValueChange={(value) => updateProfile("dresscode", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select preferred dress code" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Formal Business">Formal Business</SelectItem>
                    <SelectItem value="Business Casual">Business Casual</SelectItem>
                    <SelectItem value="Smart Casual">Smart Casual</SelectItem>
                    <SelectItem value="Casual">Casual</SelectItem>
                    <SelectItem value="Creative">Creative</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        );

      case 4:
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="w-5 h-5" />
                Photo Style Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Photo Style</Label>
                  <Select value={profile.photoStyle} onValueChange={(value) => updateProfile("photoStyle", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select photo style" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Corporate Headshot">Corporate Headshot</SelectItem>
                      <SelectItem value="LinkedIn Professional">LinkedIn Professional</SelectItem>
                      <SelectItem value="Creative Portrait">Creative Portrait</SelectItem>
                      <SelectItem value="Environmental Portrait">Environmental Portrait</SelectItem>
                      <SelectItem value="Studio Portrait">Studio Portrait</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Background Preference</Label>
                  <Select value={profile.backgroundPreference} onValueChange={(value) => updateProfile("backgroundPreference", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select background" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="White/Neutral">White/Neutral</SelectItem>
                      <SelectItem value="Office Environment">Office Environment</SelectItem>
                      <SelectItem value="Urban/City">Urban/City</SelectItem>
                      <SelectItem value="Natural/Outdoor">Natural/Outdoor</SelectItem>
                      <SelectItem value="Abstract/Artistic">Abstract/Artistic</SelectItem>
                      <SelectItem value="Custom Brand">Custom Brand</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Lighting Preference</Label>
                  <Select value={profile.lightingPreference} onValueChange={(value) => updateProfile("lightingPreference", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select lighting style" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Soft Professional">Soft Professional</SelectItem>
                      <SelectItem value="Dramatic">Dramatic</SelectItem>
                      <SelectItem value="Natural Light">Natural Light</SelectItem>
                      <SelectItem value="Studio Lighting">Studio Lighting</SelectItem>
                      <SelectItem value="Warm Tone">Warm Tone</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Pose Preference</Label>
                  <Select value={profile.posePreference} onValueChange={(value) => updateProfile("posePreference", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select pose style" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Traditional Headshot">Traditional Headshot</SelectItem>
                      <SelectItem value="Confident Leader">Confident Leader</SelectItem>
                      <SelectItem value="Approachable">Approachable</SelectItem>
                      <SelectItem value="Creative/Dynamic">Creative/Dynamic</SelectItem>
                      <SelectItem value="Relaxed Professional">Relaxed Professional</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 5:
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5" />
                Final Details & Brand Requirements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="specialRequirements">Special Requirements (Optional)</Label>
                <Textarea
                  id="specialRequirements"
                  value={profile.specialRequirements}
                  onChange={(e) => updateProfile("specialRequirements", e.target.value)}
                  placeholder="Any specific requirements, brand guidelines, or special considerations..."
                  rows={3}
                />
              </div>
              
              <div>
                <Label>Logo Placement (Optional)</Label>
                <Select value={profile.logoPlacement} onValueChange={(value) => updateProfile("logoPlacement", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select logo placement" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="None">No Logo</SelectItem>
                    <SelectItem value="Bottom Right">Bottom Right</SelectItem>
                    <SelectItem value="Bottom Left">Bottom Left</SelectItem>
                    <SelectItem value="Top Right">Top Right</SelectItem>
                    <SelectItem value="Top Left">Top Left</SelectItem>
                    <SelectItem value="Watermark">Subtle Watermark</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Summary */}
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">Profile Summary</h4>
                <div className="text-sm space-y-1 text-muted-foreground">
                  <p><strong>Name:</strong> {profile.name || "Not specified"}</p>
                  <p><strong>Industry:</strong> {profile.industry || "Not specified"}</p>
                  <p><strong>Style:</strong> {profile.photoStyle || "Not specified"}</p>
                  <p><strong>Background:</strong> {profile.backgroundPreference || "Not specified"}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return profile.name && profile.email && profile.age && profile.gender;
      case 2:
        return profile.eyeColor && profile.hairColor && profile.bodyType;
      case 3:
        return profile.industry && profile.experienceLevel && profile.dresscode;
      case 4:
        return profile.photoStyle && profile.backgroundPreference && profile.lightingPreference;
      case 5:
        return true; // Optional step
      default:
        return false;
    }
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      onProfileComplete(profile);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
          Professional Profile Builder
        </h2>
        <p className="text-muted-foreground">
          Create your detailed profile for personalized professional photos
        </p>
      </div>

      {/* Progress Indicator */}
      <div className="flex items-center justify-between mb-8">
        {Array.from({ length: totalSteps }, (_, i) => (
          <div key={i} className="flex items-center">
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
              ${i + 1 <= currentStep ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}
            `}>
              {i + 1}
            </div>
            {i < totalSteps - 1 && (
              <div className={`
                w-16 h-0.5 ml-2
                ${i + 1 < currentStep ? 'bg-primary' : 'bg-muted'}
              `} />
            )}
          </div>
        ))}
      </div>

      {/* Current Step */}
      <motion.div
        key={currentStep}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.3 }}
      >
        {renderStep()}
      </motion.div>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={prevStep}
          disabled={currentStep === 1}
        >
          Previous
        </Button>
        
        <Button
          onClick={nextStep}
          disabled={!isStepValid()}
        >
          {currentStep === totalSteps ? "Create Profile" : "Next"}
        </Button>
      </div>
    </div>
  );
}
