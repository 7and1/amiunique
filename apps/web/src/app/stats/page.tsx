import { StatsDatasetJsonLd, BreadcrumbJsonLd } from '@/components/seo/json-ld';
import { StatsContent } from './stats-content';
import { statsSnapshotSeed, snapshotGeneratedAt, snapshotGlobal } from '@/lib/stats-seed';

export const metadata = {
  title: 'Browser fingerprint statistics and sample size',
  description:
    'Explore aggregate browser fingerprint statistics and learn how repeat scans affect the sample.',
  alternates: { canonical: '/stats' },
};

export default function StatsPage() {
  return (
    <>
      <StatsDatasetJsonLd
        name="AmiUnique Browser Fingerprint Statistics"
        description="Aggregated browser fingerprint statistics (browsers, OS, devices, geography, screens) from AmiUnique."
        url="https://amiunique.io/stats/"
        lastUpdated={snapshotGeneratedAt}
        total={snapshotGlobal.total_fingerprints}
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://amiunique.io' },
          { name: 'Statistics', url: 'https://amiunique.io/stats' },
        ]}
      />
      <StatsContent initial={statsSnapshotSeed} />
    </>
  );
}
