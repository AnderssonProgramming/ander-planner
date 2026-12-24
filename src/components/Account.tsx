import { useEffect, useRef, useState } from 'react';
import { usePlanner } from '../state/planner';
import type { SyncStatus } from '../state/useSync';

const STATUS: Record<SyncStatus, string> = {
  off: '',
  'signed-out': 'Not syncing',
  syncing: 'Syncing…',
  synced: 'Synced',
  offline: 'Offline · saved on this device',
  error: 'Sync paused · retrying',
};

function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

function Avatar({ src, name }: { src?: string; name: string }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) {
    return <img src={src} alt="" className="avatar" referrerPolicy="no-referrer" onError={() => setBroken(true)} />;
  }
  return (
    <span className="avatar avatar--initial" aria-hidden="true">
      {name.trim()[0]?.toUpperCase() ?? '?'}
    </span>
  );
}

/** Google sign-in when signed out; avatar, sync status and sign-out when signed in. Hidden until sync is set up. */
export default function Account({ compact = false }: { compact?: boolean }) {
  const { account } = usePlanner();
  const { status, user, signIn, signOut, configured } = account;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!configured) return null;

  if (!user) {
    return (
      <button
        type="button"
        className={`btn btn--ghost ${compact ? 'btn--sm' : 'btn--block'} google-btn`}
        title="Sign in with Google to sync your tasks across devices"
        onClick={() => void signIn()}
      >
        <GoogleMark />
        <span className="google-btn__label">{compact ? 'Sign in' : 'Sign in with Google'}</span>
      </button>
    );
  }

  return (
    <div ref={root} className="account">
      <button
        type="button"
        className={`account__trigger ${compact ? 'account__trigger--compact' : ''}`}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={`Account: ${user.name}. ${STATUS[status]}`}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="account__avatar">
          <Avatar src={user.avatar} name={user.name} />
          <span className="sync-dot" data-status={status} aria-hidden="true" />
        </span>
        {!compact && (
          <span className="account__text">
            <span className="account__name">{user.name}</span>
            <span className="account__status">{STATUS[status]}</span>
          </span>
        )}
      </button>
      {open && (
        <div className={`account__menu ${compact ? 'account__menu--down' : ''}`}>
          <p className="account__email">{user.email}</p>
          <p className="account__line">
            <span className="sync-dot sync-dot--inline" data-status={status} aria-hidden="true" /> {STATUS[status]}
          </p>
          <p className="account__note">Tasks are saved on this device first and synced to your Google account.</p>
          <button
            type="button"
            className="btn btn--ghost btn--sm btn--block"
            onClick={() => {
              setOpen(false);
              void signOut();
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
