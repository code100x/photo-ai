"use client";

import Link from "next/link";
import Image from "next/image";

// Tinder photo ideas with example images
const tinderIdeas = [
  {
    id: 1,
    image: "/1725079726-97cbfef09531e12c4ec28d3a98cb74ed-1.png",
    title: "Confident Portrait"
  },
  {
    id: 2,
    image: "/1726175308-f3fedda975b0ef6114e3bd64345176f7-4.png",
    title: "Stylish Dating Look"
  },
  {
    id: 3,
    image: "/1726179575-2978c8bff5562184fe7875276b288391-3.png",
    title: "Casual & Approachable"
  },
  {
    id: 4,
    image: "/1726178629-ffe40b2ebd562b6bdcd118dcf071897c-3.png",
    title: "Elegant & Sophisticated"
  },
  {
    id: 5,
    image: "/1725086619-e36558fc9483651840acae1d09118536-1.png",
    title: "Fun & Playful"
  },
  {
    id: 6,
    image: "/1726227100-c0d402f410955b0ded20406d2f9056b4-3.png",
    title: "Professional Yet Friendly"
  }
];

export default function TinderIdeasPage() {
  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Breadcrumb */}
      <div className="px-4 py-6 max-w-7xl mx-auto">
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Link href="/ideas" className="hover:text-foreground">
            Photo Ideas
          </Link>
          <span>/</span>
          <span className="text-foreground">Tinder</span>
        </div>
      </div>

      {/* Hero Section */}
      <div className="text-center py-12 px-4 max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent">
          Best Tinder Photo Ideas
        </h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto mb-8">
          Look your best while staying true to who you are. Take photos with a variety of poses, playful expressions, and vibrant colors to make your dating profile stand out. Attract more matches on apps like Tinder, Bumble, and Hinge by showcasing your unique personality and style, helping you create a more engaging and appealing profile.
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
            {tinderIdeas.map((idea) => (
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
            <h2 className="text-2xl font-semibold mb-6">Tinder Photo Tips</h2>
            <p className="text-muted-foreground mb-6">
              Your Tinder photos are the first impression potential matches will have of you. Make them count with these proven photo ideas that help you stand out from the crowd and attract quality matches.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold mb-4">What Works on Tinder</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Clear, well-lit face shots</li>
                  <li>• Genuine smiles and expressions</li>
                  <li>• Variety of poses and settings</li>
                  <li>• Photos that show personality</li>
                  <li>• High-quality, sharp images</li>
                  <li>• Natural and authentic looks</li>
                  <li>• Interesting backgrounds</li>
                  <li>• Professional yet approachable</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold mb-4">Photo Types to Include</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Primary headshot (clear face)</li>
                  <li>• Full-body shot</li>
                  <li>• Social/group photo</li>
                  <li>• Hobby or interest photo</li>
                  <li>• Travel or adventure shot</li>
                  <li>• Professional/dressed up</li>
                  <li>• Casual/everyday look</li>
                  <li>• Fun and playful image</li>
                </ul>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-4">Dating Profile Success Tips</h3>
              <div className="grid md:grid-cols-2 gap-6 text-sm text-muted-foreground">
                <div>
                  <h4 className="font-semibold text-foreground mb-2">✅ Do This</h4>
                  <ul className="space-y-1">
                    <li>• Use recent photos (within 1-2 years)</li>
                    <li>• Show your face clearly in the first photo</li>
                    <li>• Include 4-6 varied photos</li>
                    <li>• Smile and look approachable</li>
                    <li>• Dress well and show your style</li>
                    <li>• Use good lighting (natural light is best)</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-2">❌ Avoid This</h4>
                  <ul className="space-y-1">
                    <li>• Blurry or low-quality photos</li>
                    <li>• Too many group photos</li>
                    <li>• Sunglasses in main photo</li>
                    <li>• Shirtless mirror selfies</li>
                    <li>• Photos with other potential dates</li>
                    <li>• Overly filtered images</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="border-t border-border py-12">
        <div className="text-center px-4">
          <h2 className="text-2xl font-semibold mb-4">Ready to Get More Matches?</h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Create professional-quality dating photos that showcase your best self and increase your chances of finding meaningful connections.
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
