
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { toast } from 'react-hot-toast';
import { ScanSearch } from 'lucide-react';

interface ObjectReplacementProps {
  imageUrl: string;
  onReplaceObject: (newImageUrl: string) => void;
}

const ObjectReplacement: React.FC<ObjectReplacementProps> = ({ imageUrl, onReplaceObject }) => {
  const [isReplacing, setIsReplacing] = useState(false);
  const [prompt, setPrompt] = useState('');
  // In a real app, you'd have a brush tool to create a mask.
  // For now, we'll send a placeholder mask.
  const [mask, setMask] = useState('placeholder_mask_data');

  const handleReplaceObject = async () => {
    if (!prompt) {
      toast.error("Please enter a prompt for the new object.");
      return;
    }

    setIsReplacing(true);
    toast("Replacing object...");

    const { data, error } = await supabase.functions.invoke('replace-object', {
      body: { imageUrl, mask, prompt },
    });

    if (error) {
      toast.error(`Failed to replace object: ${error.message}`);
    } else {
      onReplaceObject(data.resultUrl);
      toast.success("Object replaced successfully!");
    }

    setIsReplacing(false);
  };

  return (
    <div className="mt-2 space-y-2">
      <p className="text-sm font-medium">Replace Object</p>
      <Input 
        placeholder="E.g., 'a red apple' or 'a futuristic car'"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />
      <Button 
        onClick={handleReplaceObject} 
        disabled={isReplacing} 
        className="w-full justify-start"
        variant="outline"
      >
        <ScanSearch className="w-4 h-4 mr-2" />
        {isReplacing ? 'Replacing...' : 'Apply Replacement'}
      </Button>
      <p className="text-xs text-muted-foreground">Note: Masking tool not yet implemented. This is a placeholder.</p>
    </div>
  );
};

export default ObjectReplacement;
