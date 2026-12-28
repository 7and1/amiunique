import type { AnalysisResult } from '@amiunique/core';

/** Match collector fallbacks without treating a real false or zero offset as missing. */
export function hasMeasurement(
  details: Partial<AnalysisResult['details']>,
  key: string,
  value: unknown
): boolean {
  if (value == null || (typeof value === 'string' && !value.trim())) return false;
  if (key.endsWith('_hash') && (value === 'unsupported' || value === 'error')) return false;
  if ((key === 'hw_memory' || key === 'hw_cpu_cores') && value === 0) return false;
  if (key.startsWith('ch_') && key !== 'ch_available' && details.ch_available === false)
    return false;
  if (key.startsWith('rtc_') && key !== 'rtc_available' && details.rtc_available === false)
    return false;
  return true;
}
