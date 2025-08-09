"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { RefreshCw, Edit, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { BACKEND_URL } from "@/app/config";
import axios from "axios";
import Link from "next/link";

interface UserTemplate {
  id: string;
  title: string;
  templateData: any; // JSON representation of Fabric.js canvas
  layers: any; // JSON representation of layers
  createdAt: string;
}

export function TemplatesList() {
  const { getToken } = useAuth();
  const [templates, setTemplates] = useState<UserTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      
      const response = await axios.get(`${BACKEND_URL}/api/templates?limit=50&offset=0`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data?.templates) {
        setTemplates(response.data.templates);
      }
    } catch (error) {
      console.error("Failed to fetch templates:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="aspect-video bg-muted rounded-lg mb-4"></div>
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Your Saved Templates</h2>
          <p className="text-muted-foreground">
            Manage and edit your custom design templates.
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchTemplates} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {templates.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-64">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">No templates yet</h3>
              <p className="text-muted-foreground">
                Create some templates to see them here!
              </p>
              <Link href="/creator">
                <Button className="mt-4">Create New Template</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template, index) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card className="group hover:shadow-lg transition-shadow">
                <CardContent className="p-4 space-y-4">
                  {/* Placeholder for template preview */}
                  <div className="aspect-video rounded-lg overflow-hidden bg-muted flex items-center justify-center text-muted-foreground">
                    Template Preview (Coming Soon)
                  </div>

                  {/* Title */}
                  <div>
                    <p className="text-lg font-medium line-clamp-2">
                      {template.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Created: {new Date(template.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Actions */}
                  <Link href={`/creator?templateId=${template.id}`}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Template
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}