
import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { Share2, Link, Code, Twitter, Facebook, MessageSquare } from 'lucide-react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';

interface SharePhotoProps {
  projectId: string;
  imageUrl: string;
  title: string;
}

const SharePhoto: React.FC<SharePhotoProps> = ({ projectId, imageUrl, title }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const shareUrl = `${window.location.origin}/shared/${projectId}`;

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success(`${type} copied to clipboard!`);
    }, (err) => {
      toast.error(`Failed to copy: ${err}`);
    });
  };

  const socialShare = (platform: 'twitter' | 'facebook' | 'reddit') => {
    const text = encodeURIComponent(`Check out my creation: "${title}"`);
    let url = '';
    switch (platform) {
      case 'twitter':
        url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${text}`;
        break;
      case 'facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        break;
      case 'reddit':
        url = `https://www.reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${text}`;
        break;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const embedCode = `<iframe src="${shareUrl}" width="600" height="400" frameborder="0"></iframe>`;

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Share2 className="w-4 h-4 mr-2" />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share your creation</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Share a link to your creation with anyone.</p>
          <div className="flex items-center space-x-2">
            <Input value={shareUrl} readOnly />
            <Button onClick={() => copyToClipboard(shareUrl, 'Link')}><Link className="w-4 h-4" /></Button>
          </div>
          <div className="flex justify-center space-x-4">
            <Button variant="outline" onClick={() => socialShare('twitter')}><Twitter className="w-5 h-5" /></Button>
            <Button variant="outline" onClick={() => socialShare('facebook')}><Facebook className="w-5 h-5" /></Button>
            <Button variant="outline" onClick={() => socialShare('reddit')}><MessageSquare className="w-5 h-5" /></Button>
          </div>
          <div>
            <p className="font-medium text-sm">Embed on your site</p>
            <div className="flex items-center space-x-2 mt-2 p-2 bg-muted rounded-md">
              <Input value={embedCode} readOnly className="text-xs" />
              <Button size="sm" onClick={() => copyToClipboard(embedCode, 'Embed code')}><Code className="w-4 h-4" /></Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SharePhoto;
