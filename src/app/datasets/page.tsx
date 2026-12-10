import React from "react";
import { PageHero } from "@/components/PageHero";
import { MarigoldPetalHub } from "@/components/home/MarigoldPetalHub";

export const metadata = {
  title: "Datasets | Marigold ❁",
  description: "Every dataset Marigold covers — bridges, housing, federal spending, tax migration, hospitals, disasters and more — for every U.S. county.",
};

export default function DatasetsPage() {
  return (
    <div className="bg-[#FAF8F5]">
      <PageHero
        eyebrow="Datasets"
        title="Eight public datasets, joined on every U.S. county."
        lede="Pick a topic to preview the numbers, then open a data story or look up your own county."
      />
      <MarigoldPetalHub />
    </div>
  );
}
