import React from "react";
import { HowItWorksClient } from "@/components/how-it-works/HowItWorksClient";

export const metadata = {
  title: "How It Works | Marigold Insights ❁",
  description:
    "How Marigold runs public big data locally in your browser, tracks recurring federal data watches, keeps private PII files air-gapped offline, and helps you move laterally through your swim lane.",
};

export default function HowItWorksPage() {
  return <HowItWorksClient />;
}
