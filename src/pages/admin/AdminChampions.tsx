import ContentManager from '../../features/admin/ContentManager';
import { SEASONS } from '../../data/leagues';
import { useCurrentLeague, useLeagueTeams } from '../../hooks/useSleeper';
import { color } from '../../theme/tokens';
import { AdminPageHeader, Card } from '../../ui';

export default function AdminChampions() {
  const { leagueId } = useCurrentLeague();
  const teams = useLeagueTeams(leagueId).data?.teams.map(t => t.short) ?? [];
  const years = [...SEASONS].reverse();
  return (
    <>
      <AdminPageHeader title="CHAMPIONS" sub="Champions, runners-up, medals and records are worked out from Sleeper automatically. Add a row only to correct a season." />
      <Card tone="card2" flat sx={{ mb: 2.5, fontSize: 13, color: color.muted, lineHeight: 1.5 }}>
        A row for a season overrides the matching fields on the Champions page. Leave a field as TBD to keep Sleeper&apos;s answer.
      </Card>
      <ContentManager
        collection="champions"
        singular="correction"
        fields={[
          { key: 'year', label: 'Season', type: 'select', options: years },
          { key: 'champion', label: 'Champion', type: 'select', options: ['TBD', ...teams] },
          { key: 'second', label: '2nd place', type: 'select', options: ['TBD', ...teams] },
          { key: 'third', label: '3rd place', type: 'select', options: ['TBD', ...teams] },
          { key: 'points', label: 'Most points', type: 'select', options: ['TBD', ...teams] },
          { key: 'allPlay', label: 'Best all-play', type: 'select', options: ['TBD', ...teams] },
        ]}
        titleOf={d => `${String(d.year)} · ${String(d.champion)}`}
        subOf={d => `2nd ${String(d.second)} · 3rd ${String(d.third)}`}
      />
    </>
  );
}
