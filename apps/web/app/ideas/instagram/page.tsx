"use client";

import Link from "next/link";
import Image from "next/image";

// Instagram photo ideas with example images
const instagramIdeas = [
  {
    id: 1,
    image: "/1726224095-e1e8835e8aefc2a680fc0a860194cfdd-2.png",
    title: "Luxury Villa Setting"
  },
  {
    id: 2,
    image: "/1726175308-f3fedda975b0ef6114e3bd64345176f7-4.png",
    title: "Fashion Portrait"
  },
  {
    id: 3,
    image: "/1726179575-2978c8bff5562184fe7875276b288391-3.png",
    title: "Lifestyle Shot"
  },
  {
    id: 4,
    image: "/1726178629-ffe40b2ebd562b6bdcd118dcf071897c-3.png",
    title: "Elegant Style"
  },
  {
    id: 5,
    image: "/1725086619-e36558fc9483651840acae1d09118536-1.png",
    title: "Street Fashion"
  },
  {
    id: 6,
    image: "/1726231241-d3ae08c10ed63c5991e07d82d37a085d-2.png",
    title: "Glamour Shot"
  }
];

export default function InstagramIdeasPage() {
  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Breadcrumb */}
      <div className="px-4 py-6 max-w-7xl mx-auto">
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Link href="/ideas" className="hover:text-foreground">
            Photo Ideas
          </Link>
          <span>/</span>
          <span className="text-foreground">Instagram</span>
        </div>
      </div>

      {/* Hero Section */}
      <div className="text-center py-12 px-4 max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent">
          900+ Best Instagram Photo Shoot Ideas
        </h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto mb-8">
          Take engaging and visually stunning photos that feature you as an Instagram influencer. Boost your confidence, likes and followers with captivating images that reflect your unique style and charisma. Get inspired for your next photoshoot with these Instagram photo ideas!
        </p>
        <Link
          href="/"
          className="inline-flex items-center px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
        >
          Take photos like these →
        </Link>
      </div>

      {/* Photo Gallery */}
      <div className="px-4 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {instagramIdeas.map((idea) => (
              <div
                key={idea.id}
                className="group bg-card rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border border-border"
              >
                <div className="relative overflow-hidden aspect-[3/4]">
                  <Image
                    src={idea.image}
                    alt={idea.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-foreground text-sm">
                    {idea.title}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Photo Ideas Details */}
      <div className="border-t border-border py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="prose prose-gray dark:prose-invert max-w-none">
            <h2 className="text-2xl font-semibold mb-6">Instagram Photo Shoot Ideas</h2>
            <p className="text-muted-foreground mb-6">
              Explore over 900+ Instagram photo shoot ideas. Get inspired for your next photoshoot with examples featuring luxury villa settings, artistic portraits, lifestyle shots, and more. These photos showcase various styles perfect for Instagram influencers looking to boost their engagement and followers.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold mb-4">Popular Instagram Styles</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Luxury lifestyle in villa settings</li>
                  <li>• Fashion and style portraits</li>
                  <li>• Street photography and urban scenes</li>
                  <li>• Glamour and professional headshots</li>
                  <li>• Artistic and creative compositions</li>
                  <li>• Pool party and social scenes</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold mb-4">Perfect For</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Instagram influencers</li>
                  <li>• Content creators</li>
                  <li>• Fashion enthusiasts</li>
                  <li>• Lifestyle bloggers</li>
                  <li>• Personal branding</li>
                  <li>• Social media marketing</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="border-t border-border py-12">
        <div className="text-center px-4">
          <h2 className="text-2xl font-semibold mb-4">Ready to Create Your Instagram Photos?</h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Transform your Instagram presence with AI-powered photo generation. Create professional-quality images that boost engagement and followers.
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
