import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { franchiseAvatar, setArtOverrides } from '../../data/franchises';
import type { Team } from '../../lib/league';
import { useTeamArt } from './store';

/** Mounted once at the app root: applies uploaded team art to every team already on screen. */
export default function TeamArtSync() {
  const qc = useQueryClient();
  const { data } = useTeamArt();
  useEffect(() => {
    if (!data) return;
    setArtOverrides(data);
    qc.setQueriesData<{ teams: Team[] }>({ queryKey: ['sleeper', 'teams'] }, old => old && ({
      ...old,
      teams: old.teams.map(t => (t.franchise ? { ...t, avatarUrl: franchiseAvatar(t.franchise.id) ?? t.avatarUrl } : t)),
    }));
  }, [data, qc]);
  return null;
}
