"use client";

import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { useToast } from "../hooks/use-toast";
import { useAuth } from "../hooks/useAuth";
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Save,
  X,
  Crown,
  TrendingUp,
  Image as ImageIcon,
  Tag
} from "lucide-react";
import { BACKEND_URL } from "@/app/config";

interface PhotoPack {
  id: string;
  name: string;
  description: string;
  category: string;
  promptTemplate: string;
  styleKeywords: string[];
  previewImageUrl: string | null;
  isPremium: boolean;
  popularityScore: number;
  createdAt: string;
  updatedAt: string;
  _count?: {
    generations: number;
  };
}

interface PhotoPackFormData {
  name: string;
  description: string;
  category: string;
  promptTemplate: string;
  styleKeywords: string;
  previewImageUrl: string;
  isPremium: boolean;
}

const defaultFormData: PhotoPackFormData = {
  name: '',
  description: '',
  category: '',
  promptTemplate: '',
  styleKeywords: '',
  previewImageUrl: '',
  isPremium: false,
};

const categories = [
  'Professional',
  'Creative', 
  'Lifestyle',
  'Fashion',
  'Vintage',
  'Entertainment',
  'Social Media',
  'Art',
  'Nature',
  'Portrait'
];


export const AdminPhotoPackManagement = () => {
  const { user, getToken } = useAuth();
  const { toast } = useToast();
  
  const [photoPacks, setPhotoPacks] = useState<PhotoPack[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<PhotoPackFormData>(defaultFormData);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      fetchPhotoPacks();
    }
  }, [user]);

  const fetchPhotoPacks = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      const response = await fetch(`${BACKEND_URL}/api/photopacks?limit=100`);
      
      if (response.ok) {
        const data = await response.json();
        const packsWithThumbnails = (data.photoPacks || []).map((pack: PhotoPack) => {
          // If previewImageUrl is already a full URL (starts with http), try to extract filename for local use
          if (pack.previewImageUrl && pack.previewImageUrl.startsWith('http')) {
            // Extract filename from R2 URL and use local version
            const match = pack.previewImageUrl.match(/([^\/]+\.png)$/);
            if (match) {
              return {
                ...pack,
                previewImageUrl: `/${match[1]}`
              };
            }
            return pack;
          }
          // If it's a relative path starting with '/', use it as is (local public folder)
          if (pack.previewImageUrl && pack.previewImageUrl.startsWith('/')) {
            return pack;
          }
          // If it's just a filename, add leading slash for local public folder
          if (pack.previewImageUrl && !pack.previewImageUrl.startsWith('/')) {
            return {
              ...pack,
              previewImageUrl: `/${pack.previewImageUrl}`
            };
          }
          return pack;
        });
        setPhotoPacks(packsWithThumbnails);
      } else {
        throw new Error('Failed to fetch photo packs');
      }
      
    } catch (error) {
      console.error('Error fetching photo packs:', error);
      toast({
        title: "Error",
        description: "Failed to load photo packs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof PhotoPackFormData, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const startEdit = (pack?: PhotoPack) => {
    if (pack) {
      setEditingId(pack.id);
      setFormData({
        name: pack.name,
        description: pack.description,
        category: pack.category,
        promptTemplate: pack.promptTemplate,
        styleKeywords: pack.styleKeywords.join(', '),
        previewImageUrl: pack.previewImageUrl || '',
        isPremium: pack.isPremium,
      });
    } else {
      setEditingId(null);
      setFormData(defaultFormData);
    }
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData(defaultFormData);
  };

  const savePack = async () => {
    if (!user) return;

    // Validation
    if (!formData.name.trim() || !formData.description.trim() || !formData.category || !formData.promptTemplate.trim()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      setSaving(true);
      const token = await getToken();

      const requestData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        category: formData.category,
        promptTemplate: formData.promptTemplate.trim(),
        styleKeywords: formData.styleKeywords.split(',').map(k => k.trim()).filter(Boolean),
        previewImageUrl: formData.previewImageUrl.trim() || null,
        isPremium: formData.isPremium,
      };

      const url = editingId ? `/api/photopacks/${editingId}` : '/api/photopacks';
      const method = editingId ? 'PATCH' : 'POST';

      const response = await fetch(`${BACKEND_URL}${url}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestData)
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: `Photo pack ${editingId ? 'updated' : 'created'} successfully`,
        });
        cancelEdit();
        fetchPhotoPacks();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save photo pack');
      }
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save photo pack",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const deletePack = async (packId: string, packName: string) => {
    if (!user || !confirm(`Are you sure you want to delete "${packName}"?`)) return;

    try {
      const token = await getToken();
      
      const response = await fetch(`${BACKEND_URL}/api/photopacks/${packId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        toast({
          title: "Deleted",
          description: `Photo pack "${packName}" deleted successfully`,
        });
        fetchPhotoPacks();
      } else {
        throw new Error('Failed to delete photo pack');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: "Error",
        description: "Failed to delete photo pack",
        variant: "destructive",
      });
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in to access admin panel</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Photo Pack Management</h1>
          <p className="text-muted-foreground">Create and manage photo style packs</p>
        </div>

        <Tabs defaultValue="list" className="space-y-6">
          <TabsList>
            <TabsTrigger value="list">Photo Packs</TabsTrigger>
            <TabsTrigger value="create">Create New</TabsTrigger>
          </TabsList>

          <TabsContent value="list" className="space-y-6">
            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Packs</p>
                      <p className="text-2xl font-bold">{photoPacks.length}</p>
                    </div>
                    <ImageIcon className="w-8 h-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Premium Packs</p>
                      <p className="text-2xl font-bold">{photoPacks.filter(p => p.isPremium).length}</p>
                    </div>
                    <Crown className="w-8 h-8 text-yellow-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Categories</p>
                      <p className="text-2xl font-bold">{new Set(photoPacks.map(p => p.category)).size}</p>
                    </div>
                    <Tag className="w-8 h-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Uses</p>
                      <p className="text-2xl font-bold">
                        {photoPacks.reduce((sum, p) => sum + (p._count?.generations || 0), 0)}
                      </p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-purple-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Photo Packs List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>All Photo Packs</span>
                  <Button onClick={() => startEdit()}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create New Pack
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="flex items-center gap-4 p-4 border rounded-lg animate-pulse">
                        <div className="w-16 h-16 bg-muted rounded"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-muted rounded w-1/3"></div>
                          <div className="h-3 bg-muted rounded w-1/2"></div>
                        </div>
                        <div className="w-20 h-8 bg-muted rounded"></div>
                      </div>
                    ))}
                  </div>
                ) : photoPacks.length === 0 ? (
                  <div className="text-center py-12">
                    <ImageIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No photo packs created yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {photoPacks.map((pack) => (
                      <div key={pack.id} className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50">
                        {/* Preview */}
                        <div className="w-16 h-16 bg-muted rounded flex items-center justify-center overflow-hidden">
                          {pack.previewImageUrl ? (
                            <img 
                              src={pack.previewImageUrl} 
                              alt={pack.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                console.error(`Failed to load image for ${pack.name}:`, pack.previewImageUrl);
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          ) : (
                            <ImageIcon className="w-8 h-8 text-muted-foreground" />
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold">{pack.name}</h3>
                            {pack.isPremium && (
                              <Badge className="bg-gradient-to-r from-purple-600 to-blue-600">
                                <Crown className="w-3 h-3 mr-1" />
                                Premium
                              </Badge>
                            )}
                            <Badge variant="secondary">{pack.category}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2">{pack.description}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span>Score: {pack.popularityScore}</span>
                            <span>Uses: {pack._count?.generations || 0}</span>
                            <span>Keywords: {pack.styleKeywords.length}</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" onClick={() => startEdit(pack)}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => deletePack(pack.id, pack.name)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="create">
            <Card>
              <CardHeader>
                <CardTitle>Create New Photo Pack</CardTitle>
              </CardHeader>
              <CardContent>
                <Button onClick={() => startEdit()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Pack
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Edit/Create Modal */}
        {isEditing && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{editingId ? 'Edit Photo Pack' : 'Create New Photo Pack'}</span>
                  <Button variant="ghost" size="sm" onClick={cancelEdit}>
                    <X className="w-4 h-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Pack name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <select
                      id="category"
                      value={formData.category}
                      onChange={(e) => handleInputChange('category', e.target.value)}
                      className="w-full p-2 border rounded-md"
                    >
                      <option value="">Select category</option>
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Pack description"
                    className="min-h-[80px]"
                  />
                </div>

                <div>
                  <Label htmlFor="promptTemplate">Prompt Template *</Label>
                  <Textarea
                    id="promptTemplate"
                    value={formData.promptTemplate}
                    onChange={(e) => handleInputChange('promptTemplate', e.target.value)}
                    placeholder="AI prompt template for this style"
                    className="min-h-[100px]"
                  />
                </div>

                <div>
                  <Label htmlFor="styleKeywords">Style Keywords (comma-separated)</Label>
                  <Input
                    id="styleKeywords"
                    value={formData.styleKeywords}
                    onChange={(e) => handleInputChange('styleKeywords', e.target.value)}
                    placeholder="professional, portrait, studio, etc."
                  />
                </div>

                <div>
                  <Label htmlFor="previewImageUrl">Preview Image URL</Label>
                  <Input
                    id="previewImageUrl"
                    value={formData.previewImageUrl}
                    onChange={(e) => handleInputChange('previewImageUrl', e.target.value)}
                    placeholder="https://example.com/preview.jpg"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isPremium"
                    checked={formData.isPremium}
                    onChange={(e) => handleInputChange('isPremium', e.target.checked)}
                  />
                  <Label htmlFor="isPremium">Premium Pack</Label>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={cancelEdit}>
                    Cancel
                  </Button>
                  <Button onClick={savePack} disabled={saving}>
                    {saving ? (
                      'Saving...'
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        {editingId ? 'Update' : 'Create'}
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};