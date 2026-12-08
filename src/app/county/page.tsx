import React from 'react';
import { CountyScorecardClient } from '@/components/county/CountyScorecardClient';

export const metadata = {
  title: 'County Civic Scorecard | Marigold Insights',
  description:
    'Look up any of 3,200+ U.S. counties on verified federal data: FHWA bridges, housing cost burden, 2025 building permits, USAspending federal contracts & grants, IRS migration, FDIC banks, HHS hospitals, and OpenFEMA disasters.',
};

export default function CountyScorecardPage() {
  return <CountyScorecardClient />;
}
