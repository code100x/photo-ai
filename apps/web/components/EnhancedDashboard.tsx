"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import { useToast } from "../hooks/use-toast";
import { useAuth } from "../hooks/useAuth";
import { 
  Heart, 
  Search, 
  Download, 
  Trash2, 
  Calendar, 
  BarChart3,
  Image as ImageIcon,
  Video,
  Palette,
  Camera
} from "lucide-react";
import { format } from "date-fns";
import { BACKEND_URL } from "@/app/config";

interface UserProject {
  id: string;
  title: string;
  type: 'photo_enhancement' | 'photo_pack' | 'video_generation' | 'canvas_edit';
  originalImageUrl?: string;
  resultImageUrl?: string;
  resultVideoUrl?: string;
  settings: Record<string, unknown>;
  metadata: Record<string, unknown>;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ProjectStats {
  totalProjects: number;
  favoriteProjects: number;
  recentProjects: number;
  projectsByType: Record<string, number>;
}

export const EnhancedDashboard = () => {
  const { user, getToken } = useAuth();
  const { toast } = useToast();
  
  const [projects, setProjects] = useState<UserProject[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<UserProject[]>([]);
  const [stats, setStats] = useState<ProjectStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [showFavorites, setShowFavorites] = useState(false);

  const fetchProjects = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const token = await getToken();
      
      const [projectsRes, statsRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/projects?type=${activeTab}&search=${searchTerm}&favorites=${showFavorites}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${BACKEND_URL}/api/projects/stats`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (projectsRes.ok) {
        const projectsData = await projectsRes.json();
        const projectsWithThumbnails = await Promise.all(
          (projectsData.projects || []).map(async (project: UserProject) => {
            let thumbnailUrl = project.resultImageUrl;
            let originalUrl = project.originalImageUrl;
            let videoUrl = project.resultVideoUrl;

            if (project.resultImageUrl) {
              try {
                const thumbResponse = await fetch(`${BACKEND_URL}/api/files/download/${encodeURIComponent(project.resultImageUrl)}`, {
                  headers: { 'Authorization': `Bearer ${token}` }
                });
                if (thumbResponse.ok) {
                  const thumbData = await thumbResponse.json();
                  thumbnailUrl = thumbData.downloadUrl;
                }
              } catch (error) {
                console.error(`Failed to get thumbnail for ${project.title}`, error);
              }
            }

            if (project.originalImageUrl) {
              try {
                const thumbResponse = await fetch(`${BACKEND_URL}/api/files/download/${encodeURIComponent(project.originalImageUrl)}`, {
                  headers: { 'Authorization': `Bearer ${token}` }
                });
                if (thumbResponse.ok) {
                  const thumbData = await thumbResponse.json();
                  originalUrl = thumbData.downloadUrl;
                }
              } catch (error) {
                console.error(`Failed to get original image for ${project.title}`, error);
              }
            }

            if (project.resultVideoUrl) {
              try {
                const videoResponse = await fetch(`${BACKEND_URL}/api/files/download/${encodeURIComponent(project.resultVideoUrl)}`, {
                  headers: { 'Authorization': `Bearer ${token}` }
                });
                if (videoResponse.ok) {
                  const videoData = await videoResponse.json();
                  videoUrl = videoData.downloadUrl;
                }
              } catch (error) {
                console.error(`Failed to get video for ${project.title}`, error);
              }
            }

            return { ...project, resultImageUrl: thumbnailUrl, originalImageUrl: originalUrl, resultVideoUrl: videoUrl };
          })
        );
        setProjects(projectsWithThumbnails);
      }

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

    } catch (error) {
      console.error('Error fetching projects:', error);
      toast({
        title: "Error",
        description: "Failed to load projects",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [user, activeTab, searchTerm, showFavorites, toast, getToken]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const toggleFavorite = async (projectId: string, currentFavorite: boolean) => {
    if (!user) return;

    try {
      const token = await getToken();
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isFavorite: !currentFavorite })
      });

      if (response.ok) {
        setProjects(prev => prev.map(project =>
          project.id === projectId
            ? { ...project, isFavorite: !currentFavorite }
            : project
        ));
        toast({
          title: currentFavorite ? 'Removed from favorites' : 'Added to favorites',
          description: "Project updated successfully",
        });
      }
    } catch (error) {
      console.error('Error updating favorite:', error);
      toast({
        title: "Error",
        description: "Failed to update favorite",
        variant: "destructive",
      });
    }
  };

  const deleteProject = async (projectId: string) => {
    if (!user) return;
    
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
      const token = await getToken();
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setProjects(prev => prev.filter(project => project.id !== projectId));
        toast({
          title: "Project deleted",
          description: "Project has been removed successfully",
        });
      }
    } catch (error) {
      console.error('Error deleting project:', error);
      toast({
        title: "Error",
        description: "Failed to delete project",
        variant: "destructive",
      });
    }
  };

  const downloadResult = (url: string, title: string, isVideo = false) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title}.${isVideo ? 'mp4' : 'jpg'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'photo_enhancement': return 'Photo Enhancement';
      case 'photo_pack': return 'Style Pack';
      case 'video_generation': return 'Video Generation';
      case 'canvas_edit': return 'Canvas Edit';
      default: return type;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'photo_enhancement': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'photo_pack': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'video_generation': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'canvas_edit': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'photo_enhancement': return <ImageIcon className="w-4 h-4" />;
      case 'photo_pack': return <Palette className="w-4 h-4" />;
      case 'video_generation': return <Video className="w-4 h-4" />;
      case 'canvas_edit': return <Camera className="w-4 h-4" />;
      default: return <ImageIcon className="w-4 h-4" />;
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in to view your dashboard</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Your Dashboard</h1>
          <p className="text-muted-foreground">Manage and view all your AI-generated projects</p>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Projects</p>
                    <p className="text-2xl font-bold">{stats.totalProjects}</p>
                  </div>
                  <BarChart3 className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Favorites</p>
                    <p className="text-2xl font-bold">{stats.favoriteProjects}</p>
                  </div>
                  <Heart className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">This Week</p>
                    <p className="text-2xl font-bold">{stats.recentProjects}</p>
                  </div>
                  <Calendar className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Videos</p>
                    <p className="text-2xl font-bold">{stats.projectsByType.video_generation || 0}</p>
                  </div>
                  <Video className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Search and Filters */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Button
            variant={showFavorites ? "default" : "outline"}
            onClick={() => setShowFavorites(!showFavorites)}
            className="flex items-center gap-2"
          >
            <Heart className={`w-4 h-4 ${showFavorites ? 'fill-current' : ''}`} />
            Favorites Only
          </Button>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList>
            <TabsTrigger value="all">All Projects</TabsTrigger>
            <TabsTrigger value="photo_enhancement">Photo Enhancement</TabsTrigger>
            <TabsTrigger value="photo_pack">Style Packs</TabsTrigger>
            <TabsTrigger value="video_generation">Video Generation</TabsTrigger>
            <TabsTrigger value="canvas_edit">Canvas Edits</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Projects Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-48 bg-muted rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center h-64">
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-2">No projects found</h3>
                <p className="text-muted-foreground">
                  {searchTerm || showFavorites ? 'Try adjusting your search terms' : 'Start creating your first AI project!'}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card key={project.id} className="group hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg line-clamp-1 flex items-center gap-2">
                        {getTypeIcon(project.type)}
                        {project.title}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={getTypeColor(project.type)}>
                          {getTypeLabel(project.type)}
                        </Badge>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(project.createdAt), 'MMM d, yyyy')}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleFavorite(project.id, project.isFavorite)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Heart 
                        className={`w-4 h-4 ${project.isFavorite ? 'fill-red-500 text-red-500' : ''}`} 
                      />
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Media Preview */}
                  {project.resultVideoUrl ? (
                    <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                      <video
                        src={project.resultVideoUrl}
                        className="w-full h-full object-cover"
                        controls
                        onError={(e) => {
                          console.error('Video playback error:', project.resultVideoUrl);
                          e.currentTarget.style.display = 'none';
                          const errorDiv = e.currentTarget.nextElementSibling as HTMLElement;
                          if (errorDiv && errorDiv.classList.contains('video-error')) {
                            errorDiv.style.display = 'flex';
                          }
                        }}
                      />
                      <div className="video-error hidden w-full h-full items-center justify-center text-muted-foreground">
                        <div className="text-center">
                          <Video className="w-8 h-8 mx-auto mb-2" />
                          <p className="text-sm">Video unavailable</p>
                        </div>
                      </div>
                    </div>
                  ) : (project.resultImageUrl || project.originalImageUrl) ? (
                    <div className="aspect-square rounded-lg overflow-hidden bg-muted">
                      <img
                        src={project.resultImageUrl || project.originalImageUrl}
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="aspect-square rounded-lg bg-muted flex items-center justify-center">
                      {getTypeIcon(project.type)}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    {(project.resultImageUrl || project.resultVideoUrl) && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadResult(
                          project.resultImageUrl || project.resultVideoUrl!,
                          project.title,
                          !!project.resultVideoUrl
                        )}
                        className="flex-1"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>
                    )}
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteProject(project.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};