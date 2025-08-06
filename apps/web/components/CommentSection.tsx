
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
// Avatar component not available, using simple div placeholder
import { toast } from 'react-hot-toast';

interface Comment {
  id: string;
  content: string;
  created_at: string;
  profiles: { full_name: string; avatar_url: string }[];
}

interface CommentSectionProps {
  photoId: string;
}

const CommentSection: React.FC<CommentSectionProps> = ({ photoId }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('comments')
      .select(`
        id,
        content,
        created_at,
        profiles ( full_name, avatar_url )
      `)
      .eq('project_id', photoId)
      .order('created_at', { ascending: true });

    if (error) {
      toast.error("Failed to fetch comments.");
    } else {
      setComments(data as Comment[]);
    }
    setLoading(false);
  }, [photoId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim() === '') return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("You must be logged in to comment.");
      return;
    }

    const { error } = await supabase
      .from('comments')
      .insert({ project_id: photoId, user_id: user.id, content: newComment });

    if (error) {
      toast.error("Failed to post comment.");
    } else {
      setNewComment('');
      fetchComments();
    }
  };

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold mb-4">Comments</h3>
      <div className="space-y-4">
        {loading && <p>Loading comments...</p>}
        {comments.map((comment) => (
          <div key={comment.id} className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-sm font-semibold">
              {comment.profiles[0]?.full_name?.[0] || 'U'}
            </div>
            <div className="flex-1">
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm font-semibold">{comment.profiles[0]?.full_name}</p>
                <p className="text-sm">{comment.content}</p>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{new Date(comment.created_at).toLocaleString()}</p>
            </div>
          </div>
        ))}
        {comments.length === 0 && !loading && <p className="text-muted-foreground text-sm">Be the first to comment.</p>}
      </div>
      <form onSubmit={handleCommentSubmit} className="mt-6 flex items-start space-x-3">
        <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-sm font-semibold">
          U
        </div>
        <Textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          className="flex-grow"
        />
        <Button type="submit">Post</Button>
      </form>
    </div>
  );
};

export default CommentSection;
