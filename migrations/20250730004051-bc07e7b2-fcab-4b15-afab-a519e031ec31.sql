-- Create storage buckets for file management
INSERT INTO storage.buckets (id, name, public) VALUES 
  ('user-uploads', 'user-uploads', false),
  ('generated-images', 'generated-images', true),
  ('generated-videos', 'generated-videos', true),
  ('photo-pack-previews', 'photo-pack-previews', true);

-- Create storage policies for user uploads
CREATE POLICY "Users can upload their own files" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'user-uploads' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own uploads" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'user-uploads' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own uploads" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'user-uploads' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own uploads" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'user-uploads' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Create policies for generated images (public read)
CREATE POLICY "Generated images are publicly viewable" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'generated-images');

CREATE POLICY "Users can upload generated images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'generated-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Create policies for generated videos (public read)
CREATE POLICY "Generated videos are publicly viewable" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'generated-videos');

CREATE POLICY "Users can upload generated videos" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'generated-videos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Create policies for photo pack previews (public read, admin write)
CREATE POLICY "Photo pack previews are publicly viewable" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'photo-pack-previews');

-- Create admin profiles table
CREATE TABLE public.admin_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  permissions JSONB DEFAULT '{"manage_users": true, "manage_packs": true, "view_analytics": true}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for admin profiles
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;

-- Create admin access policies
CREATE POLICY "Admins can view admin profiles" 
ON public.admin_profiles 
FOR SELECT 
USING (auth.uid() IN (SELECT user_id FROM public.admin_profiles));

-- Create security definer function to check admin status
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_profiles 
    WHERE user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Update photo pack policies to allow admin management
CREATE POLICY "Admins can manage photo packs" 
ON public.photo_packs 
FOR ALL 
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Create policy for admin upload of photo pack previews
CREATE POLICY "Admins can upload photo pack previews" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'photo-pack-previews' AND public.is_admin());

-- Create trigger for admin profiles timestamp updates
CREATE TRIGGER update_admin_profiles_updated_at
BEFORE UPDATE ON public.admin_profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();