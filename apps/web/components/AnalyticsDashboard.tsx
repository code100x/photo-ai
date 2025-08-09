"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { useToast } from "../hooks/use-toast";
import { useAuth } from "../hooks/useAuth";
import { useRouter } from "next/navigation";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Image as ImageIcon,
  Video,
  Heart,
  Zap,
  DollarSign,
  Activity,
  Award,
  Target,
  ArrowRight
} from "lucide-react";
import { BACKEND_URL } from "@/app/config";

interface AnalyticsData {
  overview: {
    totalProjects: number;
    recentProjects: number;
    favoriteProjects: number;
    videosGenerated: number;
    imagesGenerated: number;
    modelsTrained: number;
    photoPackGenerations: number;
    currentCredits: number;
  };
  projectsByType: {
    photo_enhancement: number;
    photo_pack: number;
    video_generation: number;
    canvas_edit: number;
  };
  successRates: {
    videoGeneration: number;
    imageGeneration: number;
  };
  dailyActivity: Array<{
    date: string;
    count: number;
  }>;
  period: string;
}

interface SystemAnalytics {
  overview: {
    totalUsers: number;
    activeUsers: number;
    totalProjects: number;
    totalVideoJobs: number;
    totalOutputImages: number;
    totalModels: number;
    totalPhotoPackGenerations: number;
    totalCreditsUsed: number;
  };
  projectTypeDistribution: {
    photo_enhancement: number;
    photo_pack: number;
    video_generation: number;
    canvas_edit: number;
  };
  popularPhotoPacks: Array<{
    id: string;
    name: string;
    category: string;
    popularityScore: number;
    _count: {
      PhotoPackGeneration?: number;
      generations?: number;
    };
  }>;
}

export const AnalyticsDashboard = () => {
  const { user, getToken } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  
  const [userAnalytics, setUserAnalytics] = useState<AnalyticsData | null>(null);
  const [systemAnalytics, setSystemAnalytics] = useState<SystemAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState("30d");
  const [activeTab, setActiveTab] = useState("personal");

  useEffect(() => {
    if (user) {
      fetchAnalytics().catch((error) => {
        console.error('Error in fetchAnalytics:', error);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [user, selectedPeriod]);

  const fetchAnalytics = async () => {
    if (!user) {
      console.log('User not authenticated');
      return;
    }

    try {
      setLoading(true);
      const token = await getToken();

      if (!token) {
        console.error('No authentication token available');
        toast({
          title: "Authentication Error",
          description: "Please sign in to view analytics",
          variant: "destructive",
        });
        return;
      }

      // Fetch user analytics
      const userRes = await fetch(`${BACKEND_URL}/api/analytics/user?period=${selectedPeriod}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (userRes.ok) {
        const userData = await userRes.json();
        // Parse count in dailyActivity from string to number
        if (userData.dailyActivity) {
          userData.dailyActivity.forEach((d: any) => {
            d.count = parseInt(d.count, 10);
          });
        }
        setUserAnalytics(userData);
      } else {
        const errorData = await userRes.text();
        console.error('User analytics fetch failed:', userRes.status, errorData);
        if (userRes.status === 401) {
          toast({
            title: "Authentication Error",
            description: "Please refresh the page and sign in again",
            variant: "destructive",
          });
        }
      }

      // Try to fetch system analytics (may fail if not admin)
      try {
        const systemRes = await fetch(`${BACKEND_URL}/api/analytics/system?period=${selectedPeriod}`, {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

      if (systemRes.ok) {
        const systemData = await systemRes.json();
        setSystemAnalytics(systemData);
      } else {
          console.log('System analytics not available:', systemRes.status);
        }
      } catch (error) {
        // User is not admin, ignore system analytics
        console.log('System analytics not available (user is not admin)', error);
      }

    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast({
        title: "Error",
        description: "Failed to load analytics data. Please try refreshing the page.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const getProjectTypeLabel = (type: string) => {
    switch (type) {
      case 'photo_enhancement': return 'Photo Enhancement';
      case 'photo_pack': return 'Style Packs';
      case 'video_generation': return 'Video Generation';
      case 'canvas_edit': return 'Canvas Editing';
      default: return type;
    }
  };

  const getProjectTypeIcon = (type: string) => {
    switch (type) {
      case 'photo_enhancement': return <ImageIcon className="w-4 h-4" />;
      case 'photo_pack': return <Award className="w-4 h-4" />;
      case 'video_generation': return <Video className="w-4 h-4" />;
      case 'canvas_edit': return <Target className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getProjectTypeRoute = (type: string) => {
    switch (type) {
      case 'photo_enhancement': return '/dashboard'; // Main photo editing
      case 'photo_pack': return '/gallery'; // Photo packs/style gallery
      case 'video_generation': return '/text-to-video'; // Text to video page
      case 'canvas_edit': return '/creator'; // Canvas/template creator
      default: return '/dashboard';
    }
  };

  const handleProjectTypeClick = (type: string, count: number) => {
    if (count === 0) {
      // If no projects of this type, show a message and navigate to create
      toast({
        title: `No ${getProjectTypeLabel(type)} projects yet`,
        description: `Click to start your first ${getProjectTypeLabel(type).toLowerCase()} project`,
      });
    } else {
      toast({
        title: `View ${getProjectTypeLabel(type)} projects`,
        description: `You have ${count} ${getProjectTypeLabel(type).toLowerCase()} projects`,
      });
    }
    
    router.push(getProjectTypeRoute(type));
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in to view analytics</h1>
        </div>
      </div>
    );
  }

  
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Analytics Dashboard</h1>
          <p className="text-muted-foreground">Track your usage and performance metrics</p>
          
        </div>

        {/* Period Selector */}
        <div className="mb-6">
          <div className="flex gap-2">
            {['7d', '30d', '90d', '1y'].map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                disabled={loading}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  selectedPeriod === period
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80'
                }`}
                style={{ zIndex: 1 }}
              >
                {period === '7d' && 'Last 7 days'}
                {period === '30d' && 'Last 30 days'}
                {period === '90d' && 'Last 90 days'}
                {period === '1y' && 'Last year'}
              </button>
            ))}
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="personal">Personal Analytics</TabsTrigger>
            {systemAnalytics && (
              <TabsTrigger value="system">System Analytics</TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="personal" className="space-y-6">
            
            {loading && !userAnalytics ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader className="pb-2">
                      <div className="h-4 bg-muted rounded w-1/2"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="h-8 bg-muted rounded w-1/3"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : userAnalytics ? (
              <>
                {/* Overview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-blue-500" />
                        Total Projects
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{formatNumber(userAnalytics.overview.totalProjects)}</div>
                      <div className="text-xs text-muted-foreground">
                        {userAnalytics.overview.recentProjects} in selected period
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Heart className="w-4 h-4 text-red-500" />
                        Favorites
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{formatNumber(userAnalytics.overview.favoriteProjects)}</div>
                      <div className="text-xs text-muted-foreground">
                        {userAnalytics.overview.totalProjects > 0 
                          ? Math.round((userAnalytics.overview.favoriteProjects / userAnalytics.overview.totalProjects) * 100)
                          : 0}% of total projects
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Video className="w-4 h-4 text-green-500" />
                        Videos Generated
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{formatNumber(userAnalytics.overview.videosGenerated)}</div>
                      <div className="text-xs text-muted-foreground">
                        {userAnalytics.successRates.videoGeneration}% success rate
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Zap className="w-4 h-4 text-yellow-500" />
                        Credits Available
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{formatNumber(userAnalytics.overview.currentCredits)}</div>
                      <div className="text-xs text-muted-foreground">
                        Current balance
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Additional Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-purple-500" />
                        Images Generated
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{formatNumber(userAnalytics.overview.imagesGenerated)}</div>
                      <div className="text-xs text-muted-foreground">
                        {userAnalytics.successRates.imageGeneration}% success rate
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Award className="w-4 h-4 text-orange-500" />
                        Models Trained
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{formatNumber(userAnalytics.overview.modelsTrained)}</div>
                      <div className="text-xs text-muted-foreground">
                        Custom AI models
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Target className="w-4 h-4 text-pink-500" />
                        Style Pack Uses
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{formatNumber(userAnalytics.overview.photoPackGenerations)}</div>
                      <div className="text-xs text-muted-foreground">
                        Photo pack generations
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-cyan-500" />
                        Recent Activity
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{formatNumber(userAnalytics.overview.recentProjects)}</div>
                      <div className="text-xs text-muted-foreground">
                        Projects in {selectedPeriod}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Project Type Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5" />
                      Projects by Type
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Click any category to navigate to that section
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {Object.entries(userAnalytics.projectsByType).map(([type, count]) => (
                        <Button
                          key={type}
                          variant="outline"
                          className="flex items-center justify-between p-4 h-auto hover:bg-muted/50 transition-colors cursor-pointer group"
                          onClick={() => handleProjectTypeClick(type, count)}
                        >
                          <div className="flex items-center gap-2">
                            {getProjectTypeIcon(type)}
                            <span className="text-sm font-medium">{getProjectTypeLabel(type)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary">{count}</Badge>
                            <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Daily Activity Chart */}
                {userAnalytics.dailyActivity.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Activity className="w-5 h-5" />
                        Daily Activity
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {userAnalytics.dailyActivity.slice(-10).map((day) => (
                          <div key={day.date} className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">
                              {new Date(day.date).toLocaleDateString()}
                            </span>
                            <div className="flex items-center gap-2">
                              <div 
                                className="bg-primary/20 h-2 rounded"
                                style={{ 
                                  width: `${Math.max((day.count / Math.max(...userAnalytics.dailyActivity.map(d => d.count))) * 100, 10)}px` 
                                }}
                              />
                              <span className="text-sm font-medium w-8">{day.count}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <div className="text-muted-foreground mb-4">
                  {loading ? 'Loading analytics...' : 'No analytics data available'}
                </div>
                {!loading && (
                  <button
                    onClick={fetchAnalytics}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="system" className="space-y-6">
            {systemAnalytics && (
              <>
                {/* System Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-500" />
                        Total Users
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{formatNumber(systemAnalytics.overview.totalUsers)}</div>
                      <div className="text-xs text-muted-foreground">
                        {systemAnalytics.overview.activeUsers} active in period
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-green-500" />
                        Total Projects
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{formatNumber(systemAnalytics.overview.totalProjects)}</div>
                      <div className="text-xs text-muted-foreground">
                        All user projects
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Video className="w-4 h-4 text-purple-500" />
                        Videos Generated
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{formatNumber(systemAnalytics.overview.totalVideoJobs)}</div>
                      <div className="text-xs text-muted-foreground">
                        System-wide videos
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-yellow-500" />
                        Credits Used
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{formatNumber(systemAnalytics.overview.totalCreditsUsed)}</div>
                      <div className="text-xs text-muted-foreground">
                        Total credits consumed
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Popular Photo Packs */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Award className="w-5 h-5" />
                      Popular Photo Packs
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Click any pack to try it yourself
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {systemAnalytics.popularPhotoPacks && systemAnalytics.popularPhotoPacks.length > 0 ? (
                        systemAnalytics.popularPhotoPacks.slice(0, 5).map((pack, index) => (
                          <Button
                            key={pack.id}
                            variant="outline"
                            className="flex items-center justify-between p-3 h-auto hover:bg-muted/50 transition-colors cursor-pointer group"
                            onClick={() => {
                              toast({
                                title: `Try ${pack.name}`,
                                description: `Navigate to photo packs to use this popular ${pack.category.toLowerCase()} pack`,
                              });
                              router.push(`/gallery?search=${encodeURIComponent(pack.name)}`);
                            }}
                          >
                            <div className="flex items-center gap-3">
                              <Badge variant="outline" className="w-8 h-6 flex items-center justify-center">
                                #{index + 1}
                              </Badge>
                              <div className="text-left">
                                <div className="font-medium">{pack.name}</div>
                                <div className="text-xs text-muted-foreground">{pack.category}</div>
                              </div>
                            </div>
                            <div className="text-right flex items-center gap-2">
                              <div>
                                <div className="font-medium">{(pack._count?.PhotoPackGeneration || pack._count?.generations || 0)} uses</div>
                                <div className="text-xs text-muted-foreground">Score: {pack.popularityScore}</div>
                              </div>
                              <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </Button>
                        ))
                      ) : (
                        <div className="text-center py-6 text-muted-foreground">
                          <div>No photo pack usage data available</div>
                          <div className="text-xs mt-1">Photo packs will appear here once users start generating with them</div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};