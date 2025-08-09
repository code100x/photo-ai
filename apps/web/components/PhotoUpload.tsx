"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Camera, X, Check, Loader2, Sparkles } from "lucide-react";
import { useState, useCallback } from "react";
import { useCredits } from "./CreditsManager";

const PhotoUpload = () => {
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { credits, hasCredits, useCredits: consumeCredits } = useCredits();

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      setIsUploading(true);
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            setUploadedImages(prev => [...prev, e.target!.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
      
      // Simulate upload progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        setUploadProgress(progress);
        if (progress >= 100) {
          setIsUploading(false);
          clearInterval(interval);
        }
      }, 200);
    }
  }, []);

  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-black min-h-screen">
      <div className="max-w-[1200px] mx-auto p-[21px]">
        {/* Main Upload Section */}
        <div className="space-y-6">
          {/* Training Uploader */}
          <div className="relative">
            <div 
              className="border border-dashed border-gray-600 hover:border-white/40 rounded-xl cursor-pointer text-center relative mb-4 mx-0 block overflow-hidden transition-all duration-500 transform hover:scale-[1.02] hover:shadow-2xl group"
              style={{
                background: 'radial-gradient(#424242 0.5px, transparent 0.5px), radial-gradient(#424242 0.5px, #111 0.5px)',
                backgroundSize: '20px 20px',
                backgroundPosition: '0 0,10px 10px'
              }}
            >
              {/* Animated background glow on hover */}
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-xl opacity-0 group-hover:opacity-20 blur transition-opacity duration-500 -z-10" />
              {/* Upload Center Content */}
              <div className="z-10 p-4 absolute left-1/2 top-1/2 w-full -translate-x-1/2 -translate-y-1/2">
                <div className="space-y-4">
                  {isUploading ? (
                    // Loading State
                    <div className="text-center">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-800 flex items-center justify-center">
                        <Loader2 className="w-8 h-8 text-white animate-spin" />
                      </div>
                      <div className="text-white text-lg font-medium mb-2">
                        Training your AI model...
                      </div>
                      <div className="text-gray-400 text-sm mb-4">
                        This will take 2-5 minutes
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
                        <div 
                          className="h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${uploadProgress}%`,
                            background: 'linear-gradient(60deg,#f79533,#f37055,#ef4e7b,#a166ab,#5073b8,#1098ad,#07b39b,#6fba82)'
                          }}
                        />
                      </div>
                      <div className="text-sm text-gray-400">{uploadProgress}% complete</div>
                    </div>
                  ) : uploadedImages.length > 0 ? (
                    // Success State
                    <div className="text-center">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-600 flex items-center justify-center">
                        <Check className="w-8 h-8 text-white" />
                      </div>
                      <div className="text-white text-lg font-medium mb-2">
                        Ready to train!
                      </div>
                      <div className="text-gray-400 text-sm mb-4">
                        {uploadedImages.length} selfies uploaded
                      </div>
                      <Button 
                        className="w-full py-3 text-lg font-bold text-white border-0 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                          background: hasCredits 
                            ? 'linear-gradient(60deg,#f79533,#f37055,#ef4e7b,#a166ab,#5073b8,#1098ad,#07b39b,#6fba82)'
                            : 'linear-gradient(60deg,#666,#555,#444,#555,#666,#555,#444,#555)',
                          animation: hasCredits ? 'animatedgradient 6s ease infinite alternate' : 'none',
                          backgroundSize: '300% 300%'
                        }}
                        disabled={credits.remaining < 10}
                        onClick={async () => {
                          if (credits.remaining >= 10) {
                            const success = await consumeCredits(10); // Use 10 credits for training
                            if (success) {
                              console.log('Training started with 10 credits');
                              // Add your training logic here
                            }
                          }
                        }}
                      >
                        <Sparkles className="w-5 h-5 mr-2" />
                        {credits.remaining >= 10 ? 'Start Training (10 credits) →' : 'Need Credits to Train'}
                      </Button>
                      
                      {credits.remaining < 10 && (
                        <div className="mt-2 text-center">
                          <span className="text-red-400 text-sm">
                            You have {credits.remaining} credits. Training requires 10 credits.
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    // Default Upload State
                    <div className="text-center py-12">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-800 group-hover:bg-gray-700 flex items-center justify-center transition-all duration-300 transform group-hover:scale-110 group-hover:rotate-3">
                        <Upload className="w-8 h-8 text-gray-400 group-hover:text-white transition-colors duration-300" />
                      </div>
                      <div className="text-white text-lg font-medium mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-pink-400 transition-all duration-300">
                        Upload 4-10 selfies
                      </div>
                      <div className="text-gray-400 text-sm mb-6 group-hover:text-gray-300 transition-colors duration-300">
                        Close-up photos of your face work best.<br />
                        Different expressions, lighting, and angles.
                      </div>
                      
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                        <div 
                          className="inline-block px-6 py-3 text-white font-bold rounded-xl border-0 cursor-pointer hover:opacity-90 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl"
                          style={{
                            background: 'linear-gradient(60deg,#f79533,#f37055,#ef4e7b,#a166ab,#5073b8,#1098ad,#07b39b,#6fba82)',
                            animation: 'animatedgradient 6s ease infinite alternate',
                            backgroundSize: '300% 300%'
                          }}
                        >
                          <Camera className="w-5 h-5 mr-2 inline" />
                          Choose Photos
                        </div>
                      </label>
                      
                      <div className="text-xs text-gray-500 mt-4">
                        JPG, PNG, WebP • Max 10MB each
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Uploaded Images Grid */}
            {uploadedImages.length > 0 && (
              <div className="grid grid-cols-4 md:grid-cols-6 gap-3 mt-4">
                {uploadedImages.map((image, index) => (
                  <div key={index} className="relative group" style={{ animationDelay: `${index * 100}ms` }}>
                    <img 
                      src={image} 
                      alt={`Upload ${index + 1}`}
                      className="w-full aspect-square object-cover rounded-lg border border-gray-600 hover:border-white/40 transition-all duration-300 transform hover:scale-105 hover:shadow-xl animate-fadeInUp"
                    />
                    <button
                      onClick={() => removeImage(index)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-red-700 transform hover:scale-110"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    
                    {/* Image overlay with index */}
                    <div className="absolute bottom-1 left-1 bg-black/80 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      #{index + 1}
                    </div>
                  </div>
                ))}
                
                {/* Add More Photos Button */}
                {uploadedImages.length < 10 && (
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <div className="w-full aspect-square border-2 border-dashed border-gray-600 rounded-lg flex items-center justify-center hover:border-gray-500 transition-colors">
                      <div className="text-center">
                        <Upload className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                        <div className="text-xs text-gray-400">Add more</div>
                      </div>
                    </div>
                  </label>
                )}
              </div>
            )}
          </div>

          {/* Enhanced Upload Tips with Visual Examples */}
          <Card className="bg-gray-900 border-gray-700 p-6 rounded-xl">
            <h3 className="text-white text-xl font-bold mb-6 text-center">📸 Photo Guidelines</h3>
            
            {/* Good Examples */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">✓</span>
                </div>
                <h4 className="text-green-400 font-semibold text-lg">Perfect Photos</h4>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <div className="relative group">
                  <img 
                    src="/good1.jpg" 
                    alt="Good photo example - Clear face"
                    className="w-full aspect-square object-cover rounded-lg border-2 border-green-400/50 hover:border-green-400 transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-green-500/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div className="relative group">
                  <img 
                    src="/good2.jpg" 
                    alt="Good photo example - Good lighting"
                    className="w-full aspect-square object-cover rounded-lg border-2 border-green-400/50 hover:border-green-400 transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-green-500/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div className="relative group">
                  <img 
                    src="/good3.jpg" 
                    alt="Good photo example - Different angle"
                    className="w-full aspect-square object-cover rounded-lg border-2 border-green-400/50 hover:border-green-400 transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-green-500/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div className="relative group">
                  <img 
                    src="/1754596844-10ff91d8d2b7e5b1e802be72b3660cd8-3.png" 
                    alt="Good photo example - Natural expression"
                    className="w-full aspect-square object-cover rounded-lg border-2 border-green-400/50 hover:border-green-400 transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-green-500/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
              </div>
              
              <div className="grid md:grid-cols-3 gap-3 text-sm text-green-300">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>Close-up selfies work best</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>Different expressions & angles</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>Good lighting is important</span>
                </div>
              </div>
            </div>

            {/* Bad Examples */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">✗</span>
                </div>
                <h4 className="text-red-400 font-semibold text-lg">Avoid These</h4>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <div className="relative group">
                  <img 
                    src="/bad1.png" 
                    alt="Bad photo example - Sunglasses"
                    className="w-full aspect-square object-cover rounded-lg border-2 border-red-400/50 hover:border-red-400 transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-red-500/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div className="relative group">
                  <img 
                    src="/bad2.png" 
                    alt="Bad photo example - Group photo"
                    className="w-full aspect-square object-cover rounded-lg border-2 border-red-400/50 hover:border-red-400 transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-red-500/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div className="relative group">
                  <img 
                    src="/bad3.png" 
                    alt="Bad photo example - Poor lighting"
                    className="w-full aspect-square object-cover rounded-lg border-2 border-red-400/50 hover:border-red-400 transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-red-500/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div className="relative group">
                  <img 
                    src="/bad4.png" 
                    alt="Bad photo example - Blurry"
                    className="w-full aspect-square object-cover rounded-lg border-2 border-red-400/50 hover:border-red-400 transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-red-500/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
              </div>
              
              <div className="grid md:grid-cols-3 gap-3 text-sm text-red-300">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                  <span>Avoid sunglasses or hats</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                  <span>Don't use group photos</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                  <span>Avoid blurry images</span>
                </div>
              </div>
            </div>

            {/* Pro Tips */}
            <div className="mt-8 p-4 bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-lg border border-blue-500/30">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">💡</span>
                <h5 className="text-white font-semibold">Pro Tips</h5>
              </div>
              <div className="grid md:grid-cols-2 gap-3 text-sm text-gray-300">
                <div className="flex items-center gap-2">
                  <span className="text-blue-400">•</span>
                  <span>Use natural daylight when possible</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-blue-400">•</span>
                  <span>Face the camera directly</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-blue-400">•</span>
                  <span>Include shoulders in the frame</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-blue-400">•</span>
                  <span>Keep background simple and clean</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
      
      {/* Animated gradient keyframes */}
      <style jsx>{`
        @keyframes animatedgradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease forwards;
        }
      `}</style>
    </div>
  );
};

export default PhotoUpload;