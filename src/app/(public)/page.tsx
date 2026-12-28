"use client";

import { useEffect, useState } from "react";
import { fetchActiveAreas, fetchActiveCategories } from "@/lib/public-api";
import type { ServiceArea, WasteCategory } from "@/types";
import { HeroSection } from "@/components/home/HeroSection";
import { AboutSection } from "@/components/home/AboutSection";
import { DynamicCategoriesSection } from "@/components/home/DynamicCategoriesSection";
import { WhyChooseUsSection } from "@/components/home/WhyChooseUsSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { RecyclingAwarenessSection } from "@/components/home/RecyclingAwarenessSection";
import { AdditionalSections } from "@/components/home/AdditionalSections";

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
      <HeroSection />
      <AboutSection />
      <WhyChooseUsSection />
      <DynamicCategoriesSection categories={categories} loading={loading} />
      <HowItWorksSection />
      <RecyclingAwarenessSection />
      <AdditionalSections categories={categories} areas={areas} />
    </>
  );
}
