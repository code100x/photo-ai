"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { useToast } from "../hooks/use-toast";
import { useAuth } from "@clerk/nextjs";
import { LayerPanel } from "./LayerPanel";
import { LayerManager } from "../lib/Layer";
import { 
  Download, 
  Upload, 
  RotateCcw, 
  RotateCw,
  ZoomIn,
  ZoomOut,
  Move,
  Square,
  Circle,
  Type,
  Palette,
  Save,
  Undo,
  Redo,
  Image as ImageIcon
} from "lucide-react";
import { BACKEND_URL } from "@/app/config";

interface TemplateCreatorProps {
  initialTemplate?: string; // This could be a JSON string of a Fabric.js canvas state
  onSave?: (templateData: string) => void;
}

import { useRouter } from "next/navigation";
import axios from "axios";

export const TemplateCreator = ({ initialTemplate, onSave }: TemplateCreatorProps) => {
  const { userId, getToken } = useAuth();
  const { toast } = useToast();

  const searchParams = useSearchParams();
  const router = useRouter();
  const templateId = searchParams.get('templateId');
  const [fetchedTemplateData, setFetchedTemplateData] = useState<string | undefined>(initialTemplate);

  useEffect(() => {
    const fetchTemplate = async () => {
      if (templateId) {
        try {
          const token = await getToken();
          const response = await axios.get(`${BACKEND_URL}/api/templates/${templateId}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (response.data?.template?.templateData) {
            setFetchedTemplateData(JSON.stringify(response.data.template.templateData));
          } else {
            toast({
              title: "Template not found",
              description: "The requested template could not be loaded.",
              variant: "destructive",
            });
            router.push("/templates"); // Redirect to templates list if not found
          }
        } catch (error) {
          console.error("Failed to fetch template:", error);
          toast({
            title: "Error loading template",
            description: "There was an error loading the template.",
            variant: "destructive",
          });
          router.push("/templates");
        }
      }
    };
    fetchTemplate();
  }, [templateId, getToken, toast, router]);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvas, setCanvas] = useState<any>(null);
  const [layerManager, setLayerManager] = useState<LayerManager | null>(null);
  const [selectedTool, setSelectedTool] = useState<string>('select');
  const [brushSize, setBrushSize] = useState(10);
  const [brushColor, setBrushColor] = useState('#000000');
  const [zoom, setZoom] = useState(100);
  const [isDrawing, setIsDrawing] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const historyIndexRef = useRef(-1);

  const saveState = useCallback(() => {
    if (!canvas) return;
    
    const state = JSON.stringify((canvas as any).toJSON());
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(state);
    
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [canvas, history, historyIndex]);

  // Initialize Fabric.js canvas
  useEffect(() => {
    if (!canvasRef.current) return;

    let fabricCanvas: any = null;
    let ignore = false;

    const init = async () => {
      const fabricModule = await import('fabric');
      
      if (ignore || !canvasRef.current) {
        return;
      }

      const { Canvas, FabricImage } = fabricModule;
      
      fabricCanvas = new Canvas(canvasRef.current, {
        width: 800,
        height: 600,
        backgroundColor: '#ffffff',
      });

      const manager = new LayerManager(fabricCanvas as any);
      
      setCanvas(fabricCanvas as any);
      setLayerManager(manager);

      if (templateId && fetchedTemplateData) {
        (fabricCanvas as any).loadFromJSON(JSON.parse(fetchedTemplateData), () => {
          (fabricCanvas as any).renderAll();
          // Save initial state without triggering saveState callback
          const state = JSON.stringify(fabricCanvas.toJSON());
          setHistory([state]);
          setHistoryIndex(0);
        });
      } else if (initialTemplate) {
        // Fallback to initialImage prop if no templateId
        FabricImage.fromURL(initialTemplate).then((img: any) => {
          if (!fabricCanvas) return;
          const canvasWidth = fabricCanvas.getWidth();
          const canvasHeight = fabricCanvas.getHeight();
          
          const scale = Math.min(
            canvasWidth / (img.width || 1),
            canvasHeight / (img.height || 1)
          );
          
          img.scale(scale);
          img.center();
          
          fabricCanvas.add(img);
          fabricCanvas.renderAll();
          
          manager.addLayer({
            name: 'Background Image',
            type: 'image',
            visible: true,
            locked: false,
            opacity: 100,
            blendMode: 'normal',
            fabricObject: img,
          });
          
          // Save initial state without triggering saveState callback
          const state = JSON.stringify(fabricCanvas.toJSON());
          setHistory([state]);
          setHistoryIndex(0);
        });
      }
    };

    init();

    return () => {
      ignore = true;
      if (fabricCanvas) {
        fabricCanvas.dispose();
      }
    };
  }, [fetchedTemplateData, initialTemplate]);

  // Add event listeners when canvas is ready (only run once when canvas is set)
  useEffect(() => {
    if (!canvas) return;

    let isInitializing = true;
    
    const handleCanvasChange = () => {
      // Skip events during initial setup to avoid infinite loops
      if (isInitializing) return;
      
      const state = JSON.stringify((canvas as any).toJSON());
      setHistory(prev => {
        const currentIndex = historyIndexRef.current;
        const newHistory = prev.slice(0, currentIndex + 1);
        newHistory.push(state);
        return newHistory;
      });
      setHistoryIndex(prev => {
        const newIndex = prev + 1;
        historyIndexRef.current = newIndex;
        return newIndex;
      });
    };

    canvas.on('object:added', handleCanvasChange);
    canvas.on('object:removed', handleCanvasChange);
    canvas.on('object:modified', handleCanvasChange);

    // Allow events after initial setup
    setTimeout(() => {
      isInitializing = false;
    }, 100);

    return () => {
      if (canvas) {
        canvas.off('object:added', handleCanvasChange);
        canvas.off('object:removed', handleCanvasChange);
        canvas.off('object:modified', handleCanvasChange);
      }
    };
  }, [canvas]); // Only depend on canvas

  // Sync ref with state
  useEffect(() => {
    historyIndexRef.current = historyIndex;
  }, [historyIndex]);

  const undo = () => {
    if (historyIndex > 0 && canvas) {
      const prevState = history[historyIndex - 1];
      (canvas as any).loadFromJSON(prevState, () => {
        (canvas as any).renderAll();
        setHistoryIndex(historyIndex - 1);
      });
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1 && canvas) {
      const nextState = history[historyIndex + 1];
      (canvas as any).loadFromJSON(nextState, () => {
        (canvas as any).renderAll();
        setHistoryIndex(historyIndex + 1);
      });
    }
  };

  const addText = () => {
    if (!canvas) return;

    import('fabric').then((fabricModule) => {
      const fabric = fabricModule.default;
      
      const text = new fabric.IText('Double click to edit', {
        left: 100,
        top: 100,
        fontFamily: 'Arial',
        fontSize: 24,
        fill: brushColor,
      });

      (canvas as any).add(text);
      (canvas as any).setActiveObject(text);
      (canvas as any).renderAll();

      if (layerManager) {
        layerManager.addLayer({
          name: 'Text Layer',
          type: 'text',
          visible: true,
          locked: false,
          opacity: 100,
          blendMode: 'normal',
          fabricObject: text as any,
        });
      }
    });
  };

  const addRectangle = () => {
    if (!canvas) return;

    import('fabric').then((fabricModule) => {
      const fabric = fabricModule.default;
      
      const rect = new fabric.Rect({
        left: 100,
        top: 100,
        width: 100,
        height: 100,
        fill: brushColor,
        stroke: '#000000',
        strokeWidth: 2,
      });

      (canvas as any).add(rect);
      (canvas as any).setActiveObject(rect);
      (canvas as any).renderAll();

      if (layerManager) {
        layerManager.addLayer({
          name: 'Rectangle',
          type: 'shape',
          visible: true,
          locked: false,
          opacity: 100,
          blendMode: 'normal',
          fabricObject: rect as any,
        });
      }
    });
  };

  const addCircle = () => {
    if (!canvas) return;

    import('fabric').then((fabricModule) => {
      const fabric = fabricModule.default;
      
      const circle = new fabric.Circle({
        left: 100,
        top: 100,
        radius: 50,
        fill: brushColor,
        stroke: '#000000',
        strokeWidth: 2,
      });

      (canvas as any).add(circle);
      (canvas as any).setActiveObject(circle);
      (canvas as any).renderAll();

      if (layerManager) {
        layerManager.addLayer({
          name: 'Circle',
          type: 'shape',
          visible: true,
          locked: false,
          opacity: 100,
          blendMode: 'normal',
          fabricObject: circle as any,
        });
      }
    });
  };

  const enableDrawing = () => {
    if (!canvas) return;

    import('fabric').then((fabricModule) => {
      const fabric = fabricModule.default;
      
      (canvas as any).isDrawingMode = true;
      (canvas as any).freeDrawingBrush = new (fabric as any).PencilBrush(canvas);
      (canvas as any).freeDrawingBrush.width = brushSize;
      (canvas as any).freeDrawingBrush.color = brushColor;
      setIsDrawing(true);
    });
  };

  const disableDrawing = () => {
    if (!canvas) return;
    
    (canvas as any).isDrawingMode = false;
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    if (!canvas) return;
    
    if (confirm('Are you sure you want to clear the canvas?')) {
      (canvas as any).clear();
      (canvas as any).backgroundColor = '#ffffff';
      layerManager?.clear();
      saveState();
    }
  };

  const zoomIn = () => {
    if (!canvas) return;
    
    const newZoom = Math.min(zoom + 25, 300);
    const zoomLevel = newZoom / 100;
    (canvas as any).setZoom(zoomLevel);
    setZoom(newZoom);
  };

  const zoomOut = () => {
    if (!canvas) return;
    
    const newZoom = Math.max(zoom - 25, 25);
    const zoomLevel = newZoom / 100;
    (canvas as any).setZoom(zoomLevel);
    setZoom(newZoom);
  };

  const rotateLeft = () => {
    if (!canvas) return;
    
    const activeObject = (canvas as any).getActiveObject();
    if (activeObject) {
      activeObject.rotate((activeObject.angle || 0) - 90);
      canvas.renderAll();
    }
  };

  const rotateRight = () => {
    if (!canvas) return;
    
    const activeObject = (canvas as any).getActiveObject();
    if (activeObject) {
      activeObject.rotate((activeObject.angle || 0) + 90);
      canvas.renderAll();
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !canvas) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageUrl = e.target?.result as string;
      
      import('fabric').then((fabricModule) => {
        const fabric = fabricModule.default;
        
        fabricModule.FabricImage.fromURL(imageUrl).then((img: any) => {
          img.scaleToWidth(200);
          img.set({ left: 50, top: 50 });
          
          (canvas as any).add(img);
          (canvas as any).setActiveObject(img);
          (canvas as any).renderAll();

          if (layerManager) {
            layerManager.addLayer({
              name: `Image ${layerManager.getAllLayers().length + 1}`,
              type: 'image',
              visible: true,
              locked: false,
              opacity: 100,
              blendMode: 'normal',
              fabricObject: img as any,
            });
          }
        });
      });
    };
    reader.readAsDataURL(file);
  };

  const exportCanvas = () => {
    if (!canvas) return;
    
    const dataURL = (canvas as any).toDataURL({
      format: 'png',
      quality: 1,
    });
    
    const link = document.createElement('a');
    link.download = 'template-export.png';
    link.href = dataURL;
    link.click();
    
    toast({
      title: "Export complete",
      description: "Your template has been exported successfully",
    });
  };

  const saveTemplate = async () => {
    if (!canvas || !userId) return;

    try {
      const canvasData = (canvas as any).toJSON(); // Save Fabric.js JSON for template
      const layersData = layerManager?.exportLayers() || [];
      
      // Save to backend
      const token = await getToken();
      const url = templateId ? `${BACKEND_URL}/api/templates/${templateId}` : `${BACKEND_URL}/api/templates`;
      const method = templateId ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: `Template ${new Date().toLocaleDateString()}`,
          templateData: canvasData, // Save the full canvas JSON
          layers: layersData
        })
      });

      if (response.ok) {
        toast({
          title: "Template saved",
          description: "Your template has been saved successfully",
        });
        
        if (onSave) {
          onSave(JSON.stringify(canvasData));
        }
      } else {
        throw new Error('Failed to save template');
      }
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: "Save failed",
        description: "Failed to save template",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent mb-4">
            Template Creator
          </h1>
          <p className="text-xl text-muted-foreground">
            Design and create reusable templates
          </p>
        </div>

        <div className="flex gap-6">
          {/* Tools Panel */}
          <Card className="w-64 h-fit">
            <CardHeader>
              <CardTitle className="text-sm">Tools</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* File Operations */}
              <div>
                <Label className="text-xs font-semibold">File</Label>
                <div className="flex gap-2 mt-2">
                  <Button size="sm" variant="outline" onClick={() => document.getElementById('image-upload')?.click()}>
                    <Upload className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={exportCanvas}>
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={saveTemplate} disabled={!userId}>
                    <Save className="w-4 h-4" />
                  </Button>
                </div>
                <input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>

              {/* History */}
              <div>
                <Label className="text-xs font-semibold">History</Label>
                <div className="flex gap-2 mt-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={undo}
                    disabled={historyIndex <= 0}
                  >
                    <Undo className="w-4 h-4" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={redo}
                    disabled={historyIndex >= history.length - 1}
                  >
                    <Redo className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Selection Tools */}
              <div>
                <Label className="text-xs font-semibold">Selection</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <Button 
                    size="sm" 
                    variant={selectedTool === 'select' ? 'default' : 'outline'}
                    onClick={() => {
                      setSelectedTool('select');
                      disableDrawing();
                    }}
                  >
                    <Move className="w-4 h-4" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant={selectedTool === 'draw' ? 'default' : 'outline'}
                    onClick={() => {
                      setSelectedTool('draw');
                      enableDrawing();
                    }}
                  >
                    <Palette className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Drawing Tools */}
              <div>
                <Label className="text-xs font-semibold">Brush</Label>
                <div className="space-y-2 mt-2">
                  <div>
                    <Label className="text-xs">Size: {brushSize}px</Label>
                    <Input
                      type="range"
                      min="1"
                      max="50"
                      value={brushSize}
                      onChange={(e) => {
                        setBrushSize(Number(e.target.value));
                        if (canvas?.freeDrawingBrush) {
                          (canvas as any).freeDrawingBrush.width = Number(e.target.value);
                        }
                      }}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Color</Label>
                    <Input
                      type="color"
                      value={brushColor}
                      onChange={(e) => {
                        setBrushColor(e.target.value);
                        if (canvas?.freeDrawingBrush) {
                          (canvas as any).freeDrawingBrush.color = e.target.value;
                        }
                      }}
                      className="w-full h-8"
                    />
                  </div>
                </div>
              </div>

              {/* Shapes */}
              <div>
                <Label className="text-xs font-semibold">Shapes</Label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <Button size="sm" variant="outline" onClick={addText}>
                    <Type className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={addRectangle}>
                    <Square className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={addCircle}>
                    <Circle className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Transform */}
              <div>
                <Label className="text-xs font-semibold">Transform</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <Button size="sm" variant="outline" onClick={rotateLeft}>
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={rotateRight}>
                    <RotateCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Zoom */}
              <div>
                <Label className="text-xs font-semibold">Zoom: {zoom}%</Label>
                <div className="flex gap-2 mt-2">
                  <Button size="sm" variant="outline" onClick={zoomOut}>
                    <ZoomOut className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={zoomIn}>
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Canvas Area */}
          <div className="flex-1">
            <Card>
              <CardContent className="p-4">
                <div className="border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden bg-white">
                  <canvas
                    ref={canvasRef}
                    className="block"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Layers Panel */}
          <LayerPanel 
            layerManager={layerManager}
            onLayerChange={() => {
              // Trigger re-render of layer panel
            }}
          />
        </div>
      </div>
    </div>
  );
};