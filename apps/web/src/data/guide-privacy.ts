import { home } from './scan-guide';

// Both static guides reflect the same dated public notice.
export const updated = '2026-12-28';

export const privacyNotes = [
  'The “Exact matches” count on AmiUnique includes the current scan and any other scans with the same full fingerprint. It is independent of the optional analysis and its daily counts.',
  'Full and Lite modes both submit a scan to AmiUnique. Lite skips the separate check. Full mode may send extra signals for that check, but the site can still return a report if they are missing, late or too large.',
  'The separate analysis can store a result without counting it. Daily counts have their own eligibility rules and may exclude repeat scans. The report cannot confirm whether the extra check ran, stored a result or counted it.',
  'AmiUnique keeps site scan records for up to 90 days. The separate analysis may keep a result for up to 30 days and daily counts for up to 13 months.',
  'A pending deletion receipt confirms only that the request was received. It does not confirm removal. Existing daily counts may remain until they expire.',
  `Read the [privacy policy](${home}legal/privacy/) before scanning. Visitors can [request deletion](${home}legal/opt-out/) themselves.`,
];
