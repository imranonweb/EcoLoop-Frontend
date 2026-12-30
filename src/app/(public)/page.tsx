"use client";

import { useEffect, useState } from "react";
import { fetchActiveAreas, fetchActiveCategories } from "@/lib/public-api";
import type { ServiceArea, WasteCategory } from "@/types";
import { HeroSection } from "@/components/home/HeroSection";
import { DynamicCategoriesSection } from "@/components/home/DynamicCategoriesSection";
import { WhyChooseUsSection } from "@/components/home/WhyChooseUsSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import {
  CommunityAndFaqSection,
  EstimatorSection,
} from "@/components/home/AdditionalSections";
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
      {/* 1. 4-Slide Human + Greenery Hero Carousel with Merged Transparent Stats */}
      <HeroSection
        categoriesCount={categories.length}
        areasCount={areas.length}
      />
      {/* 2. Categories (What We Collect) — right after Hero */}
      <DynamicCategoriesSection categories={categories} loading={loading} />
      {/* 3. Services & Why EcoLoop */}
      <WhyChooseUsSection />
      {/* 4. How It Works */}
      <HowItWorksSection />
      {/* 5. Interactive Fee & CO2 Calculator (linked from Hero CTA) */}
      <EstimatorSection categories={categories} />
      {/* 6. Sorting Impact */}
      <RecyclingAwarenessSection />
      {/* 7. About Us */}
      <AboutSection />
      {/* 8. Active Zones, Testimonials & FAQ */}
      <CommunityAndFaqSection areas={areas} />
    </>
  );
}
