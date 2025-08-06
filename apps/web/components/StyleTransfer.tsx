
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { toast } from 'react-hot-toast';
import { Brush } from 'lucide-react';

interface StyleTransferProps {
  imageUrl: string;
  onApplyStyle: (newImageUrl: string) => void;
}

const StyleTransfer: React.FC<StyleTransferProps> = ({ imageUrl, onApplyStyle }) => {
  const [isApplying, setIsApplying] = useState(false);
  const [styleImageUrl, setStyleImageUrl] = useState('');

  const handleApplyStyle = async () => {
    if (!styleImageUrl) {
      toast.error("Please enter a style image URL.");
      return;
    }

    setIsApplying(true);
    toast("Applying style...");

    const { data, error } = await supabase.functions.invoke('apply-style-transfer', {
      body: { imageUrl, styleImageUrl },
    });

    if (error) {
      toast.error(`Failed to apply style: ${error.message}`);
    } else {
      onApplyStyle(data.resultUrl);
      toast.success("Style applied successfully!");
    }

    setIsApplying(false);
  };

  return (
    <div className="mt-2 space-y-2">
      <p className="text-sm font-medium">Style Transfer</p>
      <Input 
        placeholder="Enter URL of style image"
        value={styleImageUrl}
        onChange={(e) => setStyleImageUrl(e.target.value)}
      />
      <Button 
        onClick={handleApplyStyle} 
        disabled={isApplying} 
        className="w-full justify-start"
        variant="outline"
      >
        <Brush className="w-4 h-4 mr-2" />
        {isApplying ? 'Applying...' : 'Apply Style'}
      </Button>
    </div>
  );
};

export default StyleTransfer;
