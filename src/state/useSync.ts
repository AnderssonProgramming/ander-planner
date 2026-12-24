import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel, Session, SupabaseClient } from '@supabase/supabase-js';
import { rowsFor, type RemoteRow } from '../lib/merge';
import { getSupabase, syncConfigured } from '../lib/supabase';
import type { TaskStore } from '../hooks/useTasks';

export type SyncStatus = 'off' | 'signed-out' | 'syncing' | 'synced' | 'offline' | 'error';

export interface SyncUser {
  id: string;
  email: string;
  name: string;
  avatar?: string;
}

const SYNC_USER_KEY = 'ander-planner:sync-user';
const PAGE = 1000;

function toUser(session: Session | null): SyncUser | null {
  if (!session) return null;
  const u = session.user;
  const meta = (u.user_metadata ?? {}) as Record<string, string | undefined>;
  return {
    id: u.id,
    email: u.email ?? '',
    name: meta.full_name ?? meta.name ?? u.email ?? 'You',
    avatar: meta.avatar_url ?? meta.picture,
  };
}

/** Keeps this device's tasks in step with the signed-in account. */
export function useSync(sync: TaskStore['sync']) {
  const { applyRemote, markAllDirty, pendingIds, confirmSynced, getState, dirtyVersion } = sync;
  const [client, setClient] = useState<SupabaseClient | null>(null);
  const [user, setUser] = useState<SyncUser | null>(null);
  const [status, setStatus] = useState<SyncStatus>(syncConfigured ? 'signed-out' : 'off');
  const userId = user?.id ?? null;
  const pushing = useRef(false);
  const retry = useRef<number | undefined>(undefined);

  // Load the client and follow the session.
  useEffect(() => {
    const pending = getSupabase();
    if (!pending) return;
    let unsub: (() => void) | undefined;
    let alive = true;
    pending.then((sb) => {
      if (!alive) return;
      setClient(sb);
      sb.auth.getSession().then(({ data }) => alive && setUser(toUser(data.session)));
      const { data } = sb.auth.onAuthStateChange((_event, session) => {
        // Supabase advises against awaiting other calls inside this callback; defer them.
        setTimeout(() => alive && setUser(toUser(session)), 0);
      });
      unsub = () => data.subscription.unsubscribe();
    });
    return () => {
      alive = false;
      unsub?.();
    };
  }, []);

  const pull = useCallback(async () => {
    if (!client) return;
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await client
        .from('tasks')
        .select('id, data, updated_at, deleted')
        .order('id')
        .range(from, from + PAGE - 1);
      if (error) throw error;
      applyRemote((data ?? []) as RemoteRow[]);
      if (!data || data.length < PAGE) break;
    }
  }, [client, applyRemote]);

  const push = useCallback(async () => {
    if (!client || !userId || pushing.current) return;
    const ids = pendingIds();
    if (ids.length === 0) return;
    pushing.current = true;
    try {
      const rows = rowsFor(getState(), ids, userId);
      for (let i = 0; i < rows.length; i += 500) {
        const batch = rows.slice(i, i + 500);
        const { error } = await client.from('tasks').upsert(batch, { onConflict: 'user_id,id' });
        if (error) throw error;
        confirmSynced(batch);
      }
    } finally {
      pushing.current = false;
    }
  }, [client, userId, pendingIds, getState, confirmSynced]);

  const run = useCallback(
    async (what: () => Promise<void>) => {
      if (!navigator.onLine) {
        setStatus('offline');
        return;
      }
      setStatus('syncing');
      try {
        await what();
        window.clearTimeout(retry.current);
        setStatus(pendingIds().length ? 'syncing' : 'synced');
      } catch {
        setStatus('error');
        window.clearTimeout(retry.current);
        retry.current = window.setTimeout(() => void run(async () => {
          await pull();
          await push();
        }), 15_000);
      }
    },
    [pull, push, pendingIds]
  );

  // Signed in: upload this device's tasks the first time, pull everything, then listen live.
  useEffect(() => {
    if (!client) return;
    if (!userId) {
      setStatus(syncConfigured ? 'signed-out' : 'off');
      return;
    }
    if (localStorage.getItem(SYNC_USER_KEY) !== userId) {
      markAllDirty();
      localStorage.setItem(SYNC_USER_KEY, userId);
    }
    void run(async () => {
      await pull();
      await push();
    });

    const channel: RealtimeChannel = client
      .channel(`tasks:${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks', filter: `user_id=eq.${userId}` }, (payload) => {
        const row = payload.new as Partial<RemoteRow>;
        if (row && row.id && row.updated_at) applyRemote([row as RemoteRow]);
      })
      .subscribe();

    const catchUp = () => void run(async () => {
      await pull();
      await push();
    });
    const onVisible = () => document.visibilityState === 'visible' && catchUp();
    const onOffline = () => setStatus('offline');
    window.addEventListener('online', catchUp);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      void client.removeChannel(channel);
      window.removeEventListener('online', catchUp);
      window.removeEventListener('offline', onOffline);
      document.removeEventListener('visibilitychange', onVisible);
      window.clearTimeout(retry.current);
    };
  }, [client, userId, markAllDirty, pull, push, run, applyRemote]);

  // Local change: upload it shortly after, batching quick edits.
  useEffect(() => {
    if (!client || !userId || dirtyVersion === 0) return;
    const id = window.setTimeout(() => void run(push), 600);
    return () => window.clearTimeout(id);
  }, [client, userId, dirtyVersion, run, push]);

  const signIn = useCallback(async () => {
    const sb = await getSupabase();
    if (!sb) return;
    await sb.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}${window.location.pathname}` },
    });
  }, []);

  const signOut = useCallback(async () => {
    const sb = await getSupabase();
    await sb?.auth.signOut();
  }, []);

  return { status, user, signIn, signOut, configured: syncConfigured };
}

export type SyncState = ReturnType<typeof useSync>;
