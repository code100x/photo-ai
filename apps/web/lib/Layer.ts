export interface Layer {
  id: string;
  name: string;
  type: 'image' | 'text' | 'shape' | 'filter';
  visible: boolean;
  locked: boolean;
  opacity: number;
  blendMode: string;
  fabricObject?: fabric.Object;
  properties?: Record<string, any>;
}

export class LayerManager {
  private layers: Layer[] = [];
  private activeLayerId: string | null = null;
  private canvas: fabric.Canvas | null = null;

  constructor(canvas?: fabric.Canvas) {
    this.canvas = canvas || null;
  }

  setCanvas(canvas: fabric.Canvas) {
    this.canvas = canvas;
  }

  addLayer(layer: Omit<Layer, 'id'>): Layer {
    const newLayer: Layer = {
      ...layer,
      id: `layer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
    
    this.layers.push(newLayer);
    return newLayer;
  }

  removeLayer(layerId: string): boolean {
    const layerIndex = this.layers.findIndex(l => l.id === layerId);
    if (layerIndex === -1) return false;

    const layer = this.layers[layerIndex];
    if (!layer) return false;
    
    // Remove from fabric canvas if exists
    if (layer.fabricObject && this.canvas) {
      this.canvas.remove(layer.fabricObject);
    }
    
    this.layers.splice(layerIndex, 1);
    
    // Update active layer if removed layer was active
    if (this.activeLayerId === layerId) {
      this.activeLayerId = this.layers.length > 0 ? (this.layers[this.layers.length - 1]?.id || null) : null;
    }
    
    return true;
  }

  updateLayer(layerId: string, updates: Partial<Layer>): boolean {
    const layer = this.layers.find(l => l.id === layerId);
    if (!layer) return false;

    Object.assign(layer, updates);

    // Update fabric object properties
    if (layer.fabricObject) {
      if ('visible' in updates) {
        layer.fabricObject.visible = updates.visible!;
      }
      if ('opacity' in updates) {
        layer.fabricObject.opacity = updates.opacity! / 100;
      }
      if ('locked' in updates) {
        layer.fabricObject.selectable = !updates.locked;
        layer.fabricObject.evented = !updates.locked;
      }
    }

    if (this.canvas) {
      this.canvas.renderAll();
    }

    return true;
  }

  moveLayer(layerId: string, direction: 'up' | 'down' | 'top' | 'bottom'): boolean {
    const currentIndex = this.layers.findIndex(l => l.id === layerId);
    if (currentIndex === -1) return false;

    const layer = this.layers[currentIndex];
    if (!layer) return false;
    
    let newIndex: number;

    switch (direction) {
      case 'up':
        newIndex = Math.min(currentIndex + 1, this.layers.length - 1);
        break;
      case 'down':
        newIndex = Math.max(currentIndex - 1, 0);
        break;
      case 'top':
        newIndex = this.layers.length - 1;
        break;
      case 'bottom':
        newIndex = 0;
        break;
    }

    if (newIndex === currentIndex) return false;

    // Update layers array
    this.layers.splice(currentIndex, 1);
    this.layers.splice(newIndex, 0, layer);

    // Update fabric canvas z-index
    if (layer.fabricObject && this.canvas) {
      if (direction === 'up' || direction === 'top') {
        layer.fabricObject.bringToFront();
      } else {
        layer.fabricObject.sendToBack();
      }
      this.canvas.renderAll();
    }

    return true;
  }

  setActiveLayer(layerId: string): boolean {
    const layer = this.layers.find(l => l.id === layerId);
    if (!layer) return false;

    this.activeLayerId = layerId;

    // Select object in fabric canvas
    if (layer.fabricObject && this.canvas) {
      this.canvas.setActiveObject(layer.fabricObject);
      this.canvas.renderAll();
    }

    return true;
  }

  getActiveLayer(): Layer | null {
    if (!this.activeLayerId) return null;
    return this.layers.find(l => l.id === this.activeLayerId) || null;
  }

  getAllLayers(): Layer[] {
    return [...this.layers];
  }

  getLayerById(layerId: string): Layer | null {
    return this.layers.find(l => l.id === layerId) || null;
  }

  duplicateLayer(layerId: string): Layer | null {
    const originalLayer = this.layers.find(l => l.id === layerId);
    if (!originalLayer) return null;

    const duplicatedLayer = this.addLayer({
      ...originalLayer,
      name: `${originalLayer.name} Copy`,
    });

    // Clone fabric object if exists
    if (originalLayer.fabricObject && this.canvas) {
      originalLayer.fabricObject.clone((cloned: fabric.Object) => {
        cloned.set({
          left: (cloned.left || 0) + 20,
          top: (cloned.top || 0) + 20,
        });
        
        duplicatedLayer.fabricObject = cloned;
        this.canvas!.add(cloned);
        this.canvas!.renderAll();
      });
    }

    return duplicatedLayer;
  }

  clear(): void {
    // Remove all fabric objects
    if (this.canvas) {
      this.canvas.clear();
    }
    
    this.layers = [];
    this.activeLayerId = null;
  }

  exportLayers(): any[] {
    return this.layers.map(layer => ({
      id: layer.id,
      name: layer.name,
      type: layer.type,
      visible: layer.visible,
      locked: layer.locked,
      opacity: layer.opacity,
      blendMode: layer.blendMode,
      properties: layer.properties,
      fabricData: layer.fabricObject?.toObject(),
    }));
  }

  importLayers(layersData: any[]): void {
    this.clear();
    
    layersData.forEach(layerData => {
      const layer = this.addLayer({
        name: layerData.name,
        type: layerData.type,
        visible: layerData.visible,
        locked: layerData.locked,
        opacity: layerData.opacity,
        blendMode: layerData.blendMode,
        properties: layerData.properties,
      });

      // Restore fabric object if data exists - disabled due to fabric global issue
      // TODO: Fix fabric import and re-enable this functionality
      // if (layerData.fabricData && this.canvas) {
      //   fabric.util.enlivenObjects([layerData.fabricData], (objects: fabric.Object[]) => {
      //     const fabricObject = objects[0];
      //     layer.fabricObject = fabricObject;
      //     this.canvas!.add(fabricObject);
      //     this.canvas!.renderAll();
      //   });
      // }
    });
  }
}