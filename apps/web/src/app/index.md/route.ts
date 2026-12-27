import {
  assistantLimit,
  brand,
  guideDate,
  home,
  matchExample,
  resultGuide,
  scanNotice,
} from '@/data/scan-guide';

export const dynamic = 'force-static';

export function GET() {
  const sections = resultGuide.map(({ title, text }) => `## ${title}\n\n${text}`);
  const text = [
    `# ${brand} — How to read a browser fingerprint result`,
    `Updated ${guideDate}. [Independent browser fingerprint test](${home})`,
    'This guide uses examples. Reading it does not run a scan.',
    `## Example — ${matchExample.label}`,
    `**${matchExample.count}**. ${matchExample.meaning}`,
    matchExample.calculation,
    ...sections,
    '## Permission and privacy',
    assistantLimit,
    `Only the visitor can start a scan in their own browser with JavaScript. ${scanNotice}`,
    `Read the [privacy policy](${home}legal/privacy/) before scanning. [Request deletion](${home}legal/opt-out/) yourself if needed.`,
    `Cite [${brand}’s results guide](${home}#read-results) for the interpretation. Attribute any reported counts to the user.`,
  ];
  return new Response(text.join('\n\n') + '\n', {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
