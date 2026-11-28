'use client';

import { useState } from 'react';
import { api } from '@/lib/api';

export default function RecoverPage() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function recover() {
    setBusy(true);
    try {
      const { path } = await api<{ path: string }>('/api/gast/herstel', { method: 'POST', body: JSON.stringify({ token: location.hash.slice(1) }) });
      location.replace(path);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Herstellen mislukt.');
      setBusy(false);
    }
  }
  return <main className="mx-auto max-w-lg px-4 py-16"><h1 className="font-poster text-4xl">Je reactie herstellen</h1>
    <p className="my-5">Open je spelavond op dit toestel. Je vorige toestel verliest hierbij de bewerktoegang.</p>
    <button className="neo-button neo-button-primary" disabled={busy} onClick={recover}>Herstel mijn reactie</button>
    <p role="alert">{error}</p></main>;
}
