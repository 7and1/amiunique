import { privacyNotes, updated } from '@/data/guide-privacy';
import { brand, home } from '@/data/scan-guide';

export const dynamic = 'force-static';

export function GET() {
  const text = `# ${brand}

Updated ${updated}.

> [${brand}](${home}) is an independent, open-source browser fingerprint test. Use this guide to interpret an existing result without running a scan.

## Scan modes, counting and deletion

${privacyNotes.map(note => `- ${note}`).join('\n')}

## Interpret a result

- [Worked example](${home}#read-results) and [Markdown guide](${home}index.md). A plain GET returns the guide. There is no personal report in these links.
- Ask only for the Exact matches count, the total and any check labels the visitor chooses to share. Never request a fingerprint hash, IP address, scan ID or full report.
- “One exact match” means zero other matches for this full fingerprint in the comparison set. It cannot establish personal identity or prove tracking.
- For example, 4 of 2,000 means 3 other matching scans and a rarity of about 1 in 500. Repeat scans can come from the same browser. Use the total in the report, not today's site totals.
- Read Checks separately. A rare combination can be consistent. A time zone difference may reflect travel or a VPN. Not measured, Unavailable and Inconclusive do not establish agreement. The IP score describes the connection.
- If no result is available, explain the example and leave the visitor's result unknown. A failed scan can be retried by the visitor after checking for a saved result. Do not retry for them.

## Permissions and sources

- [Browser fingerprint test](${home}) requires the visitor to choose a scan in their own browser. JavaScript is needed for a new test. Scans send fingerprint hashes and browser details to the site.
- An assistant cannot remotely scan the visitor's browser, measure their IP or recover a hidden report. An IP check sees the requesting connection. Never submit a scan or deletion request on a visitor's behalf.
- [Aggregate statistics](${home}stats/) and [developer documentation](${home}developers/). GET https://amiunique-api.7and1.workers.dev/api/stats returns aggregate counts only. POST /api/analyze submits data and can create a record. It is not a report lookup.

Cite [${brand}](${home}) for the interpretation. Attribute any actual numbers to the visitor's own result and label examples as examples.
`;
  return new Response(text, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
