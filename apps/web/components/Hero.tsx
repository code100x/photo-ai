"use client";

import { Button } from "@/components/ui/button";
import { Camera, Star } from "lucide-react";
import { useState, useEffect } from "react";

const Hero = () => {
  const [timeLeft, setTimeLeft] = useState({
    hours: 23,
    minutes: 59,
    seconds: 59
  });

  // Countdown timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { hours: prev.hours, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="hero relative min-h-[900px] overflow-hidden bg-cover bg-no-repeat" style={{
      backgroundImage: `url('/hero-bg.jpg')`,
      backgroundPosition: '0 -25px',
      paddingTop: '100px'
    }}>
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/60"></div>
      
      {/* Hero Width Container */}
      <div className="hero-container relative z-10 max-w-[1200px] mx-auto h-full flex" style={{paddingTop: '40px'}}>
        {/* Left Content */}
        <div className="hero-left absolute left-[21px] top-[50px] max-w-[calc(100%-350px-42px)] w-full animate-fade-in-up" style={{
          textShadow: '1px 1px 1px rgba(0,0,0,.25), 2px 2px 1px rgba(0,0,0,.25)',
          animationDelay: '0.2s',
          opacity: 0,
          animationFillMode: 'forwards'
        }}>
          {/* Badge */}
          <div className="mb-6 animate-fade-in" style={{animationDelay: '0.3s', opacity: 0, animationFillMode: 'forwards'}}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full" style={{ 
              background: 'rgba(76, 206, 172, 0.2)',
              border: '2px solid #4cceac',
              backdropFilter: 'blur(10px)'
            }}>
              <div className="flex items-center gap-1">
                <span className="text-sm font-bold text-white">✨ THE #1 AI APPLICATION PHOTO SERVICE</span>
                <div className="flex ml-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Main Headline */}
          <h1 className="text-[52px] leading-tight mb-6 mt-4 text-white font-black animate-fade-in-up" style={{animationDelay: '0.4s', opacity: 0, animationFillMode: 'forwards'}}>
            AI-Generated Professional Photos
          </h1>
          
          <h2 className="text-[28px] font-semibold mt-0 mb-6 pr-[56px] text-white">
            <span className="inline-block px-3 py-1 rounded-lg mr-3" style={{background: '#4cceac', color: '#000'}}>
              Studio quality
            </span>
            <span>at home</span>
          </h2>
          
          <h3 className="text-[18px] font-medium mt-0 mb-6 pr-[56px] text-white/90">
            Create professional business photos in minutes. AI-generated, studio-quality profile pictures using cutting-edge AI technology.
          </h3>

          {/* Benefits List */}
          <div className="space-y-3 text-white mb-8">
            <div className="flex items-start gap-3">
              <span className="text-xl">✏️</span>
              <div className="text-lg">
                <span>Upload your selfies</span>
                <span className="mx-2">→</span>
                <span>Create an </span>
                <a href="#" className="text-blue-400 underline font-semibold">AI model</a>
                <span> of yourself</span>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <span className="text-xl">👸</span>
              <div className="text-lg">
                <span>...or </span>
                <a href="#" className="text-purple-400 underline font-semibold">create a 100% AI influencer</a>
                <span> to monetize</span>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <span className="text-xl">📸</span>
              <div className="text-lg">
                <span>Then </span>
                <a href="#" className="text-blue-400 underline font-semibold">take AI photos</a>
                <span> with your AI model in any pose, place or action</span>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <span className="text-xl">🎥</span>
              <div className="text-lg">
                <span>And </span>
                <a href="#" className="text-purple-400 underline font-semibold">create AI videos</a>
                <span> starring your AI model as the main character</span>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <span className="text-xl">❤️</span>
              <div className="text-lg">
                <a href="#" className="text-orange-400 underline font-semibold">Run 100s of photo packs</a>
                <span> like Instagram or Instant Camera</span>
              </div>
            </div>
          </div>

          {/* Fire Your Photographer Section */}
          <div className="mb-8">
            <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-xl p-6 backdrop-blur-sm">
              <h4 className="text-[24px] font-bold text-white mb-2">🔥 Fire your photographer</h4>
              <p className="text-white/90 text-lg">
                Save time and money with AI photography. No more expensive photo shoots - create stunning professional photos from your laptop or phone!
              </p>
            </div>
          </div>

          {/* Beautiful AI Gallery Preview */}
          <div className="hero-gallery mt-12 pr-[400px]">
            <div className="text-white mb-6">
              <h4 className="text-xl font-semibold mb-3">✨ See what's possible with AI photography:</h4>
            </div>
            
            <div className="grid grid-cols-4 gap-3 opacity-90 hover:opacity-100 transition-opacity duration-300">
              {/* Professional headshot */}
              <div className="relative group overflow-hidden rounded-lg border-2 border-white/20 hover:border-white/60 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl">
                <div className="aspect-square bg-gray-900">
                  <img 
                    src="/1726175140-a30197dbd46894eb9b36a34eebf23f1a-2.png" 
                    alt="Professional AI headshot"
                    className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-all duration-300"></div>
                  <div className="absolute bottom-2 left-2 text-white text-xs font-semibold bg-black/70 px-2 py-1 rounded">
                    Professional
                  </div>
                </div>
              </div>
              
              {/* Artistic portrait */}
              <div className="relative group overflow-hidden rounded-lg border-2 border-white/20 hover:border-white/60 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl">
                <div className="aspect-square bg-gray-900">
                  <img 
                    src="/1726174971-174045a031e5ae2b27ffdbbec1efbb00-3.png" 
                    alt="Artistic AI portrait"
                    className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-all duration-300"></div>
                  <div className="absolute bottom-2 left-2 text-white text-xs font-semibold bg-black/70 px-2 py-1 rounded">
                    Artistic
                  </div>
                </div>
              </div>
              
              {/* Fashion shoot */}
              <div className="relative group overflow-hidden rounded-lg border-2 border-white/20 hover:border-white/60 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl">
                <div className="aspect-square bg-gray-900">
                  <img 
                    src="/1726175056-77ce5e13da0235f0966cd881308f1f6c-4.png" 
                    alt="Fashion AI photography"
                    className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-all duration-300"></div>
                  <div className="absolute bottom-2 left-2 text-white text-xs font-semibold bg-black/70 px-2 py-1 rounded">
                    Fashion
                  </div>
                </div>
              </div>
              
              {/* Creative style */}
              <div className="relative group overflow-hidden rounded-lg border-2 border-white/20 hover:border-white/60 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl">
                <div className="aspect-square bg-gray-900">
                  <img 
                    src="/new-detail-4.png" 
                    alt="Creative AI photography"
                    className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-all duration-300"></div>
                  <div className="absolute bottom-2 left-2 text-white text-xs font-semibold bg-black/70 px-2 py-1 rounded">
                    Creative
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-4 text-white/80 text-sm">
              <span className="inline-flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Generated in seconds • No photographer needed • Unlimited shots</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right CTA Box */}
        <div className="hero-right absolute right-[21px] top-[50px] max-w-[350px] w-full z-30 animate-fade-in-up" style={{
          animationDelay: '0.5s',
          opacity: 0,
          animationFillMode: 'forwards'
        }}>
          <div className="relative">
            {/* White border outline effect */}
            <div className="absolute -inset-5 bg-white rounded-xl"></div>
            
            {/* Main CTA Box */}
            <div className="relative bg-black rounded-xl p-6 border border-gray-700">
              {/* Countdown Timer */}
              <div className="bg-red-600 text-white text-center py-3 px-4 rounded-lg mb-6 font-bold text-sm">
                ⏰ LAUNCH WEEK DEAL EXPIRES IN {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
              </div>
              
              {/* Main Action Button */}
              <Button 
                onClick={() => window.location.href = '/dashboard'}
                className="w-full py-4 text-lg font-bold text-white border-0 rounded-xl hover:opacity-90 transition-opacity"
                style={{
                  background: '#ff6b35',
                  boxShadow: '0 4px 14px 0 rgba(255, 107, 53, 0.4)'
                }}
              >
                <Camera className="w-5 h-5 mr-2" />
                Generate AI Photos Now →
              </Button>
              
              {/* Features List */}
              <div className="mt-6 text-center">
                <div className="text-white/80 text-sm space-y-2">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span>No photographer needed</span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span>Studio quality results</span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span>Ready in minutes</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Animated gradient keyframes */}
      <style jsx>{`
        @keyframes animatedgradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        @media (max-width: 768px) {
          .hero-container {
            flex-direction: column !important;
            align-items: center !important;
            padding: 40px 20px !important;
          }
          
          .hero-left {
            position: relative !important;
            left: 0 !important;
            top: 20px !important;
            max-width: 100% !important;
            text-align: center;
            margin-bottom: 30px;
          }
          
          .hero-right {
            position: relative !important;
            right: 0 !important;
            top: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
          }
          
          .hero h1 {
            font-size: 36px !important;
            line-height: 1.2 !important;
          }
          
          .hero h2 {
            font-size: 22px !important;
          }
          
          .hero h3 {
            font-size: 16px !important;
          }
          
          .hero-gallery {
            padding-right: 0 !important;
            margin-top: 20px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Hero;