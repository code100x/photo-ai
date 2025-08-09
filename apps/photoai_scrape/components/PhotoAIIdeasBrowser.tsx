import React, { useState, useMemo } from 'react';
import { Search, Filter, Image, Sparkles, Users, Briefcase, Heart, Camera } from 'lucide-react';

// Types for the PhotoAI data structure
interface CategoryInfo {
  type: string;
  target_audience: string;
  style: string;
  setting: string;
}

interface Category {
  name: string;
  display_name: string;
  url: string;
  descriptions: string[];
  keywords: string[];
  image_count: number;
  category_info: CategoryInfo;
  processed: boolean;
}

interface PhotoAIData {
  metadata: {
    generated_at: string;
    total_categories: number;
    total_descriptions: number;
    total_images: number;
  };
  categories: Record<string, Category>;
}

// Sample data structure - in production, this would come from your API/database
const samplePhotoAIData: PhotoAIData = {
  metadata: {
    generated_at: "2025-08-09T03:38:21.401326Z",
    total_categories: 146,
    total_descriptions: 2303,
    total_images: 2884
  },
  categories: {
    "instagram": {
      name: "instagram",
      display_name: "Instagram",
      url: "https://photoai.com/ideas/instagram",
      descriptions: [
        "A man wearing shirt and shorts in luxury villa living room, instagram photo, instagram, fit body",
        "A woman wearing Instagram outfit in Canggu in Bali, instagram photo, instagram, hourglass figure"
      ],
      keywords: ["outfit", "bikini", "luxury", "background", "instagram", "photoshoot", "dress", "photo", "trendy", "beautiful"],
      image_count: 20,
      category_info: {
        type: "social_media",
        target_audience: "social_media",
        style: "trendy",
        setting: "studio"
      },
      processed: true
    },
    "linkedin-headshots": {
      name: "linkedin-headshots",
      display_name: "Linkedin Headshots",
      url: "https://photoai.com/ideas/linkedin-headshots",
      descriptions: [
        "Professional headshot of a confident businesswoman in a crisp white blouse against a neutral background",
        "A man in a tailored navy suit with a warm smile for professional LinkedIn profile photo"
      ],
      keywords: ["professional", "headshots", "business", "corporate", "linkedin", "formal", "portrait"],
      image_count: 20,
      category_info: {
        type: "professional",
        target_audience: "professional",
        style: "formal",
        setting: "studio"
      },
      processed: true
    },
    "swimsuit": {
      name: "swimsuit",
      display_name: "Swimsuit",
      url: "https://photoai.com/ideas/swimsuit",
      descriptions: [
        "Woman in high-waisted bikini with surfboard on the beach, ready to ride the waves",
        "Man in swim shorts on a yacht, enjoying the sun and sea"
      ],
      keywords: ["swimsuit", "bikini", "beach", "pool", "summer", "water", "outdoor", "vacation"],
      image_count: 20,
      category_info: {
        type: "swimwear",
        target_audience: "general",
        style: "casual",
        setting: "outdoor"
      },
      processed: true
    }
  }
};

const PhotoAIIdeasBrowser: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedAudience, setSelectedAudience] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  // Extract unique types and audiences from data
  const { types, audiences } = useMemo(() => {
    const typesSet = new Set<string>();
    const audiencesSet = new Set<string>();
    
    Object.values(samplePhotoAIData.categories).forEach(category => {
      if (category.processed) {
        typesSet.add(category.category_info.type);
        audiencesSet.add(category.category_info.target_audience);
      }
    });
    
    return {
      types: Array.from(typesSet).sort(),
      audiences: Array.from(audiencesSet).sort()
    };
  }, []);

  // Filter categories based on search and filters
  const filteredCategories = useMemo(() => {
    return Object.values(samplePhotoAIData.categories).filter(category => {
      if (!category.processed) return false;
      
      const matchesSearch = !searchTerm || 
        category.display_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        category.keywords.some(keyword => keyword.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesType = selectedType === 'all' || category.category_info.type === selectedType;
      const matchesAudience = selectedAudience === 'all' || category.category_info.target_audience === selectedAudience;
      
      return matchesSearch && matchesType && matchesAudience;
    });
  }, [searchTerm, selectedType, selectedAudience]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'professional': return <Briefcase className="w-4 h-4" />;
      case 'social_media': return <Users className="w-4 h-4" />;
      case 'swimwear': return <Heart className="w-4 h-4" />;
      default: return <Camera className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'professional': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'social_media': return 'bg-green-100 text-green-800 border-green-200';
      case 'swimwear': return 'bg-pink-100 text-pink-800 border-pink-200';
      case 'vintage': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
    // Here you would integrate with your photo generation system
    console.log('Selected category:', category);
  };

  const generatePhoto = (prompt: string) => {
    // This would integrate with your AI photo generation API
    console.log('Generating photo with prompt:', prompt);
    // Example: await generateAIPhoto({ prompt, userId: currentUser.id });
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Sparkles className="w-8 h-8 text-blue-500" />
          <h1 className="text-3xl font-bold text-gray-900">Photo AI Ideas</h1>
        </div>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Explore {samplePhotoAIData.metadata.total_categories} photo categories with {samplePhotoAIData.metadata.total_descriptions} unique prompts to create stunning AI photos
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search categories or keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Types</option>
              {types.map(type => (
                <option key={type} value={type}>{type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
              ))}
            </select>
          </div>
          
          <select
            value={selectedAudience}
            onChange={(e) => setSelectedAudience(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Audiences</option>
            {audiences.map(audience => (
              <option key={audience} value={audience}>{audience.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCategories.map((category) => (
          <div
            key={category.name}
            className="bg-white rounded-xl border border-gray-200 hover:shadow-lg transition-shadow duration-200 cursor-pointer"
            onClick={() => handleCategorySelect(category)}
          >
            <div className="p-6 space-y-4">
              {/* Category Header */}
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <h3 className="font-semibold text-gray-900">{category.display_name}</h3>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs border ${getTypeColor(category.category_info.type)}`}>
                      {getTypeIcon(category.category_info.type)}
                      {category.category_info.type.replace('_', ' ')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <Image className="w-4 h-4" />
                  {category.image_count}
                </div>
              </div>

              {/* Keywords */}
              <div className="flex flex-wrap gap-1">
                {category.keywords.slice(0, 5).map((keyword) => (
                  <span key={keyword} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs">
                    {keyword}
                  </span>
                ))}
                {category.keywords.length > 5 && (
                  <span className="px-2 py-1 text-gray-500 text-xs">
                    +{category.keywords.length - 5} more
                  </span>
                )}
              </div>

              {/* Sample Description */}
              {category.descriptions.length > 0 && (
                <p className="text-sm text-gray-600 line-clamp-2">
                  {category.descriptions[0]}
                </p>
              )}

              {/* Stats */}
              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <span className="text-sm text-gray-500">
                  {category.descriptions.length} prompts
                </span>
                <button className="px-3 py-1 bg-blue-50 text-blue-700 rounded-md text-sm hover:bg-blue-100 transition-colors">
                  Generate Photos
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Category Detail Modal/Panel */}
      {selectedCategory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-gray-900">{selectedCategory.display_name}</h2>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm border ${getTypeColor(selectedCategory.category_info.type)}`}>
                      {getTypeIcon(selectedCategory.category_info.type)}
                      {selectedCategory.category_info.type.replace('_', ' ')}
                    </span>
                    <span className="text-sm text-gray-500">
                      {selectedCategory.descriptions.length} variations • {selectedCategory.image_count} reference images
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              {/* All Keywords */}
              <div className="space-y-2">
                <h3 className="font-medium text-gray-900">Keywords</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedCategory.keywords.map((keyword) => (
                    <span key={keyword} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-md text-sm">
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>

              {/* Photo Prompts */}
              <div className="space-y-4">
                <h3 className="font-medium text-gray-900">Photo Prompts</h3>
                <div className="grid gap-3">
                  {selectedCategory.descriptions.map((description, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg flex items-start justify-between gap-4">
                      <p className="text-sm text-gray-700 flex-1">{description}</p>
                      <button
                        onClick={() => generatePhoto(description)}
                        className="px-3 py-1 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600 transition-colors whitespace-nowrap"
                      >
                        Generate
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {filteredCategories.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No categories found matching your criteria.</p>
        </div>
      )}
    </div>
  );
};

export default PhotoAIIdeasBrowser;
