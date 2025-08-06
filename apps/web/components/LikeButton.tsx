
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Heart } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'react-hot-toast';

interface LikeButtonProps {
  photoId: string;
}

const LikeButton: React.FC<LikeButtonProps> = ({ photoId }) => {
  const [likes, setLikes] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLikes = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('likes')
        .select('id', { count: 'exact' })
        .eq('project_id', photoId);

      if (error) {
        console.error('Error fetching likes:', error);
      } else {
        setLikes(data.length);
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: userLike, error: userLikeError } = await supabase
          .from('likes')
          .select('id')
          .eq('project_id', photoId)
          .eq('user_id', user.id)
          .single();
        if (userLike) {
          setIsLiked(true);
        }
      }
      setLoading(false);
    };

    fetchLikes();
  }, [photoId]);

  const handleLike = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("You must be logged in to like a project.");
      return;
    }

    if (isLiked) {
      // Unlike
      const { error } = await supabase
        .from('likes')
        .delete()
        .match({ project_id: photoId, user_id: user.id });
      if (error) {
        toast.error("Failed to unlike project.");
      } else {
        setLikes(likes - 1);
        setIsLiked(false);
      }
    } else {
      // Like
      const { error } = await supabase
        .from('likes')
        .insert({ project_id: photoId, user_id: user.id });
      if (error) {
        toast.error("Failed to like project.");
      } else {
        setLikes(likes + 1);
        setIsLiked(true);
      }
    }
  };

  return (
    <Button onClick={handleLike} variant="outline" size="sm" disabled={loading}>
      <Heart className={`w-4 h-4 mr-2 ${isLiked ? 'text-red-500 fill-current' : ''}`} />
      {likes}
    </Button>
  );
};

export default LikeButton;
