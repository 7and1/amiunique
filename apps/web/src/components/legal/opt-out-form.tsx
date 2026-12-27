'use client';

import { useState } from 'react';
import { Trash2, ShieldCheck, Hash, Mail, CheckCircle2, AlertTriangle } from 'lucide-react';
import { submitDeletionRequest } from '@/lib/api';
import { useHydrated } from '@/hooks/use-hydrated';

type HashType = 'full' | 'software' | 'hardware';

const hashOptions: { value: HashType; label: string; helper: string }[] = [
  {
    value: 'full',
    label: 'Bronze (Full hash)',
    helper: 'Matches the combined hardware, software and network signals.',
  },
  {
    value: 'software',
    label: 'Silver (Software hash)',
    helper: 'Matches software settings, even if the network differs.',
  },
  {
    value: 'hardware',
    label: 'Gold (Hardware hash)',
    helper: 'Matches hardware signals across browser variants.',
  },
];

function isValidHash(value: string) {
  return /^[a-fA-F0-9]{64}$/.test(value.trim());
}

export function OptOutForm() {
  const hydrated = useHydrated();
  const [hash, setHash] = useState('');
  const [hashType, setHashType] = useState<HashType>('full');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);

  function resetReceipt() {
    setStatus(null);
    setRequestId(null);
    setError(null);
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!hydrated || loading) return;
    resetReceipt();

    if (!isValidHash(hash)) {
      setError('Paste the 64-character hash from your scan results (Gold/Silver/Bronze).');
      return;
    }

    setLoading(true);
    try {
      const response = await submitDeletionRequest({
        hash_type: hashType,
        hash_value: hash.trim().toLowerCase(),
      });

      setStatus(
        response.duplicate
          ? 'A request for this hash is already pending.'
          : 'Request queued. The receipt confirms submission only. We aim to process requests within 24 hours.'
      );
      setRequestId(response.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit request right now.');
    } finally {
      setLoading(false);
    }
  };

  const launchMailto = () => {
    if (!isValidHash(hash)) {
      setError('Choose a hash type and paste its 64-character value first.');
      return;
    }
    const body = encodeURIComponent(
      `Please delete my fingerprint data.\nHash type: ${hashType}\nHash: ${hash.trim()}`
    );
    const subject = encodeURIComponent('AmiUnique Opt-Out Request');
    window.location.href = `mailto:privacy@amiunique.io?subject=${subject}&body=${body}`;
  };

  return (
    <>
      <header className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/60 px-4 py-1 text-sm text-muted-foreground dark:bg-white/10">
          <ShieldCheck className="h-4 w-4" /> Privacy request
        </div>
        <h2 className="text-4xl font-semibold tracking-tight">Opt-out & deletion</h2>
        <p className="text-muted-foreground">
          Choose a type and copy its complete value from Three-Lock Identity Hashes in your result.
          The request covers all records matching that hash and type, including repeat scans. It
          does not block future submissions or clear your local history.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        onChange={resetReceipt}
        className="rounded-3xl border border-white/30 bg-white/80 p-8 shadow-card dark:border-white/5 dark:bg-white/5 space-y-6"
      >
        <noscript>Use the manual email instructions below when JavaScript is off.</noscript>
        <fieldset disabled={!hydrated || loading} className="min-w-0 space-y-6">
          <legend className="sr-only">Choose the hash and request scope</legend>
          <div>
            <label htmlFor="deletion-hash" className="text-sm font-medium text-muted-foreground">
              Hash value
            </label>
            <div className="mt-2 flex items-center rounded-2xl border border-white/40 bg-white/70 px-4 py-3 dark:border-white/5 dark:bg-white/10">
              <Hash className="h-4 w-4 text-muted-foreground" />
              <input
                id="deletion-hash"
                type="text"
                autoComplete="off"
                spellCheck={false}
                required
                value={hash}
                onChange={event => setHash(event.target.value)}
                placeholder="Paste the 64-char Gold/Silver/Bronze hash"
                className="ml-3 min-w-0 w-full bg-transparent font-mono text-xs focus-visible:outline-indigo-500"
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              The form submits the selected type and hash. The hash is removed from the receipt
              after processing. The form requires no email address.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground">
              Which hash are you deleting?
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {hashOptions.map(option => (
                <label
                  key={option.value}
                  className={`cursor-pointer rounded-2xl border focus-within:ring-2 focus-within:ring-indigo-500 bg-white/70 p-3 text-sm shadow-sm transition hover:border-indigo-300 dark:bg-white/5 ${hashType === option.value ? 'border-indigo-400 dark:border-indigo-500' : 'border-white/30 dark:border-white/10'}`}
                >
                  <input
                    type="radio"
                    name="hash-type"
                    value={option.value}
                    checked={hashType === option.value}
                    onChange={() => setHashType(option.value)}
                    className="sr-only"
                  />
                  <p className="font-semibold text-foreground">{option.label}</p>
                  <p className="text-xs text-muted-foreground mt-1">{option.helper}</p>
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-white shadow-lg disabled:opacity-70"
            >
              <Trash2 className="h-4 w-4" /> {loading ? 'Submitting…' : 'Submit deletion request'}
            </button>
            <button
              type="button"
              onClick={launchMailto}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-medium text-muted-foreground transition hover:border-white/50 dark:border-white/10"
            >
              <Mail className="h-4 w-4" /> Open email draft
            </button>
          </div>
        </fieldset>

        {status && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl break-words border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-100"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {status}
              {requestId ? ` (Request ID: ${requestId})` : ''}
            </span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl break-words border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100"
          >
            <AlertTriangle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}
      </form>
    </>
  );
}
