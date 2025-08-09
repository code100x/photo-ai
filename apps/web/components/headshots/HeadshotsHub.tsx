"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Camera, Upload, Sparkles, Download } from "lucide-react";

export function HeadshotsHub() {
  const [activeTab, setActiveTab] = useState("generate");

  const templates = [
    { id: 1, name: "Professional", preview: "/placeholder-headshot.jpg", category: "Business" },
    { id: 2, name: "Creative", preview: "/placeholder-headshot.jpg", category: "Artistic" },
    { id: 3, name: "Casual", preview: "/placeholder-headshot.jpg", category: "Lifestyle" },
    { id: 4, name: "Corporate", preview: "/placeholder-headshot.jpg", category: "Business" },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">AI Headshots</h1>
        <p className="text-muted-foreground">
          Generate professional headshots with AI in minutes
        </p>
      </div>

      <div className="flex gap-4 mb-8">
        <Button
          variant={activeTab === "generate" ? "default" : "outline"}
          onClick={() => setActiveTab("generate")}
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Generate
        </Button>
        <Button
          variant={activeTab === "gallery" ? "default" : "outline"}
          onClick={() => setActiveTab("gallery")}
        >
          <Camera className="w-4 h-4 mr-2" />
          My Gallery
        </Button>
      </div>

      {activeTab === "generate" && (
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Upload Your Photo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground mb-4">
                  Upload a clear photo of your face for best results
                </p>
                <Button>
                  Choose File
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Choose Style</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {templates.map((template) => (
                  <div
                    key={template.id}
                    className="relative cursor-pointer rounded-lg border-2 border-transparent hover:border-primary transition-colors"
                  >
                    <div className="aspect-square bg-muted rounded-lg mb-2 flex items-center justify-center">
                      <Camera className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <div className="text-center">
                      <h3 className="font-medium">{template.name}</h3>
                      <Badge variant="secondary" className="mt-1">
                        {template.category}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-center">
            <Button size="lg">
              Generate Headshots
            </Button>
          </div>
        </div>
      )}

      {activeTab === "gallery" && (
        <div className="space-y-6">
          <div className="text-center py-12">
            <Camera className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-medium mb-2">No headshots yet</h3>
            <p className="text-muted-foreground mb-4">
              Generate your first AI headshot to see it here
            </p>
            <Button onClick={() => setActiveTab("generate")}>
              Start Creating
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}