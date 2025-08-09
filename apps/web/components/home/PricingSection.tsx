import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

export const PricingSection = () => {
  const plans = [
    {
      name: "Starter",
      price: "$9",
      originalPrice: "$99",
      period: "per month",
      description: "Get started with basic AI photos, create your first model, and begin your AI photography journey",
      features: [
        "Take 50 AI Photos (credits)",
        "Create 1 AI Model per month", 
        "Flux™ photorealistic model",
        "Low quality photos",
        "Low likeness",
        "Take 1 photo at a time",
        "Slow processing",
        "For personal use only",
        "No free auto-generated photos"
      ],
      freePhotos: [
        "8x free profile pics",
        "8x free professional headshots", 
        "8x free dating app photos",
        "8x free outfit ideas"
      ],
      highlight: false,
      buttonText: "Subscribe →"
    },
    {
      name: "Pro", 
      price: "$29",
      originalPrice: "$349",
      period: "per month",
      description: "Boost your creativity with higher quality photos, parallel processing, and commercial usage rights",
      features: [
        "Take 1,000 AI Photos (credits)",
        "Create 3 AI Models per month",
        "Flux™ model",
        "Medium quality photos", 
        "Medium likeness",
        "Take up to 4 photos in parallel",
        "Import photos",
        "Write your own prompts",
        "Remix any photo",
        "Commercial use license"
      ],
      freePhotos: [
        "8x free profile pics",
        "8x free professional headshots",
        "8x free dating app photos", 
        "8x free outfit ideas",
        "8x free social media posts"
      ],
      highlight: false,
      buttonText: "Subscribe →"
    },
    {
      name: "Premium",
      price: "$49", 
      originalPrice: "$599",
      period: "per month",
      description: "Get more photos, more models, more features, and high quality photos with our most popular plan",
      features: [
        "Take 3,000 AI Photos (credits)",
        "Create 10 AI Models per month",
        "Flux™ HD photorealistic model",
        "High quality photos",
        "High likeness", 
        "Take up to 8 photos in parallel",
        "Edit photos",
        "Crop photos",
        "Zoom out photos",
        "🎬 Shoot AI videos",
        "👗 Use LoRas from Civitai",
        "🔥 Relight photos",
        "📷 Combine photos",
        "Use the magic upscaler",
        "Try on clothes (for Shopify)",
        "Early access to new features"
      ],
      freePhotos: [
        "8x free profile pics",
        "8x free professional headshots",
        "8x free dating app photos",
        "8x free outfit ideas", 
        "8x free social media posts"
      ],
      highlight: true,
      mostPopular: true,
      buttonText: "Subscribe →"
    },
    {
      name: "Ultra",
      price: "$99",
      originalPrice: "$1199", 
      period: "per month",
      description: "Get our highest level of access with ultra-fast processing and enterprise-level performance",
      features: [
        "Take 10,000 AI Photos (credits)",
        "Create 50 AI Models per month",
        "Flux™ HD photorealistic model",
        "Ultra quality photos",
        "Ultra-high likeness",
        "Take up to 16 photos in parallel",
        "Unlimited photo storage",
        "Priority: faster response times",
        "🎬 Export your models"
      ],
      freePhotos: [
        "8x free profile pics", 
        "8x free professional headshots",
        "8x free dating app photos",
        "8x free outfit ideas",
        "8x free social media posts"
      ],
      highlight: false,
      buttonText: "Subscribe →"
    }
  ];

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Billing Toggle */}
        <div className="flex justify-center mb-12">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-2 shadow-lg border-2 border-gray-200 dark:border-gray-700">
            <button 
              onClick={() => console.log('Monthly billing selected')}
              className="px-6 py-3 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-bold shadow-md border-2 border-gray-300 dark:border-gray-600 transition-all duration-200 hover:scale-105 cursor-pointer"
            >
              Monthly
            </button>
            <button 
              onClick={() => console.log('Yearly billing selected')}
              className="px-6 py-3 rounded-lg font-bold bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg border-2 border-orange-400 transition-all duration-200 hover:scale-105 hover:from-orange-600 hover:to-red-700 ml-2 cursor-pointer"
            >
              🔥 Yearly: get 6+ months free
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-6 max-w-7xl mx-auto">
          {plans.map((plan, index) => (
            <Card 
              key={index} 
              className={`relative p-6 ${
                plan.highlight 
                  ? 'border-primary shadow-glow bg-gradient-card' 
                  : 'bg-card border-border/50'
              } transition-all duration-300 hover:shadow-lg`}
            >
              {plan.mostPopular && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground">
                  Most popular
                </Badge>
              )}
              
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-foreground mb-2">{plan.name}</h3>
                <div className="mb-2">
                  <span className="text-3xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-sm text-muted-foreground ml-2 line-through">
                    billed annually {plan.originalPrice}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-4">{plan.period}</p>
                <p className="text-sm text-muted-foreground">{plan.description}</p>
              </div>

              <Button 
                onClick={() => window.location.href = '/billing'}
                className={`w-full mb-6 font-bold text-lg py-4 px-6 transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-xl cursor-pointer ${
                  plan.highlight 
                    ? 'bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white border-2 border-orange-400' 
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-2 border-blue-400'
                }`}
              >
                {plan.buttonText}
              </Button>

              <div className="text-center mb-4">
                <button className="text-sm px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-all duration-200 font-medium">
                  View monthly billing ⌄
                </button>
              </div>

              {/* Features */}
              <div className="space-y-3 mb-6">
                {plan.features.map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-start gap-3">
                    <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-foreground">{feature}</span>
                  </div>
                ))}
              </div>

              {/* Free photos section */}
              <div className="border-t border-border pt-4">
                <p className="text-xs font-semibold text-foreground mb-3">
                  For each model you create, you get {plan.name === "Ultra" ? "48 free photos (total 2,400 free photos)" : "48 free photos (total 144 free photos)"} auto-generated:
                </p>
                <div className="space-y-2">
                  {plan.freePhotos.map((photo, photoIndex) => (
                    <div key={photoIndex} className="flex items-center gap-3">
                      <Check className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{photo}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
