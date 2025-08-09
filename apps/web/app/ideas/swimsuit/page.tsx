"use client";

import Link from "next/link";
import Image from "next/image";

// Swimsuit photo ideas with example images
const swimsuitIdeas = [
  {
    id: 1,
    image: "/1747259272-d9801579a6ed06dc984f811d75b4aba1-2.png",
    title: "Beach Bikini Glamour"
  },
  {
    id: 2,
    image: "/1726142344-ae39f104fcecc389ba226cc3fe4628ac-1.png",
    title: "Athletic Swimwear"
  },
  {
    id: 3,
    image: "/1726175308-f3fedda975b0ef6114e3bd64345176f7-4.png",
    title: "Poolside Fashion"
  },
  {
    id: 4,
    image: "/1725086619-e36558fc9483651840acae1d09118536-1.png",
    title: "Beach Volleyball Style"
  },
  {
    id: 5,
    image: "/1726231241-d3ae08c10ed63c5991e07d82d37a085d-2.png",
    title: "Luxury Pool Setting"
  },
  {
    id: 6,
    image: "/1726224095-e1e8835e8aefc2a680fc0a860194cfdd-2.png",
    title: "Summer Vibes"
  }
];

export default function SwimfitIdeasPage() {
  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Breadcrumb */}
      <div className="px-4 py-6 max-w-7xl mx-auto">
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Link href="/ideas" className="hover:text-foreground">
            Photo Ideas
          </Link>
          <span>/</span>
          <span className="text-foreground">Swimsuit</span>
        </div>
      </div>

      {/* Hero Section */}
      <div className="text-center py-12 px-4 max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent">
          900+ Best Swimsuit Photo Shoot Ideas
        </h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto mb-8">
          Explore over 900+ Swimsuit photo shoot ideas. From poolside glamour to beach volleyball action, showcase athletic ability and confidence in stunning swimwear. Perfect for creating Sports Illustrated-style photos with bikinis, one-pieces, and swim trunks in luxury settings.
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
            {swimsuitIdeas.map((idea) => (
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
            <h2 className="text-2xl font-semibold mb-6">Swimsuit Photo Shoot Ideas</h2>
            <p className="text-muted-foreground mb-6">
              Get inspired for your next photoshoot with these swimsuit photo ideas. Whether you're looking for poolside glamour, beach volleyball action, or underwater athletic shots, these examples showcase confidence and style in various swimwear settings.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold mb-4">Popular Swimsuit Styles</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Beach bikini and one-piece glamour</li>
                  <li>• Poolside luxury villa settings</li>
                  <li>• Athletic swimwear for sports</li>
                  <li>• Beach volleyball action shots</li>
                  <li>• Underwater photography</li>
                  <li>• Sports Illustrated style photos</li>
                  <li>• High-waisted bikini with surfboard</li>
                  <li>• Yacht and luxury settings</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold mb-4">Perfect For</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Fitness enthusiasts</li>
                  <li>• Beach and pool photography</li>
                  <li>• Athletic modeling</li>
                  <li>• Summer content creation</li>
                  <li>• Vacation photography</li>
                  <li>• Sports and lifestyle brands</li>
                  <li>• Swimwear marketing</li>
                  <li>• Body positivity campaigns</li>
                </ul>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-4">Featured Styles</h3>
              <div className="grid md:grid-cols-3 gap-4 text-sm text-muted-foreground">
                <div>
                  <h4 className="font-semibold text-foreground mb-2">Beach & Ocean</h4>
                  <p>Woman in swimsuit by the poolside, making a splash. Beach volleyball court action shots. High-waisted bikini with surfboard on the beach, ready to ride the waves.</p>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-2">Athletic & Sports</h4>
                  <p>Underwater shots showcasing athletic ability. Man in swim shorts underwater. Woman in one-piece swimsuit on beach volleyball court, ready to serve.</p>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-2">Luxury Settings</h4>
                  <p>Man wearing black silk swim shorts in luxury villa living room. Woman in bikini on yacht, enjoying sun and sea. Floral silk swim shorts at pool party with neon lights.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="border-t border-border py-12">
        <div className="text-center px-4">
          <h2 className="text-2xl font-semibold mb-4">Ready to Create Your Swimsuit Photos?</h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Create stunning swimsuit photos with AI-powered generation. Perfect for fitness content, beach photography, and summer campaigns.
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
