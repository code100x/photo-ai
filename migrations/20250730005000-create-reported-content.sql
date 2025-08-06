
-- Create reported_content table
CREATE TABLE public.reported_content (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  content_id UUID NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('project', 'comment')),
  reported_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.reported_content ENABLE ROW LEVEL SECURITY;

-- Create policies for admins
CREATE POLICY "Admins can manage reported content" 
ON public.reported_content 
FOR ALL 
USING (public.is_admin());

-- Create policies for users to report content
CREATE POLICY "Users can report content" 
ON public.reported_content 
FOR INSERT 
WITH CHECK (auth.uid() = reported_by);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_reported_content_updated_at
BEFORE UPDATE ON public.reported_content
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes
CREATE INDEX idx_reported_content_status ON public.reported_content(status);
CREATE INDEX idx_reported_content_content_type ON public.reported_content(content_type);
