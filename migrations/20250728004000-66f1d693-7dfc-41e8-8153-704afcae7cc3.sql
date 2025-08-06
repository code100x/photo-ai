-- Create photo_packs table to store themed photo templates
CREATE TABLE public.photo_packs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  preview_image_url TEXT,
  prompt_template TEXT NOT NULL,
  style_keywords TEXT[],
  popularity_score INTEGER DEFAULT 0,
  is_premium BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create photo_pack_generations table to track user generations
CREATE TABLE public.photo_pack_generations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  photo_pack_id UUID REFERENCES public.photo_packs(id) ON DELETE CASCADE,
  original_image_url TEXT,
  generated_image_url TEXT NOT NULL,
  generation_settings JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.photo_packs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photo_pack_generations ENABLE ROW LEVEL SECURITY;

-- Create policies for photo_packs (publicly readable)
CREATE POLICY "Photo packs are viewable by everyone" 
ON public.photo_packs 
FOR SELECT 
USING (true);

-- Create policies for photo_pack_generations (user can only see their own)
CREATE POLICY "Users can view their own generations" 
ON public.photo_pack_generations 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own generations" 
ON public.photo_pack_generations 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Insert sample photo packs
INSERT INTO public.photo_packs (name, description, category, prompt_template, style_keywords, popularity_score, is_premium) VALUES
('Professional Headshots', 'Clean, corporate-style headshots perfect for LinkedIn and business profiles', 'Professional', 'professional corporate headshot, clean background, business attire, confident expression, high quality portrait photography, studio lighting', ARRAY['professional', 'corporate', 'business', 'clean', 'studio'], 95, false),

('Artistic Portrait', 'Creative and artistic portrait styles with unique lighting and compositions', 'Creative', 'artistic portrait photography, creative lighting, artistic composition, dramatic shadows, artistic style, fine art photography', ARRAY['artistic', 'creative', 'dramatic', 'fine-art', 'moody'], 80, false),

('Travel Adventure', 'Dynamic travel and adventure themed photos in stunning locations', 'Lifestyle', 'travel photography, adventure, stunning landscape background, dynamic pose, outdoor setting, wanderlust, epic scenery', ARRAY['travel', 'adventure', 'outdoor', 'landscape', 'wanderlust'], 85, false),

('Fashion Forward', 'High-fashion editorial style photography with modern aesthetics', 'Fashion', 'fashion photography, editorial style, modern fashion, stylish pose, contemporary aesthetics, high fashion, magazine quality', ARRAY['fashion', 'editorial', 'stylish', 'modern', 'magazine'], 75, true),

('Vintage Classic', 'Timeless vintage-inspired photography with classic film aesthetics', 'Vintage', 'vintage photography, classic film aesthetic, retro style, timeless elegance, vintage fashion, nostalgic mood', ARRAY['vintage', 'retro', 'classic', 'film', 'timeless'], 70, false),

('Cosplay Character', 'Transform into your favorite characters with detailed cosplay photography', 'Entertainment', 'cosplay photography, character transformation, detailed costume, fantasy setting, character accurate, dramatic pose', ARRAY['cosplay', 'character', 'fantasy', 'costume', 'transformation'], 90, true),

('Fitness Inspiration', 'Dynamic fitness and wellness photography showcasing strength and vitality', 'Lifestyle', 'fitness photography, athletic pose, gym setting, strength and vitality, workout inspiration, healthy lifestyle', ARRAY['fitness', 'athletic', 'gym', 'health', 'strength'], 65, false),

('AI Influencer', 'Modern social media influencer style photos perfect for content creation', 'Social Media', 'social media photography, influencer style, modern aesthetic, content creator, engaging pose, trendy background', ARRAY['influencer', 'social-media', 'trendy', 'modern', 'content'], 88, true),

('Academic Professional', 'Scholarly and academic professional portraits for educational institutions', 'Professional', 'academic professional portrait, scholarly appearance, educational setting, intellectual pose, university environment', ARRAY['academic', 'scholarly', 'educational', 'university', 'intellectual'], 60, false),

('Startup Founder', 'Innovative entrepreneur and startup founder photography with modern tech vibes', 'Professional', 'startup founder portrait, entrepreneur style, tech industry, innovative background, modern business, leadership pose', ARRAY['startup', 'entrepreneur', 'tech', 'innovation', 'leadership'], 82, true);

-- Create indexes for better performance
CREATE INDEX idx_photo_packs_category ON public.photo_packs(category);
CREATE INDEX idx_photo_packs_popularity ON public.photo_packs(popularity_score DESC);
CREATE INDEX idx_photo_pack_generations_user ON public.photo_pack_generations(user_id);
CREATE INDEX idx_photo_pack_generations_pack ON public.photo_pack_generations(photo_pack_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
NEW.updated_at = now();
RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_photo_packs_updated_at
BEFORE UPDATE ON public.photo_packs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();