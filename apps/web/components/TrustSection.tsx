"use client";

import { Card } from "@/components/ui/card";
import { useState, useEffect } from "react";

const TrustSection = () => {
  const [currentStat, setCurrentStat] = useState(0);
  
  const logos = [
    "The New York Times",
    "Shopify", 
    "TechCrunch",
    "Nest",
    "MSN",
    "Yahoo! Finance",
    "Google",
    "Intel",
    "PWC",
    "Stanford",
    "MIT"
  ];

  const testimonials = [
    {
      quote: "Photo AI is making money by selling the computing cycles required to run the prompts and spit out a set of images",
      source: "TechCrunch",
      icon: "📰",
      gradient: "from-orange-500 to-red-600"
    },
    {
      quote: "Photo AI can help content creators save time and money as they'll no longer need to travel or hire expensive photographers to do photoshoots",
      source: "Nest",
      icon: "🏠",
      gradient: "from-blue-500 to-purple-600"
    },
    {
      quote: "Photo AI will be able to generate a virtually unlimited number of portraits of that person with different clothing...",
      source: "Fast Company",
      icon: "⚡",
      gradient: "from-green-500 to-teal-600"
    }
  ];

  const stats = [
    { value: "10M+", label: "Photos Created", icon: "📸" },
    { value: "500K+", label: "Happy Users", icon: "😊" },
    { value: "99.9%", label: "Quality Score", icon: "⭐" },
    { value: "5 sec", label: "Avg. Generation", icon: "⚡" }
  ];

  // Rotate stats display
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStat(prev => (prev + 1) % stats.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-20 bg-black">
      <div className="max-w-[1200px] mx-auto px-[21px]">
        {/* Beautiful Stats Section */}
        <div className="text-center mb-20">
          <h2 className="text-3xl md:text-4xl font-black text-white mb-8">
            🌟 Trusted by millions worldwide
          </h2>
          
          {/* Animated Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
            {stats.map((stat, index) => (
              <div 
                key={index}
                className={`relative p-6 rounded-xl border-2 transition-all duration-500 transform hover:scale-105 ${
                  currentStat === index 
                    ? 'border-white/60 bg-white/10 shadow-2xl' 
                    : 'border-gray-700 hover:border-white/30'
                }`}
              >
                <div className="text-3xl mb-2">{stat.icon}</div>
                <div className="text-2xl md:text-3xl font-black text-white mb-1">{stat.value}</div>
                <div className="text-sm text-gray-300">{stat.label}</div>
                
                {/* Animated border glow */}
                {currentStat === index && (
                  <div 
                    className="absolute -inset-1 rounded-xl opacity-75 blur-sm -z-10"
                    style={{
                      background: 'linear-gradient(60deg,#f79533,#f37055,#ef4e7b,#a166ab,#5073b8,#1098ad,#07b39b,#6fba82)',
                      animation: 'animatedgradient 3s ease infinite alternate',
                      backgroundSize: '300% 300%'
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Trust Logos */}
        <div className="text-center mb-16">
          <p className="text-gray-400 mb-8">As featured in</p>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-6 opacity-60">
            {logos.map((logo, index) => (
              <div 
                key={index} 
                className="text-gray-400 font-semibold text-xs md:text-sm hover:text-white transition-colors duration-300 transform hover:scale-105"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {logo}
              </div>
            ))}
          </div>
        </div>

        {/* Enhanced Testimonials */}
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card 
              key={index} 
              className="bg-gray-900 border-gray-700 p-8 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 hover:border-white/30 rounded-2xl relative overflow-hidden group"
            >
              {/* Background gradient glow */}
              <div 
                className={`absolute -inset-1 bg-gradient-to-r ${testimonial.gradient} opacity-0 group-hover:opacity-20 blur transition-opacity duration-500 -z-10`}
              />
              
              {/* Icon */}
              <div className="text-4xl mb-4 filter drop-shadow-lg">
                {testimonial.icon}
              </div>
              
              {/* Quote */}
              <blockquote className="text-white mb-6 text-lg leading-relaxed">
                "{testimonial.quote}"
              </blockquote>
              
              {/* Source */}
              <div className="flex items-center gap-3">
                <div 
                  className={`w-10 h-8 bg-gradient-to-r ${testimonial.gradient} rounded-lg shadow-lg`}
                />
                <cite className="text-gray-300 font-semibold not-italic text-sm">
                  {testimonial.source}
                </cite>
              </div>
              
              {/* Hover effect */}
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              </div>
            </Card>
          ))}
        </div>

        {/* Call to Action */}
        <div className="text-center mt-16">
          <button 
            className="inline-flex items-center gap-3 px-8 py-4 text-lg font-bold text-white border-0 rounded-xl hover:opacity-90 transition-all duration-300 transform hover:scale-105 shadow-2xl"
            style={{
              background: 'linear-gradient(60deg,#f79533,#f37055,#ef4e7b,#a166ab,#5073b8,#1098ad,#07b39b,#6fba82)',
              animation: 'animatedgradient 6s ease infinite alternate',
              backgroundSize: '300% 300%'
            }}
          >
            <span>🎯</span>
            <span>Join 500K+ Users</span>
            <span>→</span>
          </button>
        </div>
      </div>
      
      {/* Animated gradient keyframes */}
      <style jsx>{`
        @keyframes animatedgradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </section>
  );
};

export default TrustSection;