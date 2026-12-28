/**
 * Homepage FAQ content — single source of truth.
 * Rendered by components/home/faq-section.tsx and reused for the
 * FAQPage JSON-LD schema in components/seo/json-ld.tsx.
 */

export interface FAQ {
  question: string;
  answer: string;
}

export const faqs: FAQ[] = [
  {
    question: 'What is browser fingerprinting?',
    answer:
      'A browser fingerprint combines signals such as screen size, fonts and language. Sites can use a similar combination to link visits, even without cookies. Different people can share the same settings.',
  },
  {
    question: 'How unique is my browser fingerprint?',
    answer:
      'Look at Exact matches in a completed scan. One exact match includes the scan you just made. It cannot tell you how many people worldwide have the same settings. The database changes as scans arrive or expire.',
  },
  {
    question: 'Can I prevent browser fingerprinting?',
    answer:
      'While difficult to completely prevent, you can reduce your fingerprint uniqueness by using privacy-focused browsers like Tor or Brave, enabling Firefox strict tracking protection, using standard screen resolutions, and minimizing installed fonts and extensions.',
  },
  {
    question: 'Is browser fingerprinting legal?',
    answer:
      'Browser fingerprinting legality varies by jurisdiction. Under GDPR in Europe, it may require user consent. Many websites use it for fraud prevention, security, and analytics. Our tool helps you understand what information is exposed.',
  },
  {
    question: 'What are the Three-Lock hashes?',
    answer:
      'AmiUnique groups hardware signals under Gold and browser settings under Silver. Bronze combines those two hashes with the network operator number, edge location and TLS cipher. A change to any of those inputs can change the full fingerprint.',
  },
  {
    question: 'Do you store my IP address?',
    answer:
      'No. We never write your IP address, or a hash of it, to our databases. Short-lived cache keys derived from it expire within 24 hours. Fingerprint records are kept for up to 90 days, and you can request deletion at any time at /legal/opt-out.',
  },
  {
    question: 'Is this test free?',
    answer:
      'Yes. The scan is free and the code is open source under the MIT license. No account or signup is needed.',
  },
];
