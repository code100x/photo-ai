
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from './ui/button';
import { toast } from 'react-hot-toast';
import { Wand2 } from 'lucide-react';

interface BackgroundRemovalProps {
  imageUrl: string;
  onRemoveBackground: (newImageUrl: string) => void;
}

const BackgroundRemoval: React.FC<BackgroundRemovalProps> = ({ imageUrl, onRemoveBackground }) => {
  const [isRemoving, setIsRemoving] = useState(false);

  const handleRemoveBackground = async () => {
    setIsRemoving(true);
    toast("Removing background...");

    const { data, error } = await supabase.functions.invoke('remove-background', {
      body: { imageUrl },
    });

    if (error) {
      toast.error(`Failed to remove background: ${error.message}`);
    } else {
      onRemoveBackground(data.resultUrl);
      toast.success("Background removed successfully!");
    }

    setIsRemoving(false);
  };

  return (
    <Button 
      onClick={handleRemoveBackground} 
      disabled={isRemoving} 
      className="w-full justify-start mt-2"
      variant="outline"
    >
      <Wand2 className="w-4 h-4 mr-2" />
      {isRemoving ? 'Removing...' : 'Remove Background'}
    </Button>
  );
};

export default BackgroundRemoval;
