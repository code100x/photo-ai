"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { useToast } from "../hooks/use-toast";
import { useAuth } from "../hooks/useAuth";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Image as ImageIcon,
  Video,
  Heart,
  Zap,
  Calendar,
  DollarSign,
  Activity,
  Award,
  Target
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
      generations: number;
    };
  }>;
}

export const AnalyticsDashboard = () => {
  const { user, getToken } = useAuth();
  const { toast } = useToast();
  
  const [userAnalytics, setUserAnalytics] = useState<AnalyticsData | null>(null);
  const [systemAnalytics, setSystemAnalytics] = useState<SystemAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState("30d");
  const [activeTab, setActiveTab] = useState("personal");

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [user, selectedPeriod]);

  const fetchAnalytics = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const token = await getToken();

      // Fetch user analytics
      const userRes = await fetch(`${BACKEND_URL}/api/analytics/user?period=${selectedPeriod}`, {
        headers: { 'Authorization': `Bearer ${token}` }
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
      }

      // Try to fetch system analytics (may fail if not admin)
      try {
        const systemRes = await fetch(`${BACKEND_URL}/api/analytics/system?period=${selectedPeriod}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (systemRes.ok) {
          const systemData = await systemRes.json();
          setSystemAnalytics(systemData);
        }
      } catch (error) {
        // User is not admin, ignore system analytics
        console.log('System analytics not available (user is not admin)');
      }

    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast({
        title: "Error",
        description: "Failed to load analytics data",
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
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  selectedPeriod === period
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80'
                }`}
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
            {loading ? (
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
            ) : userAnalytics && (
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
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {Object.entries(userAnalytics.projectsByType).map(([type, count]) => (
                        <div key={type} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-2">
                            {getProjectTypeIcon(type)}
                            <span className="text-sm font-medium">{getProjectTypeLabel(type)}</span>
                          </div>
                          <Badge variant="secondary">{count}</Badge>
                        </div>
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
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {systemAnalytics.popularPhotoPacks.slice(0, 5).map((pack, index) => (
                        <div key={pack.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="w-8 h-6 flex items-center justify-center">
                              #{index + 1}
                            </Badge>
                            <div>
                              <div className="font-medium">{pack.name}</div>
                              <div className="text-xs text-muted-foreground">{pack.category}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">{pack._count.generations} uses</div>
                            <div className="text-xs text-muted-foreground">Score: {pack.popularityScore}</div>
                          </div>
                        </div>
                      ))}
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