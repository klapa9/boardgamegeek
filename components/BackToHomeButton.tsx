'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

import { sessionDraftKey } from '@/lib/session-draft';

export default function BackToHomeButton({ userId, editSessionId = null }: { userId: string; editSessionId?: string | null }) {
  const router = useRouter();

  function handleClick() {
    const warningMessage = editSessionId
      ? 'Als je nu teruggaat naar de startpagina, worden je niet-opgeslagen wijzigingen verwijderd. Wil je verdergaan?'
      : 'Als je nu teruggaat naar de startpagina, worden je ingevoerde gegevens verwijderd. Wil je verdergaan?';

    if (!window.confirm(warningMessage)) {
      return;
    }

    localStorage.removeItem(sessionDraftKey(userId, editSessionId));
    router.push('/');
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="neo-button neo-button-ghost text-sm"
    >
      <ArrowLeft size={16} />
      Terug naar start
    </button>
  );
}
