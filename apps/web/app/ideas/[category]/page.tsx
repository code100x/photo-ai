import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Camera } from "lucide-react";
import CopyButton from "./CopyButton";

// Import complete scraped data
import { photoIdeas } from "../../../data/photo-ideas-complete";
import { getCategoryImages } from "../../../data/category-images";

interface CategoryPageProps {
  params: Promise<{
    category: string;
  }>;
}

// Generate static params for all categories
export async function generateStaticParams() {
  return photoIdeas.map((idea) => ({
    category: idea.id,
  }));
}

// Generate metadata for each category
export async function generateMetadata({ params }: CategoryPageProps) {
  const { category } = await params;
  const categoryData = photoIdeas.find(idea => idea.id === category);
  
  if (!categoryData) {
    return {
      title: 'Category Not Found',
      description: 'The requested photo category could not be found.',
    };
  }

  return {
    title: `${categoryData.title} - Photo Ideas | Photo AI Generator`,
    description: categoryData.description,
    openGraph: {
      title: `${categoryData.title} Photo Ideas`,
      description: categoryData.description,
      images: [categoryData.image],
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  
  // Find the category data
  const categoryData = photoIdeas.find(idea => idea.id === category);

  if (!categoryData) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Navigation */}
      <div className="px-4 py-6 border-b border-border">
        <div className="max-w-6xl mx-auto">
          <Link 
            href="/ideas"
            className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to all ideas
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Image Section */}
          <div className="space-y-4">
            <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-muted">
              <Image
                src={categoryData.image}
                alt={categoryData.title}
                fill
                className="object-cover"
                priority
              />
            </div>

            {/* Image Info */}
            <div className="bg-muted/20 rounded-lg p-4 border border-border">
              <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                <div className="flex items-center">
                  <Camera className="w-4 h-4 mr-2" />
                  AI Generated Photo
                </div>
                <span className="bg-primary/10 text-primary px-2 py-1 rounded text-xs">
                  Priority: {categoryData.priority}/10
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Type:</span>
                  <span className="ml-2 capitalize font-medium">{categoryData.type}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Style:</span>
                  <span className="ml-2 capitalize font-medium">{categoryData.style}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Setting:</span>
                  <span className="ml-2 capitalize font-medium">{categoryData.setting}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Audience:</span>
                  <span className="ml-2 capitalize font-medium">{categoryData.target_audience.replace('_', ' ')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="space-y-6">
            {/* Header */}
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent">
                {categoryData.title}
              </h1>
              <p className="text-lg text-muted-foreground mb-4">
                {categoryData.description}
              </p>
              
              {/* Stats */}
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full">
                  {categoryData.variations?.length || 0} variations
                </div>
                <div className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full">
                  {categoryData.image_count} images
                </div>
                <div className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full">
                  {categoryData.keywords?.length || 0} keywords
                </div>
              </div>
            </div>

            {/* Keywords */}
            {categoryData.keywords && categoryData.keywords.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-3">Keywords</h3>
                <div className="flex flex-wrap gap-2">
                  {categoryData.keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="bg-muted text-muted-foreground px-3 py-1 rounded-full text-sm"
                    >
                      #{keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-cyan-500/10 rounded-lg p-6 border border-border">
              <h3 className="text-lg font-semibold mb-2">Ready to Create Your Photos?</h3>
              <p className="text-muted-foreground mb-4">
                Use these prompts and ideas with 100xPhotos to generate your own AI photos in this style.
              </p>
              <Link
                href="/"
                className="inline-flex items-center px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
              >
                Start Creating →
              </Link>
            </div>
          </div>
        </div>

        {/* Photo Variations Section */}
        {categoryData.variations && categoryData.variations.length > 0 && (
          <div className="mt-12 border-t border-border pt-12">
            <h2 className="text-2xl font-semibold mb-6">Photo Variations & Prompts</h2>
            <p className="text-muted-foreground mb-8">
              Copy these prompts and use them with AI photo generators to create similar images:
            </p>
            
            <div className="grid gap-6">
              {categoryData.variations.slice(0, 8).map((variation, index) => {
                // Get category-specific images for this variation
                const categorySpecificImages = getCategoryImages(categoryData.id, 8);
                const exampleImage = categorySpecificImages[index % categorySpecificImages.length] || '/placeholder-image.jpg';
                
                return (
                  <div
                    key={index}
                    className="bg-muted/20 rounded-lg border border-border hover:bg-muted/30 transition-colors overflow-hidden"
                  >
                    <div className="grid md:grid-cols-3 gap-4">
                      {/* Example Image */}
                      <div className="md:col-span-1">
                        <div className="relative aspect-[3/4] bg-muted rounded-lg overflow-hidden">
                          <Image
                            src={exampleImage}
                            alt={`Example for variation ${index + 1}`}
                            fill
                            className="object-cover"
                            loading="lazy"
                          />
                          <div className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
                            Example
                          </div>
                        </div>
                      </div>
                      
                      {/* Prompt Content */}
                      <div className="md:col-span-2 p-4">
                        <div className="flex items-start justify-between h-full">
                          <div className="flex-1">
                            <div className="flex items-center mb-3">
                              <span className="text-sm font-medium text-muted-foreground">
                                Variation {index + 1}
                              </span>
                              <span className="ml-2 text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                                AI Prompt
                              </span>
                            </div>
                            <p className="text-sm font-mono bg-background rounded px-3 py-3 border leading-relaxed">
                              {variation}
                            </p>
                            <div className="mt-3 text-xs text-muted-foreground">
                              💡 Use this exact prompt with AI photo generators like Midjourney, DALL-E, or Stable Diffusion
                            </div>
                          </div>
                          <div className="ml-4 flex-shrink-0">
                            <CopyButton text={variation} label="Copy" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Show More Information */}
            {categoryData.variations.length > 8 && (
              <div className="mt-8 text-center">
                <div className="text-sm text-muted-foreground mb-4">
                  Showing 8 of {categoryData.variations.length} variations
                </div>
                <div className="bg-muted/20 rounded-lg p-4 border border-border">
                  <p className="text-sm text-muted-foreground">
                    This category has {categoryData.variations.length - 8} more prompt variations available. 
                    Use the prompts above as inspiration to create your own unique variations!
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Related Categories */}
        <div className="mt-12 border-t border-border pt-12">
          <h2 className="text-2xl font-semibold mb-6">More {categoryData.type} Ideas</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {photoIdeas
              .filter(idea => 
                idea.type === categoryData.type && 
                idea.id !== categoryData.id
              )
              .slice(0, 6)
              .map((idea) => (
                <Link
                  key={idea.id}
                  href={`/ideas/${idea.id}`}
                  className="group block bg-card rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border border-border"
                >
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <Image
                      src={idea.image}
                      alt={idea.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors mb-2">
                      {idea.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {idea.description}
                    </p>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
