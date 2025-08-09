"use client";
import Hero from "@/components/Hero";
import PhotoGallery from "@/components/PhotoGallery";
import PhotoUpload from "@/components/PhotoUpload";
import TrustSection from "@/components/TrustSection";
import ScrollProgress from "@/components/ScrollProgress";
import { PricingSection } from "@/components/home/PricingSection";

export default function Home() {
  return (
    <div className="min-h-screen bg-background relative">
      <ScrollProgress />
      <section id="hero" className="relative z-10">
        <Hero />
      </section>
      <section id="gallery" className="relative z-10">
        <PhotoGallery />
      </section>
      <section id="upload" className="relative z-10">
        <PhotoUpload />
      </section>
      <section id="reviews" className="relative z-10">
        <TrustSection />
      </section>
      <section id="pricing" className="relative z-10">
        <PricingSection />
      </section>
    </div>
  );
}
