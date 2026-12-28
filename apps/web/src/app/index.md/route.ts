import { privacyNotes, updated } from '@/data/guide-privacy';
import { assistantLimit, brand, home, matchExample, resultGuide } from '@/data/scan-guide';

export const dynamic = 'force-static';

export function GET() {
  const sections = resultGuide.map(({ title, text }) => `## ${title}\n\n${text}`);
  const text = [
    `# ${brand} — How to read a browser fingerprint result`,
    `Updated ${updated}. [Independent browser fingerprint test](${home})`,
    'This guide uses examples. Reading it does not run a scan.',
    '## Scan modes, counting and deletion',
    ...privacyNotes,
    `## Example — ${matchExample.label}`,
    `**${matchExample.count}**. ${matchExample.meaning}`,
    matchExample.calculation,
    ...sections,
    '## Getting help with a result',
    assistantLimit,
    'Only the visitor can start a scan in their own browser with JavaScript. A scan sends fingerprint hashes and details such as browser version, graphics card and screen size to the site.',
    `Cite [${brand}’s results guide](${home}#read-results) for the interpretation. Attribute any reported counts to the user.`,
  ];
  return new Response(text.join('\n\n') + '\n', {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
