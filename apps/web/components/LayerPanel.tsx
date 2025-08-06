"use client";

import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock,
  Copy,
  Trash2,
  ChevronUp,
  ChevronDown,
  MoreVertical,
  Image as ImageIcon,
  Type,
  Square,
  Filter
} from "lucide-react";
import { Layer, LayerManager } from "../lib/Layer";

interface LayerPanelProps {
  layerManager: LayerManager | null;
  onLayerChange?: () => void;
}

export const LayerPanel = ({ layerManager, onLayerChange }: LayerPanelProps) => {
  const [layers, setLayers] = useState<Layer[]>([]);
  const [activeLayerId, setActiveLayerId] = useState<string | null>(null);

  useEffect(() => {
    if (layerManager) {
      updateLayers();
    }
  }, [layerManager]);

  const updateLayers = () => {
    if (!layerManager) return;
    
    const allLayers = layerManager.getAllLayers();
    const activeLayer = layerManager.getActiveLayer();
    
    setLayers(allLayers);
    setActiveLayerId(activeLayer?.id || null);
    
    if (onLayerChange) {
      onLayerChange();
    }
  };

  const toggleLayerVisibility = (layerId: string) => {
    if (!layerManager) return;
    
    const layer = layerManager.getLayerById(layerId);
    if (layer) {
      layerManager.updateLayer(layerId, { visible: !layer.visible });
      updateLayers();
    }
  };

  const toggleLayerLock = (layerId: string) => {
    if (!layerManager) return;
    
    const layer = layerManager.getLayerById(layerId);
    if (layer) {
      layerManager.updateLayer(layerId, { locked: !layer.locked });
      updateLayers();
    }
  };

  const selectLayer = (layerId: string) => {
    if (!layerManager) return;
    
    layerManager.setActiveLayer(layerId);
    setActiveLayerId(layerId);
  };

  const duplicateLayer = (layerId: string) => {
    if (!layerManager) return;
    
    layerManager.duplicateLayer(layerId);
    updateLayers();
  };

  const deleteLayer = (layerId: string) => {
    if (!layerManager) return;
    
    if (layers.length <= 1) {
      alert("Cannot delete the last layer");
      return;
    }
    
    layerManager.removeLayer(layerId);
    updateLayers();
  };

  const moveLayer = (layerId: string, direction: 'up' | 'down') => {
    if (!layerManager) return;
    
    layerManager.moveLayer(layerId, direction);
    updateLayers();
  };

  const getLayerIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <ImageIcon className="w-4 h-4" />;
      case 'text':
        return <Type className="w-4 h-4" />;
      case 'shape':
        return <Square className="w-4 h-4" />;
      case 'filter':
        return <Filter className="w-4 h-4" />;
      default:
        return <ImageIcon className="w-4 h-4" />;
    }
  };

  const getLayerTypeColor = (type: string) => {
    switch (type) {
      case 'image':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'text':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'shape':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'filter':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  if (!layerManager) {
    return (
      <Card className="w-64 h-96">
        <CardHeader>
          <CardTitle className="text-sm">Layers</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            No editor active
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-64 h-96 flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center justify-between">
          Layers
          <Badge variant="secondary" className="text-xs">
            {layers.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 overflow-hidden p-0">
        <div className="h-full overflow-y-auto">
          {layers.length === 0 ? (
            <div className="p-4 text-center">
              <p className="text-sm text-muted-foreground">No layers</p>
            </div>
          ) : (
            <div className="space-y-1 p-2">
              {[...layers].reverse().map((layer) => (
                <div
                  key={layer.id}
                  className={`group p-2 rounded cursor-pointer transition-colors ${
                    activeLayerId === layer.id
                      ? 'bg-primary/10 border border-primary/20'
                      : 'hover:bg-muted/50'
                  }`}
                  onClick={() => selectLayer(layer.id)}
                >
                  <div className="flex items-center gap-2">
                    {/* Layer Type Icon */}
                    <div className="flex-shrink-0">
                      {getLayerIcon(layer.type)}
                    </div>
                    
                    {/* Layer Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1 mb-1">
                        <span className="text-xs font-medium truncate">
                          {layer.name}
                        </span>
                        <Badge className={`text-xs ${getLayerTypeColor(layer.type)}`}>
                          {layer.type}
                        </Badge>
                      </div>
                      
                      {layer.opacity !== 100 && (
                        <div className="text-xs text-muted-foreground">
                          Opacity: {layer.opacity}%
                        </div>
                      )}
                    </div>
                    
                    {/* Layer Controls */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {/* Visibility Toggle */}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-6 h-6 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLayerVisibility(layer.id);
                        }}
                      >
                        {layer.visible ? (
                          <Eye className="w-3 h-3" />
                        ) : (
                          <EyeOff className="w-3 h-3 text-muted-foreground" />
                        )}
                      </Button>
                      
                      {/* Lock Toggle */}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-6 h-6 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLayerLock(layer.id);
                        }}
                      >
                        {layer.locked ? (
                          <Lock className="w-3 h-3 text-muted-foreground" />
                        ) : (
                          <Unlock className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                  
                  {/* Layer Actions (visible on active layer) */}
                  {activeLayerId === layer.id && (
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-6 h-6 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            moveLayer(layer.id, 'up');
                          }}
                          disabled={layers.indexOf(layer) === layers.length - 1}
                        >
                          <ChevronUp className="w-3 h-3" />
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-6 h-6 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            moveLayer(layer.id, 'down');
                          }}
                          disabled={layers.indexOf(layer) === 0}
                        >
                          <ChevronDown className="w-3 h-3" />
                        </Button>
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-6 h-6 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            duplicateLayer(layer.id);
                          }}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-6 h-6 p-0 text-destructive hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteLayer(layer.id);
                          }}
                          disabled={layers.length <= 1}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};