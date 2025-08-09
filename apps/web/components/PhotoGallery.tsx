"use client";

import { useState } from "react";

const PhotoGallery = () => {
  const [selectedPhoto, setSelectedPhoto] = useState<number | null>(null);

  // Curated selection of actual AI photos from the public directory
  const aiPhotos = [
    {
      id: 1,
      category: "Professional",
      description: "Business headshot with perfect lighting",
      image: "/1726175140-a30197dbd46894eb9b36a34eebf23f1a-2.png"
    },
    {
      id: 2,
      category: "Artistic", 
      description: "Creative portrait with moody atmosphere",
      image: "/1726174971-174045a031e5ae2b27ffdbbec1efbb00-3.png"
    },
    {
      id: 3,
      category: "Fashion",
      description: "High-fashion editorial style shoot",
      image: "/1726175056-77ce5e13da0235f0966cd881308f1f6c-4.png"
    },
    {
      id: 4,
      category: "Lifestyle",
      description: "Natural candid moment captured",
      image: "/1726174592-e2c9af9ab39fe0dfe3086d4fbf57fd54-1.png"
    },
    {
      id: 5,
      category: "Outdoor",
      description: "Adventure photography in nature",
      image: "/1726175077-300f42744f24a18cde5fa17218f98c37-3.png"
    },
    {
      id: 6,
      category: "Studio",
      description: "Professional studio lighting setup",
      image: "/new-detail-1.png"
    },
    {
      id: 7,
      category: "Creative",
      description: "Artistic expression with unique styling",
      image: "/new-detail-2.png"
    },
    {
      id: 8,
      category: "Corporate",
      description: "Executive portrait for business",
      image: "/new-detail-3.png"
    }
  ];

  return (
    <section className="bg-black py-20">
      <div className="max-w-[1200px] mx-auto px-[21px]">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-black text-white mb-6">
            🎨 AI Photography Gallery
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            See the stunning quality of AI-generated photos. From professional headshots to creative portraits, 
            our AI creates photos that are indistinguishable from expensive professional photography.
          </p>
        </div>

        {/* Photo Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {aiPhotos.map((photo, index) => (
            <div
              key={photo.id}
              className="relative group cursor-pointer overflow-hidden rounded-xl border-2 border-gray-700 hover:border-white/40 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl"
              onClick={() => setSelectedPhoto(selectedPhoto === index ? null : index)}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Actual AI-Generated Photo */}
              <div className="aspect-square relative overflow-hidden bg-gray-900">
                <img 
                  src={photo.image} 
                  alt={`${photo.category} AI Photography`}
                  className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
                  loading="lazy"
                />
                {/* Overlay for better text visibility */}
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-all duration-300"></div>
                
                {/* Photo Category Badge */}
                <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-full border border-white/20">
                  {photo.category}
                </div>
                
                {/* Hover Effect - Description */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <p className="text-white text-sm font-medium">{photo.description}</p>
                </div>
                
                {/* Selection Indicator */}
                {selectedPhoto === index && (
                  <div className="absolute inset-0 border-4 border-white rounded-xl bg-white/10 backdrop-blur-sm">
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white text-black rounded-full w-10 h-10 flex items-center justify-center font-bold">
                      ✓
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="space-y-3">
            <div className="text-4xl font-black text-white">10M+</div>
            <div className="text-lg text-gray-300">Photos Generated</div>
          </div>
          <div className="space-y-3">
            <div className="text-4xl font-black text-white">99.9%</div>
            <div className="text-lg text-gray-300">Quality Rating</div>
          </div>
          <div className="space-y-3">
            <div className="text-4xl font-black text-white">5 sec</div>
            <div className="text-lg text-gray-300">Average Generation Time</div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center mt-16">
          <button 
            className="inline-flex items-center gap-3 px-8 py-4 text-xl font-bold text-white border-0 rounded-xl hover:opacity-90 transition-all duration-300 transform hover:scale-105 shadow-2xl"
            style={{
              background: 'linear-gradient(60deg,#f79533,#f37055,#ef4e7b,#a166ab,#5073b8,#1098ad,#07b39b,#6fba82)',
              animation: 'animatedgradient 6s ease infinite alternate',
              backgroundSize: '300% 300%'
            }}
          >
            <span>🚀</span>
            <span>Create Your AI Photos</span>
            <span>→</span>
          </button>
          
          <p className="text-gray-400 text-sm mt-4 max-w-md mx-auto">
            Upload 4-10 selfies and get unlimited professional-quality photos in minutes
          </p>
        </div>
      </div>
      
      {/* Animated gradient keyframes */}
      <style jsx>{`
        @keyframes animatedgradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        .grid > div {
          opacity: 0;
          animation: fadeInUp 0.6s ease forwards;
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </section>
  );
};

export default PhotoGallery;