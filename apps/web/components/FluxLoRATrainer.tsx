import { useState } from "react";
// import { useAuth } from "@/contexts/AuthContext"; // AuthContext not available
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Upload, Brain, Download, Play } from "lucide-react";
import { toast } from "react-hot-toast";

interface LoRAModel {
  id: string;
  name: string;
  status: 'training' | 'completed' | 'failed';
  progress: number;
  created_at: string;
  download_url?: string;
}

export const FluxLoRATrainer = () => {
  // const { user, subscribed } = useAuth(); // AuthContext not available
  const user: { id: string } | null = null; // Placeholder
  const subscribed = false; // Placeholder
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [modelName, setModelName] = useState("");
  const [triggerWord, setTriggerWord] = useState("");
  const [description, setDescription] = useState("");
  const [isTraining, setIsTraining] = useState(false);
  const [models, setModels] = useState<LoRAModel[]>([]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const imageFiles = Array.from(files).filter(file => 
        file.type.startsWith('image/')
      );
      
      if (imageFiles.length < 10) {
        toast.error('Please upload at least 10 images for training');
        return;
      }
      
      if (imageFiles.length > 100) {
        toast.error('Maximum 100 images allowed');
        return;
      }
      
      setSelectedImages(imageFiles);
      toast.success(`${imageFiles.length} images selected for training`);
    }
  };

  const startTraining = async () => {
    if (!user || !subscribed) {
      toast.error('Premium subscription required for LoRA training');
      return;
    }

    if (!modelName || !triggerWord || selectedImages.length < 10) {
      toast.error('Please fill all fields and upload at least 10 images');
      return;
    }

    try {
      setIsTraining(true);

      // Upload images and start training
      const formData = new FormData();
      selectedImages.forEach((image, index) => {
        formData.append(`image_${index}`, image);
      });
      formData.append('model_name', modelName);
      formData.append('trigger_word', triggerWord);
      formData.append('description', description);

      const { data, error } = await supabase.functions.invoke('train-flux-lora', {
        body: formData,
      });

      if (error) throw error;

      toast.success('LoRA training started! This may take 20-30 minutes.');
      
      // Save project record
      await supabase.from('user_projects').insert({
        user_id: 'placeholder-user-id', // user?.id || 'placeholder-user-id',
        title: `LoRA Model: ${modelName}`,
        type: 'lora_training',
        settings: {
          trigger_word: triggerWord,
          description: description,
          image_count: selectedImages.length
        },
        metadata: {
          training_id: data.training_id
        }
      });

      // Reset form
      setModelName("");
      setTriggerWord("");
      setDescription("");
      setSelectedImages([]);
      
    } catch (error) {
      console.error('Error starting training:', error);
      toast.error('Failed to start training');
    } finally {
      setIsTraining(false);
    }
  };

  const generateWithLoRA = async (modelId: string) => {
    try {
      const prompt = `${triggerWord}, high quality portrait, professional lighting`;
      
      const { data, error } = await supabase.functions.invoke('generate-with-lora', {
        body: {
          model_id: modelId,
          prompt: prompt,
          num_inference_steps: 30,
          guidance_scale: 7.5
        }
      });

      if (error) throw error;

      toast.success('Image generated with your custom LoRA model!');
      
      // Save generation
      await supabase.from('user_projects').insert({
        user_id: user!.id,
        title: `LoRA Generation: ${modelName}`,
        type: 'lora_generation',
        result_image_url: data.image_url,
        settings: {
          model_id: modelId,
          prompt: prompt
        }
      });

    } catch (error) {
      console.error('Error generating with LoRA:', error);
      toast.error('Failed to generate image');
    }
  };

  if (!user) {
    return (
      <div className="text-center py-8">
        <h3 className="text-lg font-semibold mb-2">Please sign in</h3>
        <p className="text-muted-foreground">You need to be signed in to train custom models</p>
      </div>
    );
  }

  if (!subscribed) {
    return (
      <div className="text-center py-8">
        <h3 className="text-lg font-semibold mb-2">Premium Feature</h3>
        <p className="text-muted-foreground mb-4">
          LoRA model training is available for premium subscribers only
        </p>
        <Button>Upgrade to Premium</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Training Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Train Custom Flux LoRA Model
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Create a personalized AI model trained on your own images. Perfect for consistent character generation, 
            brand styles, or artistic concepts.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="model-name">Model Name</Label>
                <Input
                  id="model-name"
                  placeholder="e.g., My Character Style"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                />
              </div>
              
              <div>
                <Label htmlFor="trigger-word">Trigger Word</Label>
                <Input
                  id="trigger-word"
                  placeholder="e.g., mychar, mystyle"
                  value={triggerWord}
                  onChange={(e) => setTriggerWord(e.target.value)}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  A unique word to activate your style in prompts
                </p>
              </div>
              
              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your model and what it's trained on..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="images">Training Images</Label>
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                  <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mb-2">
                    Upload 10-100 high-quality images
                  </p>
                  <input
                    id="images"
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <Button 
                    variant="outline" 
                    onClick={() => document.getElementById('images')?.click()}
                  >
                    Choose Images
                  </Button>
                  {selectedImages.length > 0 && (
                    <p className="text-sm text-green-600 mt-2">
                      {selectedImages.length} images selected
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex gap-4">
            <Button 
              onClick={startTraining}
              disabled={isTraining || !modelName || !triggerWord || selectedImages.length < 10}
              className="flex-1"
            >
              {isTraining ? 'Training...' : 'Start Training'}
            </Button>
          </div>
          
          {isTraining && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Training Progress</span>
                <span>Estimated 20-30 minutes</span>
              </div>
              <Progress value={33} className="w-full" />
              <p className="text-xs text-muted-foreground">
                Your model is being trained on Flux architecture. You'll receive a notification when complete.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Models Section */}
      <Card>
        <CardHeader>
          <CardTitle>Your LoRA Models</CardTitle>
          <p className="text-sm text-muted-foreground">
            Manage and generate with your trained models
          </p>
        </CardHeader>
        <CardContent>
          {models.length === 0 ? (
            <div className="text-center py-8">
              <Brain className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No models yet</h3>
              <p className="text-muted-foreground">Train your first custom model above</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {models.map((model) => (
                <Card key={model.id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold">{model.name}</h4>
                      <Badge 
                        variant={model.status === 'completed' ? 'default' : 
                               model.status === 'training' ? 'secondary' : 'destructive'}
                      >
                        {model.status}
                      </Badge>
                    </div>
                    
                    {model.status === 'training' && (
                      <div className="mb-3">
                        <Progress value={model.progress} className="w-full" />
                        <p className="text-xs text-muted-foreground mt-1">
                          {model.progress}% complete
                        </p>
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      {model.status === 'completed' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => generateWithLoRA(model.id)}
                            className="flex-1"
                          >
                            <Play className="w-4 h-4 mr-1" />
                            Generate
                          </Button>
                          {model.download_url && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => window.open(model.download_url, '_blank')}
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};