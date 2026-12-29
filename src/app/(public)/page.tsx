"use client";

import { useEffect, useState } from "react";
import { fetchActiveAreas, fetchActiveCategories } from "@/lib/public-api";
import type { ServiceArea, WasteCategory } from "@/types";
import { HeroSection } from "@/components/home/HeroSection";
import { ImpactStrip } from "@/components/home/ImpactStrip";
import { DynamicCategoriesSection } from "@/components/home/DynamicCategoriesSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import {
  CommunityAndFaqSection,
  EstimatorSection,
} from "@/components/home/AdditionalSections";
import { WhyChooseUsSection } from "@/components/home/WhyChooseUsSection";
import { RecyclingAwarenessSection } from "@/components/home/RecyclingAwarenessSection";
import { AboutSection } from "@/components/home/AboutSection";

export default function HomePage() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.allSettled([fetchActiveCategories(), fetchActiveAreas()]).then(
      ([catRes, areaRes]) => {
        if (!mounted) return;
        if (catRes.status === "fulfilled") setCategories(catRes.value);
        if (areaRes.status === "fulfilled") setAreas(areaRes.value);
        setLoading(false);
      }
    );
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      {/* 1. SpotLight-style 85vh Full-Bleed Hero Carousel */}
      <HeroSection />
      {/* 2. Live Impact & Trust Strip (peeks at bottom of 1st viewport) */}
      <ImpactStrip
        categoriesCount={categories.length}
        areasCount={areas.length}
      />
      {/* 3. Featured Work / What We Collect immediately after Hero */}
      <DynamicCategoriesSection categories={categories} loading={loading} />
      {/* 4. Visual Step Journey */}
      <HowItWorksSection />
      {/* 5. Interactive Fee & CO2 Calculator */}
      <EstimatorSection categories={categories} />
      {/* 6. Services & Sorting Impact */}
      <WhyChooseUsSection />
      <RecyclingAwarenessSection />
      {/* 7. Story, Active Zones, Testimonials & FAQ */}
      <AboutSection />
      <CommunityAndFaqSection areas={areas} />
    </>
  );
}
