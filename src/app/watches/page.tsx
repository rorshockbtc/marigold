import React from "react";
import { PageHero } from "@/components/PageHero";
import { DataWatchesSection } from "@/components/home/DataWatchesSection";

export const metadata = {
  title: "Follow a dataset | Marigold ❁",
  description: "Follow federal releases like Treasury debt, Census building permits and USAspending, and get the new numbers as they land.",
};

export default function WatchesPage() {
  return (
    <div className="bg-[#FAF8F5]">
      <PageHero
        eyebrow="Follow a dataset"
        title="Get new public data the moment it’s released."
        lede="Pick the federal releases you care about. When a new month or year comes out, Marigold pulls it in and shows you what changed."
      />
      <DataWatchesSection />
    </div>
  );
}
