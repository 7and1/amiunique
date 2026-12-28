/** Shared by the visible guide and the static Markdown export. */
export const brand = 'AmiUnique';
export const home = 'https://amiunique.io/';
export const homeTitle = 'AmiUnique — Browser fingerprint test and results guide';
export const description =
  'Compare your browser fingerprint with recorded scans. Learn what one exact match means, how repeat scans affect the count and why a rare match cannot identify you.';
export const guideDate = '2026-12-27';

export const matchExample = {
  label: 'One exact match',
  count: '1 of 2,000',
  meaning:
    'The count includes this scan. In this example, zero other scans matched the full fingerprint. The result cannot establish who you are or prove that a site tracked you.',
  calculation:
    'Subtract one from Exact matches to count other matching scans. For 4 of 2,000, that leaves 3 other scans. Repeat visits can come from the same browser.',
};

export const scanNotice =
  'Starting a scan sends fingerprint hashes and details such as browser version, graphics card and screen size to our servers. We store scan records for up to 90 days and may include them in aggregate statistics.';

export const resultGuide = [
  {
    title: 'Read the count first',
    text: 'Use the numbers in your report. The Exact matches count uses the full fingerprint, including network signals. Rarity is the total number of scans divided by the match count, rounded to estimate “1 in N”. For 4 of 2,000, that is 1 in 500. A small sample tells you little about other browsers.',
  },
  {
    title: 'Check what differs',
    text: 'Under Checks, compare the reported values. A browser set to Paris time and a connection in New York can reflect travel or a VPN. Check the device time zone and VPN location. Rarity alone does not indicate a contradiction. The IP score describes the connection.',
  },
  {
    title: 'Recognize skipped checks',
    text: 'Not measured or Unavailable means a check lacked evidence. Inconclusive means the signals could not be compared reliably. No flag means the browser reported no warning. Zero contradictions can still include skipped checks.',
  },
  {
    title: 'Review without submitting again',
    text: 'A restored result shows the earlier scan. If a scan fails, check your connection and look for a saved result before retrying. A new scan can add a record. If you have no result, use the example above and leave your own match count unknown.',
  },
];

export const assistantLimit =
  'If you want help, share only the match count, total and check labels you choose. Keep hashes, IP addresses and full reports private. An assistant cannot scan your browser, measure your IP or retrieve a private result from a link.';
