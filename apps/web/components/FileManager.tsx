"use client";

import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { useToast } from "../hooks/use-toast";
import { useAuth } from "../hooks/useAuth";
import { 
  Folder, 
  File, 
  Upload, 
  Download, 
  Trash2, 
  Search,
  FolderPlus,
  ArrowLeft,
  MoreVertical,
  Image as ImageIcon,
  Video,
  FileText,
  Archive
} from "lucide-react";
import { BACKEND_URL } from "@/app/config";

interface FileItem {
  type: 'file' | 'folder';
  name: string;
  path: string;
  size: number;
  lastModified: string | null;
  key?: string;
  thumbnailUrl?: string;
}

export const FileManager = () => {
  const { user, getToken } = useAuth();
  const { toast } = useToast();
  
  const [items, setItems] = useState<FileItem[]>([]);
  const [currentPath, setCurrentPath] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  useEffect(() => {
    if (user) {
      fetchFiles();
    }
  }, [user, currentPath]);

  const fetchFiles = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const token = await getToken();
      
      const response = await fetch(`${BACKEND_URL}/api/files?path=${encodeURIComponent(currentPath)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        const filesWithThumbnails = await Promise.all(
          (data.items || []).map(async (item: FileItem) => {
            if (item.type === 'file' && item.name.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
              try {
                const thumbResponse = await fetch(`${BACKEND_URL}/api/files/download/${encodeURIComponent(item.path)}`, {
                  headers: { 'Authorization': `Bearer ${token}` }
                });
                if (thumbResponse.ok) {
                  const thumbData = await thumbResponse.json();
                  return { ...item, thumbnailUrl: thumbData.downloadUrl };
                }
              } catch (error) {
                console.error(`Failed to get thumbnail for ${item.name}`, error);
              }
            }
            return item;
          })
        );
        setItems(filesWithThumbnails);
      } else {
        throw new Error('Failed to fetch files');
      }
    } catch (error) {
      console.error('Error fetching files:', error);
      toast({
        title: "Error",
        description: "Failed to load files",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const searchFiles = async () => {
    if (!user || !searchQuery.trim()) return;

    try {
      setIsSearching(true);
      const token = await getToken();
      
      const response = await fetch(`${BACKEND_URL}/api/files/search?query=${encodeURIComponent(searchQuery)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setItems(data.results || []);
      } else {
        throw new Error('Search failed');
      }
    } catch (error) {
      console.error('Error searching files:', error);
      toast({
        title: "Error",
        description: "Search failed",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const createFolder = async () => {
    const folderName = prompt('Enter folder name:');
    if (!folderName || !user) return;

    try {
      const token = await getToken();
      
      const response = await fetch(`${BACKEND_URL}/api/files/folder`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          path: currentPath,
          name: folderName
        })
      });

      if (response.ok) {
        toast({
          title: "Folder created",
          description: `Folder "${folderName}" created successfully`,
        });
        fetchFiles();
      } else {
        throw new Error('Failed to create folder');
      }
    } catch (error) {
      console.error('Error creating folder:', error);
      toast({
        title: "Error",
        description: "Failed to create folder",
        variant: "destructive",
      });
    }
  };

  const handleFileUpload = async (files: FileList) => {
    if (!user) return;

    const token = await getToken();

    for (const file of Array.from(files)) {
      try {
        // Get upload URL
        const urlResponse = await fetch(`${BACKEND_URL}/api/files/upload-url`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            fileName: file.name,
            path: currentPath,
            contentType: file.type
          })
        });

        if (!urlResponse.ok) {
          throw new Error('Failed to get upload URL');
        }

        const { uploadUrl } = await urlResponse.json();

        // Upload file with progress tracking
        const xhr = new XMLHttpRequest();
        
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const progress = (e.loaded / e.total) * 100;
            setUploadProgress(prev => ({ ...prev, [file.name]: progress }));
          }
        });

        xhr.addEventListener('load', () => {
          if (xhr.status === 200) {
            setUploadProgress(prev => {
              const newProgress = { ...prev };
              delete newProgress[file.name];
              return newProgress;
            });
            fetchFiles();
            toast({
              title: "Upload complete",
              description: `${file.name} uploaded successfully`,
            });
          }
        });

        xhr.addEventListener('error', () => {
          setUploadProgress(prev => {
            const newProgress = { ...prev };
            delete newProgress[file.name];
            return newProgress;
          });
          toast({
            title: "Upload failed",
            description: `Failed to upload ${file.name}`,
            variant: "destructive",
          });
        });

        xhr.open('PUT', uploadUrl);
        xhr.setRequestHeader('Content-Type', file.type);
        xhr.send(file);

      } catch (error) {
        console.error('Upload error:', error);
        toast({
          title: "Upload error",
          description: `Failed to upload ${file.name}`,
          variant: "destructive",
        });
      }
    }
  };

  const downloadFile = async (item: FileItem) => {
    if (!user || item.type === 'folder') return;

    try {
      const token = await getToken();
      
      const response = await fetch(`${BACKEND_URL}/api/files/download/${encodeURIComponent(item.path)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        window.open(data.downloadUrl, '_blank');
      } else {
        throw new Error('Failed to get download URL');
      }
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: "Error",
        description: "Failed to download file",
        variant: "destructive",
      });
    }
  };

  const deleteItem = async (item: FileItem) => {
    if (!user || !confirm(`Are you sure you want to delete "${item.name}"?`)) return;

    try {
      const token = await getToken();
      
      const response = await fetch(`${BACKEND_URL}/api/files/${encodeURIComponent(item.path)}?type=${item.type}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        toast({
          title: "Deleted",
          description: `${item.name} deleted successfully`,
        });
        fetchFiles();
      } else {
        throw new Error('Failed to delete item');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: "Error",
        description: "Failed to delete item",
        variant: "destructive",
      });
    }
  };

  const navigateToFolder = (folderPath: string) => {
    setCurrentPath(folderPath);
    setSearchQuery("");
  };

  const navigateUp = () => {
    const pathParts = currentPath.split('/').filter(Boolean);
    pathParts.pop();
    setCurrentPath(pathParts.join('/'));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (item: FileItem) => {
    if (item.type === 'folder') return <Folder className="w-5 h-5 text-blue-500" />;
    
    if (item.thumbnailUrl) {
      return <img src={item.thumbnailUrl} alt={item.name} className="w-5 h-5 object-cover rounded-sm" />;
    }

    const ext = item.name.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'webp':
        return <ImageIcon className="w-5 h-5 text-green-500" />;
      case 'mp4':
      case 'mov':
      case 'avi':
      case 'mkv':
        return <Video className="w-5 h-5 text-purple-500" />;
      case 'pdf':
      case 'doc':
      case 'docx':
      case 'txt':
        return <FileText className="w-5 h-5 text-red-500" />;
      case 'zip':
      case 'rar':
      case '7z':
        return <Archive className="w-5 h-5 text-orange-500" />;
      default:
        return <File className="w-5 h-5 text-gray-500" />;
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in to access file manager</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">File Manager</h1>
          <p className="text-muted-foreground">Manage your files and folders</p>
        </div>

        {/* Toolbar */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              {/* Navigation */}
              <div className="flex items-center gap-2">
                {currentPath && (
                  <Button variant="outline" size="sm" onClick={navigateUp}>
                    <ArrowLeft className="w-4 h-4" />
                  </Button>
                )}
                <div className="text-sm text-muted-foreground">
                  /{currentPath || 'Home'}
                </div>
              </div>

              {/* Search */}
              <div className="flex items-center gap-2 flex-1 max-w-md">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search files..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && searchFiles()}
                    className="pl-10"
                  />
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={searchFiles}
                  disabled={isSearching || !searchQuery.trim()}
                >
                  {isSearching ? 'Searching...' : 'Search'}
                </Button>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={createFolder}>
                  <FolderPlus className="w-4 h-4 mr-2" />
                  New Folder
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload
                </Button>
                <input
                  id="file-upload"
                  type="file"
                  multiple
                  onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                  className="hidden"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Upload Progress */}
        {Object.keys(uploadProgress).length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-sm">Uploading Files</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {Object.entries(uploadProgress).map(([fileName, progress]) => (
                <div key={fileName} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{fileName}</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* File List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Files and Folders</span>
              <Badge variant="secondary">{items.length} items</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 animate-pulse">
                    <div className="w-5 h-5 bg-muted rounded"></div>
                    <div className="h-4 bg-muted rounded w-1/3"></div>
                    <div className="h-4 bg-muted rounded w-16 ml-auto"></div>
                  </div>
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="text-center py-12">
                <Folder className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  {searchQuery ? 'No files found matching your search' : 'This folder is empty'}
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                {items.map((item) => (
                  <div
                    key={item.path}
                    className="flex items-center gap-3 p-3 rounded hover:bg-muted/50 cursor-pointer group"
                    onClick={() => item.type === 'folder' ? navigateToFolder(item.path) : undefined}
                  >
                    {/* Icon */}
                    <div className="flex-shrink-0">
                      {getFileIcon(item)}
                    </div>

                    {/* Name */}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{item.name}</div>
                      {item.lastModified && (
                        <div className="text-xs text-muted-foreground">
                          {new Date(item.lastModified).toLocaleDateString()}
                        </div>
                      )}
                    </div>

                    {/* Size */}
                    <div className="text-sm text-muted-foreground w-20 text-right">
                      {item.type === 'file' ? formatFileSize(item.size) : '—'}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.type === 'file' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadFile(item);
                          }}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteItem(item);
                        }}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))
              }
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};