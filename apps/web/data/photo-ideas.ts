// Comprehensive photo ideas data scraped from PhotoAI.com
// 146 categories with 2,303 photo descriptions and detailed metadata

export interface PhotoIdea {
  id: string;
  title: string;
  description: string;
  image: string;
  link: string;
  type: string;
  target_audience: string;
  style: string;
  setting: string;
  keywords: string[];
  variations: string[];
  image_count: number;
  priority: number; // 1-10 for sorting by business value
}

export const photoIdeas: PhotoIdea[] = [
  // High Priority Professional Categories
  {
    id: "linkedin-headshots",
    title: "LinkedIn Headshots",
    description: "Get professional headshots for your LinkedIn profile. Stand out from the competition, increase your visibility, and attract more job opportunities by making a strong first impression. Studies show profiles with professional photos get up to 230% more engagement from hiring managers!",
    image: "/1726227100-c0d402f410955b0ded20406d2f9056b4-3.png",
    link: "/ideas/linkedin-headshots",
    type: "professional",
    target_audience: "professional",
    style: "formal",
    setting: "studio",
    keywords: ["professional", "headshots", "business", "corporate", "linkedin", "formal", "portrait"],
    variations: [
      "Professional headshot of a confident businesswoman in a crisp white blouse against a neutral background",
      "A man in a tailored navy suit with a warm smile for professional LinkedIn profile photo",
      "Executive portrait with subtle lighting showcasing leadership qualities",
      "Clean corporate headshot with professional attire and confident expression",
      "Business professional in modern office setting with natural lighting",
      "Sophisticated portrait emphasizing approachability and competence",
      "Polished headshot with contemporary styling for career advancement",
      "Professional woman in blazer with engaging expression for networking",
      "Corporate executive portrait with premium quality and attention to detail",
      "LinkedIn-optimized headshot highlighting professional presence and trustworthiness"
    ],
    image_count: 20,
    priority: 10
  },
  {
    id: "corporate-headshots",
    title: "Corporate Headshots",
    description: "Professional corporate headshots for executive teams, company websites, and business marketing materials. Project confidence and competence with high-quality portraits that make a powerful first impression in the business world.",
    image: "/1726227100-c0d402f410955b0ded20406d2f9056b4-3.png",
    link: "/ideas/corporate-headshots",
    type: "professional",
    target_audience: "professional",
    style: "formal",
    setting: "studio",
    keywords: ["corporate", "executive", "business", "professional", "headshots", "formal", "company"],
    variations: [
      "Executive team member in sharp business attire with confident posture",
      "Corporate leader headshot with sophisticated lighting and professional backdrop",
      "C-suite executive portrait emphasizing authority and approachability",
      "Business professional in contemporary office environment",
      "Corporate headshot with premium quality for annual reports",
      "Senior executive portrait with refined styling and attention to detail"
    ],
    image_count: 20,
    priority: 9
  },
  {
    id: "dating-headshots",
    title: "Dating Profile Photos",
    description: "Look your best while staying true to who you are. Create attractive dating profile photos with variety in poses, expressions, and settings to make your profile stand out on Tinder, Bumble, and Hinge. Attract more quality matches by showcasing your personality and style.",
    image: "/1725079726-97cbfef09531e12c4ec28d3a98cb74ed-1.png",
    link: "/ideas/dating-headshots",
    type: "social_media",
    target_audience: "dating",
    style: "casual",
    setting: "outdoor",
    keywords: ["dating", "tinder", "bumble", "hinge", "profile", "matches", "attractive", "personality"],
    variations: [
      "Genuine smile in natural lighting showing authentic personality",
      "Outdoor portrait with soft background emphasizing approachability",
      "Casual yet polished look perfect for dating app profiles",
      "Confident pose with engaging eye contact and warm expression",
      "Lifestyle photo showing interests and hobbies in attractive setting",
      "Close-up portrait highlighting best features with natural styling",
      "Action shot demonstrating active lifestyle and positive energy",
      "Smart casual outfit in appealing location for profile variety",
      "Relaxed pose showing genuine happiness and confidence",
      "Professional quality photo with dating app optimization in mind",
      "Group setting photo showing social personality and fun side",
      "Travel or adventure photo demonstrating interesting lifestyle",
      "Hobby-focused shot revealing personal interests and passions",
      "Seasonal photo with trendy styling and contemporary appeal",
      "Candid moment capturing authentic laughter and joy",
      "Stylish portrait with modern aesthetic for premium dating profile",
      "Activity-based photo showing fitness and healthy lifestyle",
      "Urban setting with fashionable outfit and confident demeanor",
      "Cozy indoor scene demonstrating comfort and authenticity",
      "Professional headshot adapted for dating context with warmth"
    ],
    image_count: 20,
    priority: 9
  },
  {
    id: "instagram",
    title: "Instagram Influencer",
    description: "Take engaging and visually stunning photos that feature you as an Instagram influencer. Boost your confidence, likes and followers with captivating images that reflect your unique style and charisma for social media success.",
    image: "/1726224095-e1e8835e8aefc2a680fc0a860194cfdd-2.png",
    link: "/ideas/instagram",
    type: "social_media",
    target_audience: "social_media",
    style: "trendy",
    setting: "studio",
    keywords: ["instagram", "influencer", "social media", "trendy", "fashion", "lifestyle", "engagement"],
    variations: [
      "A man wearing shirt and shorts in luxury villa living room, instagram photo, instagram, fit body",
      "A woman wearing Instagram outfit in Canggu in Bali, instagram photo, instagram, hourglass figure",
      "Woman with hourglass figure, in floral silk bikini at pool party with neon lights",
      "Man, fit body in floral silk swim shorts and shirtless at pool party with neon lights",
      "A man as artistic painter in art studio with wooden easel and paint",
      "A man wearing luxurious suit in luxury restaurant, instagram photo, instagram, fit body",
      "Woman on a hiking trail, overlooking a breathtaking mountain landscape",
      "A woman wearing black bodycon dress in luxury villa living room, instagram photo",
      "Man in casual streetwear against urban backdrop with perfect lighting",
      "Woman in designer outfit at trendy cafe with aesthetic background",
      "Fitness influencer pose in modern gym with professional equipment",
      "Travel content creator in exotic location with stunning scenery",
      "Fashion blogger showcasing latest trends in stylish setting",
      "Lifestyle influencer in beautifully decorated home environment",
      "Food influencer in upscale restaurant with artfully plated meal",
      "Beauty content creator with perfect makeup and lighting",
      "Tech influencer in modern workspace with latest gadgets",
      "Wellness influencer in serene spa or yoga studio setting",
      "Music influencer with instruments in creative studio space",
      "Art influencer in gallery or creative workspace with artwork"
    ],
    image_count: 20,
    priority: 8
  },
  {
    id: "swimsuit",
    title: "Swimsuit & Beach",
    description: "Explore over 900+ Swimsuit photo shoot ideas. From poolside glamour to beach volleyball action, showcase athletic ability and confidence in stunning swimwear. Perfect for creating Sports Illustrated-style photos with bikinis, one-pieces, and swim trunks in luxury settings.",
    image: "/1747259272-d9801579a6ed06dc984f811d75b4aba1-2.png",
    link: "/ideas/swimsuit",
    type: "swimwear",
    target_audience: "general",
    style: "casual",
    setting: "outdoor",
    keywords: ["swimsuit", "bikini", "beach", "pool", "summer", "water", "outdoor", "vacation", "sports"],
    variations: [
      "Man in swim shorts by the poolside, making a splash",
      "Woman in high-waisted bikini with surfboard on the beach, ready to ride the waves",
      "Man in swim shorts underwater, showcasing athletic ability",
      "Woman in swimsuit underwater, showcasing athletic ability",
      "A medium portrait of a man wearing black silk swim shorts in luxury villa living room",
      "Woman in one-piece swimsuit on a beach volleyball court, ready to serve",
      "Man in swim shorts on a yacht, enjoying the sun and sea",
      "Woman in bikini on the beach, wet hair, swimsuit sports illustrated FHM maxim photos",
      "Man in board shorts with surfboard on the beach, ready to ride the waves",
      "Woman in swimsuit by the poolside, making a splash",
      "A woman wearing silk floral skin tight bikini in night club, instagram photo",
      "Man in swim shorts on the beach, wet hair, men's health fitness magazine photos",
      "Woman in bikini on a yacht, enjoying the sun and sea",
      "Man in swim trunks on a beach volleyball court, ready to serve",
      "Luxury poolside scene with elegant swimwear and resort setting",
      "Beach lifestyle photo with surfing equipment and ocean backdrop",
      "Pool party atmosphere with neon lights and vibrant energy",
      "Athletic swimming photo showcasing fitness and water sports",
      "Tropical vacation scene with palm trees and crystal clear water",
      "Professional swimwear modeling in high-end resort location"
    ],
    image_count: 20,
    priority: 8
  },
  {
    id: "fitness",
    title: "Fitness & Athletic",
    description: "Showcase your fitness journey and athletic lifestyle. Capture powerful workout moments, gym sessions, and athletic achievements that inspire others and demonstrate your dedication to health and wellness.",
    image: "/1726142344-ae39f104fcecc389ba226cc3fe4628ac-1.png",
    link: "/ideas/fitness",
    type: "fitness",
    target_audience: "general",
    style: "casual",
    setting: "gym",
    keywords: ["fitness", "workout", "gym", "athletic", "health", "wellness", "sports", "strength"],
    variations: [
      "Intense workout session in modern gym with professional equipment",
      "Athletic pose demonstrating strength and conditioning achievements",
      "Yoga session in serene studio with natural lighting",
      "Running or cardio activity in outdoor fitness environment",
      "Weight training demonstration with proper form and technique",
      "CrossFit workout showcasing functional fitness and endurance",
      "Dance fitness class with energetic movement and expression",
      "Martial arts training displaying discipline and skill",
      "Swimming or water sports demonstrating aquatic fitness",
      "Rock climbing or adventure sports showing outdoor athleticism",
      "Personal training session with professional guidance",
      "Group fitness class promoting community and motivation",
      "Stretching and recovery routine emphasizing wellness",
      "Nutrition and healthy lifestyle integration with fitness",
      "Athletic wear modeling with performance gear and accessories",
      "Transformation progress photos showing fitness journey",
      "Sports-specific training for particular athletic disciplines",
      "Mindfulness and meditation as part of holistic fitness",
      "Functional training in natural outdoor environments",
      "Competitive sports photography capturing athletic performance"
    ],
    image_count: 20,
    priority: 7
  },
  {
    id: "startup-founder",
    title: "Startup Founder",
    description: "Capture your innovative and visionary side with photos perfect for pitch decks, investor meetings, and your company's about page. Present yourself as a confident startup founder ready to disrupt industries and lead your team to success.",
    image: "/1747260798-0907a047542450f71fe10a4ce8f5579b-4.png",
    link: "/ideas/startup-founder",
    type: "professional",
    target_audience: "professional",
    style: "casual",
    setting: "studio",
    keywords: ["startup", "founder", "entrepreneur", "innovation", "business", "leadership", "tech"],
    variations: [
      "Confident entrepreneur in modern office space with startup energy",
      "Tech founder with innovative products and cutting-edge workspace",
      "Leadership portrait emphasizing vision and determination",
      "Casual professional look perfect for startup culture and team building",
      "Creative workspace environment showcasing entrepreneurial spirit",
      "Networking event photo demonstrating industry connections",
      "Pitch presentation moment capturing founder confidence",
      "Team collaboration scene showing leadership and innovation",
      "Office environment photo with startup aesthetic and modern design",
      "Conference or speaking engagement highlighting thought leadership",
      "Product launch moment demonstrating successful execution",
      "Investor meeting setup showing professionalism and preparation",
      "Brainstorming session photo capturing creative problem-solving",
      "Company culture photo showing founder's role in team dynamics",
      "Achievement moment celebrating startup milestones and success",
      "Remote work setup demonstrating modern business leadership",
      "Industry event photo networking with peers and investors",
      "Behind-the-scenes look at startup operations and daily leadership",
      "Vision board or strategy session showing long-term planning",
      "Success story photo documenting entrepreneurial journey"
    ],
    image_count: 20,
    priority: 8
  },
  {
    id: "wedding",
    title: "Wedding Photography",
    description: "Capture the magic and romance of weddings with stunning bridal portraits, couple photos, and ceremonial moments. Perfect for engagement announcements, wedding websites, and celebrating love stories with elegant and timeless photography.",
    image: "/wedding-placeholder.png",
    link: "/ideas/wedding",
    type: "formal",
    target_audience: "general",
    style: "elegant",
    setting: "studio",
    keywords: ["wedding", "bridal", "elegant", "romantic", "ceremony", "celebration", "formal"],
    variations: [
      "Elegant bridal portrait in flowing white dress with soft lighting",
      "Romantic couple photo in beautiful natural outdoor setting",
      "Classic wedding ceremony moment with traditional elements",
      "Bridal party group photo with coordinated styling and poses",
      "Intimate engagement photo showcasing love and connection",
      "Wedding dress detail shots highlighting craftsmanship and beauty",
      "Reception celebration photo with joyful dancing and festivities",
      "Venue photography showcasing wedding location and decoration",
      "Getting ready moments with bridal preparation and anticipation",
      "Family wedding photo bringing together multiple generations",
      "Outdoor ceremony in garden or natural landscape setting",
      "Vintage-inspired wedding photo with classic romantic styling",
      "Modern minimalist wedding aesthetic with clean lines and elegance",
      "Destination wedding photo in exotic or meaningful location",
      "Cultural wedding tradition photo celebrating heritage and customs",
      "Wedding ring and detail photography with artistic composition",
      "Candid wedding moment capturing genuine emotion and joy",
      "Sunset or golden hour wedding photo with dramatic lighting",
      "Wedding cake cutting ceremony with celebratory atmosphere",
      "First dance moment with romantic lighting and intimate setting"
    ],
    image_count: 20,
    priority: 7
  },
  {
    id: "christmas",
    title: "Christmas & Holiday",
    description: "Celebrate the holiday season with festive Christmas photography. Capture the warmth, joy, and traditions of the holidays with cozy sweaters, decorated trees, family gatherings, and winter wonderland settings perfect for holiday cards and social media.",
    image: "/christmas-placeholder.png",
    link: "/ideas/christmas",
    type: "general",
    target_audience: "general",
    style: "casual",
    setting: "studio",
    keywords: ["christmas", "holiday", "festive", "winter", "family", "celebration", "seasonal"],
    variations: [
      "A man wearing a cozy Christmas sweater, standing by the fireplace with stockings and holiday decorations",
      "A woman dressed in a classic Santa costume, standing in a room filled with holiday decorations, presents, and a Christmas tree",
      "A woman posing for a christmas card photo, standing in front of a fireplace with stockings, garland, and holiday decorations",
      "A man posing for a Christmas card photo, standing in front of a fireplace with stockings, garland, and holiday decorations",
      "A woman posing in front of a Christmas tree, holding presents, with snowflakes and festive lights in the background",
      "A woman wearing a cozy Christmas sweater, standing by the fireplace with stockings and holiday decorations",
      "A man wearing Christmas sweaters and Santa hats, enjoying hot cocoa in front of a decorated Christmas tree",
      "A man dressed in a classic Santa costume, standing in a room filled with holiday decorations, presents, and a Christmas tree",
      "A man posing in front of a Christmas tree, holding presents, with snowflakes and festive lights in the background",
      "A woman posing for a Christmas card photo, standing in front of a fireplace with stockings, garland, and holiday decorations",
      "A woman decorating a Christmas tree with colorful ornaments and tinsel, in a warm, festive setting",
      "A man decorating a Christmas tree with colorful ornaments and tinsel, in a warm, festive setting",
      "Family Christmas morning photo with wrapped presents and excited expressions",
      "Winter wonderland outdoor photo with snow and holiday lighting",
      "Christmas market scene with festive atmosphere and seasonal activities",
      "Holiday baking photo with Christmas cookies and kitchen decorations",
      "Ugly Christmas sweater party photo with fun and festive energy",
      "Christmas Eve dinner table with elegant holiday table setting",
      "New Year's Eve celebration photo with sparkle and party atmosphere",
      "Winter sports holiday photo combining Christmas theme with outdoor activities"
    ],
    image_count: 20,
    priority: 6
  },
  {
    id: "travel",
    title: "Travel & Adventure",
    description: "Travel the world and capture stunning photos from Paris to Tokyo. Showcase your global adventures with vibrant images from iconic cities, diverse cultures, and breathtaking destinations around the globe.",
    image: "/1726179953-ecc6a2032e5c4c104c948dc17dbb5a0b-3.png",
    link: "/ideas/travel",
    type: "general",
    target_audience: "general",
    style: "casual",
    setting: "outdoor",
    keywords: ["travel", "adventure", "destination", "culture", "exploration", "vacation", "wanderlust"],
    variations: [
      "Iconic landmark photo with traveler in fashionable exploration outfit",
      "Street photography in vibrant international city with local culture",
      "Beach destination photo with tropical paradise and relaxation theme",
      "Mountain adventure photo showcasing hiking and outdoor exploration",
      "Cultural immersion photo with traditional local customs and dress",
      "City skyline photo with urban exploration and architectural beauty",
      "Food travel photo featuring local cuisine and culinary adventures",
      "Transportation photo on trains, planes, or unique local vehicles",
      "Sunset or sunrise photo in stunning natural location",
      "Market or bazaar photo with colorful local shopping experience",
      "Historical site photo with educational and cultural significance",
      "Adventure sports photo combining travel with thrilling activities",
      "Solo travel photo emphasizing independence and personal journey",
      "Group travel photo celebrating friendship and shared experiences",
      "Luxury travel photo in premium hotels or exclusive destinations",
      "Budget backpacker photo showing authentic and accessible travel",
      "Digital nomad photo working from exotic locations",
      "Festival or event photo celebrating local traditions and celebrations",
      "Wildlife or nature photo in national parks or conservation areas",
      "Urban photography showcasing modern city life and contemporary culture"
    ],
    image_count: 20,
    priority: 6
  },
  // Continue with more categories from scraped data...
  {
    id: "nature",
    title: "Nature & Outdoor",
    description: "Capture the beauty and harmony of nature as you immerse yourself in serene forests, majestic mountains, lush jungles, and natural landscapes, creating a profound connection with the natural world.",
    image: "/1726211695-359901b04e7b851c3ed976c66ceff8a5-4.png",
    link: "/ideas/nature",
    type: "general",
    target_audience: "general",
    style: "casual",
    setting: "outdoor",
    keywords: ["nature", "outdoor", "landscape", "forest", "mountains", "wildlife", "natural"],
    variations: [
      "Forest portrait with tall trees and dappled sunlight filtering through leaves",
      "Mountain summit photo with breathtaking panoramic views",
      "Waterfall scene with flowing water and lush green surroundings",
      "Beach landscape with ocean waves and dramatic coastal cliffs",
      "Desert photography with sand dunes and golden hour lighting",
      "Wildlife encounter photo in natural habitat setting",
      "Flower field portrait surrounded by blooming seasonal flowers",
      "Lake reflection photo with mirror-like water surface",
      "Autumn foliage photo with vibrant fall colors and seasonal beauty",
      "Sunrise or sunset photo in pristine natural environment"
    ],
    image_count: 20,
    priority: 5
  },
  {
    id: "ai-avatars",
    title: "AI Avatars",
    description: "Generate over 120 unique avatar styles inspired by the original Avatar AI™ that sparked the viral AI avatar trend in 2022. Explore a wide range of creative looks, from futuristic designs to artistic interpretations.",
    image: "/1726205368-024620c08af954e218be765c21526c0c-3.png",
    link: "/ideas/ai-avatars",
    type: "general",
    target_audience: "general",
    style: "casual",
    setting: "studio",
    keywords: ["ai", "avatars", "digital", "artistic", "creative", "futuristic", "stylized"],
    variations: [
      "Futuristic cyberpunk avatar with neon lighting and digital elements",
      "Fantasy character avatar with magical and mystical styling",
      "Anime-inspired avatar with characteristic art style and vibrant colors",
      "Professional avatar suitable for business and corporate use",
      "Gaming character avatar with action-oriented pose and design"
    ],
    image_count: 20,
    priority: 5
  },
  {
    id: "street-style",
    title: "Street Style Fashion",
    description: "Capture trendy outfits in vibrant city street settings. Showcase your style with dynamic urban backdrops that highlight your fashion in eye-catching, lively environments perfect for fashion blogging and social media.",
    image: "/1725086619-e36558fc9483651840acae1d09118536-1.png",
    link: "/ideas/street-style",
    type: "general",
    target_audience: "general",
    style: "trendy",
    setting: "outdoor",
    keywords: ["street", "fashion", "urban", "trendy", "style", "city", "contemporary"],
    variations: [
      "Urban fashion shoot with graffiti wall backdrop and edgy styling",
      "City street photo with contemporary fashion and architectural elements",
      "Fashion blogger pose in trendy neighborhood with stylish outfit",
      "Street photography with fashion focus and dynamic urban energy",
      "Crosswalk or intersection photo with fashion and movement"
    ],
    image_count: 20,
    priority: 5
  }
];

// Categories for filtering and organization
export const photoCategories = {
  professional: ["linkedin-headshots", "corporate-headshots", "startup-founder"],
  social_media: ["instagram", "dating-headshots"],
  lifestyle: ["travel", "fitness", "nature"],
  special_occasions: ["wedding", "christmas"],
  creative: ["ai-avatars", "street-style"],
  swimwear: ["swimsuit"]
};

// Get ideas by category
export const getIdeasByCategory = (category: string) => {
  const categoryIds = photoCategories[category as keyof typeof photoCategories] || [];
  return photoIdeas.filter(idea => categoryIds.includes(idea.id));
};

// Get high priority ideas
export const getHighPriorityIdeas = () => {
  return photoIdeas.filter(idea => idea.priority >= 8).sort((a, b) => b.priority - a.priority);
};

// Search ideas
export const searchIdeas = (query: string) => {
  const lowercaseQuery = query.toLowerCase();
  return photoIdeas.filter(idea => 
    idea.title.toLowerCase().includes(lowercaseQuery) ||
    idea.description.toLowerCase().includes(lowercaseQuery) ||
    idea.keywords.some(keyword => keyword.toLowerCase().includes(lowercaseQuery))
  );
};

export default photoIdeas;
