export const dynamic = 'force-static';

const DISALLOW = ['/api/', '/scan/history/'];

// AI/LLM crawlers explicitly welcomed: being cited by assistants is a goal,
// and the public pages contain no personal data.
const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'Claude-Web',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'CCBot',
  'Applebot-Extended',
];

export function GET() {
  const groups = [...AI_CRAWLERS, '*'].map(agent =>
    [
      `User-agent: ${agent}`,
      'Allow: /',
      ...DISALLOW.map(path => `Disallow: ${path}`),
      'Content-Signal: search=yes, ai-input=yes',
    ].join('\n')
  );
  return new Response(
    [...groups, 'Sitemap: https://amiunique.io/sitemap.xml'].join('\n\n') + '\n',
    {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    }
  );
}
