"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useMemo } from "react";
import { Search, Filter } from "lucide-react";

// Import complete scraped data
import { photoIdeas, photoCategories, searchIdeas, getIdeasByCategory } from "../../data/photo-ideas-complete";

// Legacy data for fallback if needed
const legacyPhotoIdeas = [
  {
    id: "tinder",
    title: "Tinder",
    description: "Look your best while staying true to who you are. Take photos with a variety of poses, playful expressions, and vibrant colors to make your dating profile stand out. Attract more matches on apps like Tinder, Bumble, and Hinge by showcasing your unique personality and style, helping you create a more engaging and appealing profile",
    image: "/1725079726-97cbfef09531e12c4ec28d3a98cb74ed-1.png",
    link: "/ideas/tinder"
  },
  {
    id: "instagram",
    title: "Instagram",
    description: "Take engaging and visually stunning photos that feature you as an Instagram influencer. Boost your confidence, likes and followers with captivating images that reflect your unique style and charisma",
    image: "/1726224095-e1e8835e8aefc2a680fc0a860194cfdd-2.png",
    link: "/ideas/instagram"
  },
  {
    id: "college-party",
    title: "College Party",
    description: "Relive the wild, candid moments of college parties with this photo pack featuring you. Flash-lit, spontaneous, and full of real energy—think red solo cups, messy kitchens, and friends everywhere",
    image: "/1752343129-3f813ce920328fe37ca73cd4340d76cc-4.png",
    link: "/ideas/college-party"
  },
  {
    id: "ai-photography",
    title: "AI Photography",
    description: "Create stunning artistic photography portraits with AI. Professional lighting, creative compositions, and artistic flair bring your photos to life",
    image: "/1749314805-5708c838963e46a980ee952170c53b1c-1.png",
    link: "/ideas/ai-photography"
  },
  {
    id: "ai-dating-photos",
    title: "AI Dating",
    description: "Use AI to generate better dating photos for Tinder, Bumble and Hinge. Get more matches and make your dating profile stand out on dating apps with personalized, high-quality images. Experiment with different poses, outfits, and settings to showcase your best self and increase your chances of finding love",
    image: "/1726175308-f3fedda975b0ef6114e3bd64345176f7-4.png",
    link: "/ideas/ai-dating-photos"
  },
  {
    id: "luxury-lifestyle",
    title: "Luxury Lifestyle",
    description: "Enter into a world of elegance and sophistication. Showcase expensive outfits, lavish settings, and a lifestyle of infinite opulence as a luxury lifestyle influencer living in Dubai",
    image: "/1735427700-ad8881fe79cf3cbac580bd486b50aaaf-1.png",
    link: "/ideas/luxury-lifestyle"
  },
  {
    id: "instant-camera",
    title: "Instant Camera",
    description: "Instant film camera photographs with a classic analog camera for a vintage, timeless look. Not affiliated with Polaroid or Instax. Capture moments with an authentic, nostalgic feel that stands out in a digital age",
    image: "/1725075270-d47d4bf8857f19a2aa546d426e4927fa-1.png",
    link: "/ideas/instant-camera"
  },
  {
    id: "ai-model-agency",
    title: "The World's First AI Model Agency",
    description: "Welcome to the World's First AI Model Agency on Photo AI! Save thousands on travel costs, photographer fees, and model expenses by creating professional shoots from home. Our diverse roster of AI models is available for photoshoots, fashion campaigns, and video projects worldwide. Whether you need high-fashion editorials, commercial shoots, or creative collaborations, our AI models bring professional quality and versatility to any project - all without the cost of flying crews and models around the world",
    image: "/1749399376-4565cc33ab01a5791f4f02644cc31c73-2.png",
    link: "/ideas/ai-model-agency"
  },
  {
    id: "old-money",
    title: "Old Money",
    description: "Transform yourself into the old money aesthetic with elegant preppy styles, reminiscent of Gossip Girl mixed with Ivy League charm. Capture the look while playing tennis at the country club, showcasing timeless sophistication and class",
    image: "/1726178629-ffe40b2ebd562b6bdcd118dcf071897c-3.png",
    link: "/ideas/old-money"
  },
  {
    id: "ai-selfies",
    title: "AI Selfies",
    description: "Create AI-generated selfies that capture your best angles and expressions. Personalize your look with unique styles and settings, giving you perfect selfies every time without the hassle",
    image: "/1726179575-2978c8bff5562184fe7875276b288391-3.png",
    link: "/ideas/ai-selfies"
  },
  {
    id: "ai-influencer-generator",
    title: "AI Influencer Generator",
    description: "Design your own AI influencer from scratch—customizing every detail from their look to their personality. Generate stunning photos and videos, make them speak in lifelike AI-generated videos, and bring them to life across social media. Whether you want a luxury fashion model, a fitness icon, or a viral digital persona, your AI influencer can engage audiences, grow a following, and even monetize on platforms like Instagram, TikTok, and OnlyFans. Turn creativity into profit with the future of digital influencers",
    image: "/1739300815-ceccd3b66c68b332ed8dba2bc6c31a07-1.png",
    link: "/ideas/ai-influencer-generator"
  },
  {
    id: "startup-founder",
    title: "Startup Founder Headshots",
    description: "Capture your innovative and visionary side with photos perfect for pitch decks, investor meetings, and your company's about page. Present yourself as a confident startup founder ready to disrupt industries and lead your team to success. These photos will help you build credibility and make a strong impression in the startup ecosystem",
    image: "/1747260798-0907a047542450f71fe10a4ce8f5579b-4.png",
    link: "/ideas/startup-founder"
  },
  {
    id: "badoo",
    title: "Badoo",
    description: "Look your best while staying true to who you are. Take photos with a variety of poses, playful expressions, and vibrant colors to make your dating profile stand out. Attract more matches on Badoo by showcasing your unique personality and style, helping you create a more engaging and appealing profile",
    image: "/1743547461-8c386e88ed3bb62ccdaed45042f9d620-4.png",
    link: "/ideas/badoo"
  },
  {
    id: "street-style",
    title: "Street Style",
    description: "Capture trendy outfits in vibrant city street settings. Showcase your style with dynamic urban backdrops that highlight your fashion in eye-catching, lively environments",
    image: "/1725086619-e36558fc9483651840acae1d09118536-1.png",
    link: "/ideas/street-style"
  },
  {
    id: "glamour",
    title: "Glamour",
    description: "Immerse yourself in a glamour photo shoot, where your allure is captured through striking poses, captivating lighting, and provocative outfits",
    image: "/1726231241-d3ae08c10ed63c5991e07d82d37a085d-2.png",
    link: "/ideas/glamour"
  },
  {
    id: "hinge",
    title: "Hinge",
    description: "Hinge is about authenticity and real conversations. Capture moments that reflect who you are—whether you're relaxing with friends, exploring a new spot, or indulging in your hobbies—and showcase your true personality to spark deeper connections",
    image: "/1738957241-32e7e266590bfbe0d85f52fe46229e13-2.png",
    link: "/ideas/hinge"
  },
  {
    id: "beach-bikini",
    title: "Beach Bikini",
    description: "Sizzle this summer with a hot bikini beach photoshoot. Capture your confidence and allure in stunning beach settings, perfect for a bold and playful look",
    image: "/1747259272-d9801579a6ed06dc984f811d75b4aba1-2.png",
    link: "/ideas/beach-bikini"
  },
  {
    id: "virtual-try-on-clothes",
    title: "Virtual Try On Clothes",
    description: "Explore a catalog of outfits and try on different styles to see what fits you best. Use AI to visualize how various clothes look on you before making a choice. Upload any clothing item and try it on with AI!",
    image: "/1726225839-7957ce6e7110c1a7f53cf05a3755bb80-2.png",
    link: "/ideas/virtual-try-on-clothes"
  },
  {
    id: "mykonos-nights",
    title: "Mykonos Nights",
    description: "Experience the enchanting nightlife of Mykonos through AI-generated photorealistic images that capture you against the backdrop of Greece's most glamorous island. These stunning visuals showcase your style amidst the iconic white architecture and vibrant Mediterranean atmosphere, all bathed in a warm evening glow",
    image: "/1747427427-c8606bab67a06ae75036acb4eecae97d-3.png",
    link: "/ideas/mykonos-nights"
  },
  {
    id: "nature",
    title: "Nature",
    description: "Capture the beauty and harmony of nature as the model immerses themselves in serene forests, majestic mountains, lush jungles, and more, creating a profound connection with the natural world",
    image: "/1726211695-359901b04e7b851c3ed976c66ceff8a5-4.png",
    link: "/ideas/nature"
  },
  {
    id: "headshots",
    title: "Professional Headshots",
    description: "Get a professional look with headshots you can use on your LinkedIn. Stand out from the competition, increase your visibility, attract more job offers by making a strong first impression. Studies show profiles with professional-looking photos get up to 230% more engagement from hiring managers! This pack is sponsored by RemoteOK.com™ where you can find a remote job",
    image: "/1726227100-c0d402f410955b0ded20406d2f9056b4-3.png",
    link: "/ideas/headshots"
  },
  {
    id: "ai-avatars",
    title: "Avatar AI™",
    description: "Generate over 120 unique avatar styles inspired by the original Avatar AI™ that sparked the viral AI avatar trend in 2022. Explore a wide range of creative looks, from futuristic designs to artistic interpretations, and personalize your digital identity with cutting-edge AI-generated avatars",
    image: "/1726205368-024620c08af954e218be765c21526c0c-3.png",
    link: "/ideas/ai-avatars"
  },
  {
    id: "travel",
    title: "Travel",
    description: "Travel the world and capture stunning photos from Paris to Tokyo. Showcase your global adventures with vibrant images from iconic cities and diverse cultures",
    image: "/1726179953-ecc6a2032e5c4c104c948dc17dbb5a0b-3.png",
    link: "/ideas/travel"
  },
  {
    id: "parisian-romance",
    title: "Parisian Romance",
    description: "Capture you amidst the romantic city's charm. These stunning visuals highlight your personal style against iconic French landmarks and scenery. Ideal for anyone fantasizing about a Parisian getaway without leaving home",
    image: "/1726179953-ecc6a2032e5c4c104c948dc17dbb5a0b-3.png",
    link: "/ideas/parisian-romance"
  },
  {
    id: "hair-scarves",
    title: "Hair Scarves",
    description: "Try on a variety of elegant hair scarves without buying them through these AI-generated photorealistic images of yourself wearing them. Experiment with beautiful silk scarves in different sophisticated styles that fully cover your hair, ideal for adding a touch of glamour to your dating profile or social media without the commitment of purchasing",
    image: "/1726178692-64ca4bbfa285fbd7b8b4d86fc8415311-1.png",
    link: "/ideas/hair-scarves"
  },
  {
    id: "flight-attendant",
    title: "Flight Attendant",
    description: "Imagine your glamorous life as a flight attendant through AI-generated photorealistic images that capture you in the skies. These stunning visuals showcase your professional style in various airline settings, from serving passengers to enjoying layovers in exotic destinations around the world",
    image: "/1726175308-f3fedda975b0ef6114e3bd64345176f7-4.png",
    link: "/ideas/flight-attendant"
  },
  {
    id: "ramadan",
    title: "Ramadan",
    description: "Celebrate the holy month of Ramadan with this beautiful photo collection. Capture the spiritual essence, warmth, and traditions of this sacred Islamic observance with elegant portraits featuring lanterns, crescent moons, and festive decorations",
    image: "/1747602917-46d3fc6e724753d13b4b4d2a401c4f79-4.png",
    link: "/ideas/ramadan"
  },
  {
    id: "ai-protests",
    title: "AI Protests",
    description: "Step into the energy and passion of global protests against AI and take a stand. From holding bold signs to marching in massive crowds, you are part of the rising movement fighting against artificial intelligence content. Perfect for editorial content, news imagery, and raising awareness about the impact of AI on society, this pack puts you at the center of the action",
    image: "/1754596844-10ff91d8d2b7e5b1e802be72b3660cd8-3.png",
    link: "/ideas/ai-protests"
  },
  {
    id: "ai-furry-generator",
    title: "AI Furry Generator",
    description: "Generate your ideal fursona with AI! Transform into anthropomorphic animal characters featuring popular species like wolves, foxes, cats, red pandas and dragons. Create detailed furry avatars with expressive features, stylish outfits, and vibrant personalities",
    image: "/1754599720-a17209afd0d5677b7163e136d9c14aeb-2.png",
    link: "/ideas/ai-furry-generator"
  },
  {
    id: "swimsuit",
    title: "Swimsuit",
    description: "Explore over 900+ Swimsuit photo shoot ideas. From poolside glamour to beach volleyball action, showcase athletic ability and confidence in stunning swimwear. Perfect for creating Sports Illustrated-style photos with bikinis, one-pieces, and swim trunks in luxury settings",
    image: "/1747259272-d9801579a6ed06dc984f811d75b4aba1-2.png",
    link: "/ideas/swimsuit"
  },
  {
    id: "bumble",
    title: "Bumble",
    description: "Create the perfect Bumble dating profile photos that help you make meaningful connections. Show your authentic self with photos that spark conversations and attract quality matches who share your interests and values",
    image: "/1726175308-f3fedda975b0ef6114e3bd64345176f7-4.png",
    link: "/ideas/bumble"
  },
  {
    id: "fitness",
    title: "Fitness",
    description: "Showcase your fitness journey and athletic lifestyle. Capture powerful workout moments, gym sessions, and athletic achievements that inspire others and demonstrate your dedication to health and wellness",
    image: "/1726142344-ae39f104fcecc389ba226cc3fe4628ac-1.png",
    link: "/ideas/fitness"
  },
  {
    id: "business",
    title: "Business",
    description: "Professional business portraits for corporate websites, LinkedIn profiles, and marketing materials. Project confidence and competence with executive headshots that make a powerful first impression",
    image: "/1726227100-c0d402f410955b0ded20406d2f9056b4-3.png",
    link: "/ideas/business"
  }
];

export default function IdeasPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [displayCount, setDisplayCount] = useState(50);

  // Filter and search ideas
  const filteredIdeas = useMemo(() => {
    let ideas = photoIdeas;
    
    // Apply search filter
    if (searchTerm.trim()) {
      ideas = searchIdeas(searchTerm);
    }
    
    // Apply category filter
    if (selectedCategory !== "all") {
      const categoryIds = photoCategories[selectedCategory as keyof typeof photoCategories] || [];
      ideas = ideas.filter(idea => categoryIds.includes(idea.id));
    }
    
    return ideas.slice(0, displayCount);
  }, [searchTerm, selectedCategory, displayCount]);

  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Hero Section */}
      <div className="text-center py-12 px-4 max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent">
          Photo Shoot Ideas
        </h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto mb-6">
          Discover <strong>146 categories</strong> with <strong>2,303+ photo ideas</strong> scraped from PhotoAI.com. Get inspired for your next photoshoot with professional examples, outfits, settings and poses. Browse through categories or{" "}
          <Link href="/" className="text-primary hover:underline">
            start creating your own unique photos
          </Link>{" "}
          with 100xPhotos!
        </p>
        
        {/* Search and Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <input
              type="text"
              placeholder="Search photo ideas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          
          {/* Category Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="pl-10 pr-8 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary min-w-[160px]"
            >
              <option value="all">All Categories</option>
              <option value="professional">Professional ({photoCategories.professional?.length || 0})</option>
              <option value="social_media">Social Media ({photoCategories.social_media?.length || 0})</option>
              <option value="swimwear">Swimwear ({photoCategories.swimwear?.length || 0})</option>
              <option value="fitness">Fitness ({photoCategories.fitness?.length || 0})</option>
              <option value="vintage">Vintage ({photoCategories.vintage?.length || 0})</option>
              <option value="formal">Formal ({photoCategories.formal?.length || 0})</option>
              <option value="general">General (20)</option>
            </select>
          </div>
        </div>
        
        {/* Results Count */}
        <div className="mt-4 text-sm text-muted-foreground">
          Showing {filteredIdeas.length} of {photoIdeas.length} categories
          {searchTerm && ` for "${searchTerm}"`}
          {selectedCategory !== "all" && ` in ${selectedCategory.replace('_', ' ')}`}
        </div>
      </div>

      {/* Pinterest Grid */}
      <div className="px-4 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 2xl:columns-5 gap-4 space-y-4">
            {filteredIdeas.map((idea) => (
              <div
                key={idea.id}
                className="break-inside-avoid mb-4"
              >
                <Link
                  href={idea.link}
                  className="group block bg-card rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border border-border"
                >
                  {/* Image */}
                  <div className="relative overflow-hidden">
                    <Image
                      src={idea.image}
                      alt={idea.title}
                      width={400}
                      height={533}
                      className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                      onError={(e) => {
                        // Fallback to a default image if image fails to load
                        const target = e.target as HTMLImageElement;
                        target.src = "/1726224095-e1e8835e8aefc2a680fc0a860194cfdd-2.png";
                      }}
                    />
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                        {idea.title}
                      </h3>
                      {idea.priority >= 8 && (
                        <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded-full">
                          Hot
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-2">
                      {idea.description}
                    </p>
                    {idea.variations && idea.variations.length > 0 && (
                      <div className="text-xs text-muted-foreground">
                        {idea.variations.length} variations • {idea.keywords?.slice(0, 3).join(', ')}
                      </div>
                    )}
                  </div>
                </Link>
              </div>
            ))}
          </div>
          
          {/* Load More Button */}
          {filteredIdeas.length < photoIdeas.length && displayCount < filteredIdeas.length && (
            <div className="text-center mt-12">
              <button
                onClick={() => setDisplayCount(prev => prev + 50)}
                className="px-6 py-3 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors"
              >
                Load More ({photoIdeas.length - displayCount} remaining)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Statistics Section */}
      <div className="border-t border-border py-12 bg-muted/20">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold mb-2">Complete PhotoAI Ideas Collection</h2>
            <p className="text-muted-foreground">
              We've scraped and analyzed the entire PhotoAI.com ideas database
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="bg-background rounded-lg p-6 border border-border">
              <div className="text-3xl font-bold text-primary mb-2">146</div>
              <div className="text-sm text-muted-foreground">Total Categories</div>
            </div>
            <div className="bg-background rounded-lg p-6 border border-border">
              <div className="text-3xl font-bold text-primary mb-2">2,303</div>
              <div className="text-sm text-muted-foreground">Photo Descriptions</div>
            </div>
            <div className="bg-background rounded-lg p-6 border border-border">
              <div className="text-3xl font-bold text-primary mb-2">17</div>
              <div className="text-sm text-muted-foreground">Professional Categories</div>
            </div>
            <div className="bg-background rounded-lg p-6 border border-border">
              <div className="text-3xl font-bold text-primary mb-2">2,884</div>
              <div className="text-sm text-muted-foreground">Reference Images</div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="border-t border-border py-12">
        <div className="text-center px-4">
          <h2 className="text-2xl font-semibold mb-4">Ready to Create Your Own Photos?</h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Transform your photos with AI-powered enhancement and editing tools. Get started today!
          </p>
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
          >
            Start Creating →
          </Link>
        </div>
      </div>
    </div>
  );
}
