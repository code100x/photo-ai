"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Separator } from "./ui/separator";
import { Camera, Briefcase, Users, Heart, Star, Filter, Search } from "lucide-react";
import { motion } from "framer-motion";

interface ProfessionalTemplate {
  id: string;
  title: string;
  category: string;
  description: string;
  preview: string;
  tags: string[];
  isPremium: boolean;
}

const TEMPLATE_CATEGORIES = [
  "All",
  "Business Headshots", 
  "LinkedIn Profiles",
  "Dating Photos",
  "Social Media",
  "Corporate",
  "Casual Professional",
  "Creative Industry"
];

const PROFESSIONAL_TEMPLATES: ProfessionalTemplate[] = [
  {
    id: "business-formal-1",
    title: "Executive Headshot",
    category: "Business Headshots",
    description: "Professional formal business portrait with neutral background",
    preview: "/templates/business-formal.jpg",
    tags: ["formal", "business", "neutral", "executive"],
    isPremium: true
  },
  {
    id: "linkedin-casual-1", 
    title: "LinkedIn Professional",
    category: "LinkedIn Profiles",
    description: "Modern professional look perfect for LinkedIn profiles",
    preview: "/templates/linkedin-casual.jpg",
    tags: ["linkedin", "professional", "modern", "approachable"],
    isPremium: false
  },
  {
    id: "dating-casual-1",
    title: "Casual Dating Look",
    category: "Dating Photos",
    description: "Warm and approachable dating profile photo",
    preview: "/templates/dating-casual.jpg", 
    tags: ["dating", "casual", "warm", "approachable"],
    isPremium: false
  },
  {
    id: "social-lifestyle-1",
    title: "Social Media Lifestyle",
    category: "Social Media",
    description: "Instagram-ready lifestyle photo with natural lighting",
    preview: "/templates/social-lifestyle.jpg",
    tags: ["instagram", "lifestyle", "natural", "social"],
    isPremium: true
  },
  {
    id: "corporate-team-1",
    title: "Corporate Team Member",
    category: "Corporate",
    description: "Consistent corporate headshot for team pages",
    preview: "/templates/corporate-team.jpg",
    tags: ["corporate", "team", "consistent", "professional"],
    isPremium: false
  },
  {
    id: "creative-artistic-1",
    title: "Creative Professional",
    category: "Creative Industry", 
    description: "Artistic and creative professional portrait",
    preview: "/templates/creative-artistic.jpg",
    tags: ["creative", "artistic", "unique", "personality"],
    isPremium: true
  }
];

interface ProfessionalTemplatesProps {
  onSelectTemplate?: (template: ProfessionalTemplate) => void;
}

export function ProfessionalTemplates({ onSelectTemplate }: ProfessionalTemplatesProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [showPremiumOnly, setShowPremiumOnly] = useState(false);

  const filteredTemplates = PROFESSIONAL_TEMPLATES.filter(template => {
    const matchesCategory = selectedCategory === "All" || template.category === selectedCategory;
    const matchesSearch = template.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesPremium = !showPremiumOnly || template.isPremium;
    
    return matchesCategory && matchesSearch && matchesPremium;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Business Headshots": return <Briefcase className="w-4 h-4" />;
      case "LinkedIn Profiles": return <Users className="w-4 h-4" />;
      case "Dating Photos": return <Heart className="w-4 h-4" />;
      case "Corporate": return <Briefcase className="w-4 h-4" />;
      default: return <Camera className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
          Professional Photo Templates
        </h2>
        <p className="text-muted-foreground">
          Choose from our collection of professional photo styles inspired by industry leaders
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filter Templates
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search */}
          <div>
            <Label htmlFor="search">Search Templates</Label>
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Search by style, category, or tags..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <Label>Category</Label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TEMPLATE_CATEGORIES.map(category => (
                  <SelectItem key={category} value={category}>
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(category)}
                      {category}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Premium Filter */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="premium-only"
              checked={showPremiumOnly}
              onChange={(e) => setShowPremiumOnly(e.target.checked)}
              className="rounded"
            />
            <Label htmlFor="premium-only">Premium templates only</Label>
            <Badge variant="secondary" className="ml-2">
              <Star className="w-3 h-3 mr-1" />
              Premium
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template, index) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <Card className="group hover:shadow-lg transition-all duration-300 hover:scale-105">
              <CardContent className="p-0">
                {/* Template Preview */}
                <div className="relative aspect-[3/4] rounded-t-lg overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900">
                  <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <Camera className="w-12 h-12 mx-auto mb-2" />
                      <p className="text-sm">Preview Coming Soon</p>
                    </div>
                  </div>
                  
                  {/* Premium Badge */}
                  {template.isPremium && (
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-yellow-500 text-yellow-900">
                        <Star className="w-3 h-3 mr-1" />
                        Premium
                      </Badge>
                    </div>
                  )}

                  {/* Category Badge */}
                  <div className="absolute top-3 left-3">
                    <Badge variant="secondary" className="text-xs">
                      {getCategoryIcon(template.category)}
                      <span className="ml-1">{template.category}</span>
                    </Badge>
                  </div>
                </div>

                {/* Template Info */}
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="font-semibold text-lg">{template.title}</h3>
                    <p className="text-sm text-muted-foreground">{template.description}</p>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1">
                    {template.tags.map(tag => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  {/* Action Button */}
                  <Button 
                    className="w-full mt-4"
                    onClick={() => onSelectTemplate?.(template)}
                  >
                    Use This Template
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-64">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">No templates found</h3>
              <p className="text-muted-foreground">
                Try adjusting your filters or search terms.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
