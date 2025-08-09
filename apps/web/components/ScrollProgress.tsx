"use client";

import { useState, useEffect } from "react";

const ScrollProgress = () => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scroll = Math.round((totalScroll / windowHeight) * 100);
      
      setScrollProgress(scroll);
      setIsVisible(totalScroll > 200);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-gray-900 z-50">
        <div 
          className="h-full transition-all duration-150 ease-out"
          style={{
            width: `${scrollProgress}%`,
            background: 'linear-gradient(60deg,#f79533,#f37055,#ef4e7b,#a166ab,#5073b8,#1098ad,#07b39b,#6fba82)',
            backgroundSize: '300% 300%',
            animation: scrollProgress > 0 ? 'animatedgradient 6s ease infinite alternate' : 'none'
          }}
        />
      </div>

      {/* Scroll to Top Button */}
      <button
        onClick={scrollToTop}
        className={`fixed bottom-8 right-8 w-12 h-12 rounded-full text-white font-bold shadow-2xl transition-all duration-300 z-40 ${
          isVisible 
            ? 'opacity-100 transform scale-100' 
            : 'opacity-0 transform scale-75 pointer-events-none'
        }`}
        style={{
          background: 'linear-gradient(60deg,#f79533,#f37055,#ef4e7b,#a166ab,#5073b8,#1098ad,#07b39b,#6fba82)',
          animation: isVisible ? 'animatedgradient 6s ease infinite alternate, float 3s ease-in-out infinite' : 'none',
          backgroundSize: '300% 300%'
        }}
        aria-label="Scroll to top"
      >
        ↑
      </button>

      {/* Floating Navigation Dots */}
      <div className={`fixed right-8 top-1/2 transform -translate-y-1/2 space-y-4 z-40 transition-all duration-500 ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}>
        {['Hero', 'Gallery', 'Upload', 'Reviews', 'Pricing'].map((section, index) => (
          <div
            key={section}
            className="group relative cursor-pointer"
            onClick={() => {
              const element = document.getElementById(section.toLowerCase());
              if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
              }
            }}
          >
            <div 
              className={`w-3 h-3 rounded-full border-2 border-white/40 transition-all duration-300 hover:border-white group-hover:scale-125 ${
                scrollProgress > index * 20 && scrollProgress < (index + 1) * 20
                  ? 'bg-white shadow-lg'
                  : 'bg-transparent hover:bg-white/20'
              }`}
            />
            <div className="absolute right-6 top-1/2 transform -translate-y-1/2 bg-black/90 text-white px-3 py-1 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
              {section}
            </div>
          </div>
        ))}
      </div>

      <style jsx>{`
        @keyframes animatedgradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-5px);
          }
        }
      `}</style>
    </>
  );
};

export default ScrollProgress;