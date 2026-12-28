import { brand, description, home, homeTitle } from '@/data/scan-guide';
import { HomeContent } from './home-content';
import { FAQJsonLd, WebApplicationJsonLd, TechArticleJsonLd } from '@/components/seo/json-ld';
import { faqs } from '@/data/faqs';
import { ARTICLE_DATE_PUBLISHED, ARTICLE_DATE_MODIFIED } from '@/components/home/article-content';

export const metadata = {
  title: homeTitle,
  description,
  alternates: {
    canonical: home,
    types: { 'text/markdown': '/index.md', 'text/plain': '/llms.txt' },
  },
  openGraph: {
    title: homeTitle,
    description,
    siteName: brand,
    url: home,
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: homeTitle }],
  },
  twitter: {
    card: 'summary_large_image',
    title: homeTitle,
    description,
    images: ['/og-image.png'],
  },
};

export default function HomePage() {
  return (
    <>
      <WebApplicationJsonLd />
      <FAQJsonLd questions={faqs} />
      <TechArticleJsonLd
        headline="Am I Unique? Understanding Your Browser Identity"
        description="What browser fingerprinting is, why fingerprints are unique, the Three-Lock hash model, and evidence-based ways to reduce your identifiability."
        url="https://amiunique.io/#learn"
        datePublished={ARTICLE_DATE_PUBLISHED}
        dateModified={ARTICLE_DATE_MODIFIED}
      />
      <HomeContent />
    </>
  );
}
