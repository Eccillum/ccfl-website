import ContentManager from '../../features/admin/ContentManager';
import { useCurrentLeague, useLeagueTeams } from '../../hooks/useSleeper';
import { AdminPageHeader } from '../../ui';

export default function AdminRivalries() {
  const { leagueId } = useCurrentLeague();
  const teams = useLeagueTeams(leagueId).data?.teams.map(t => t.short) ?? [];
  return (
    <>
      <AdminPageHeader title="RIVALRY WEEK" sub="The six Week 4 grudges shown on the Rivalry page. Saved rivalries replace the sample cards." />
      <ContentManager
        collection="rivalries"
        singular="rivalry"
        fields={[
          { key: 'name', label: 'Rivalry name', required: true },
          { key: 'trophy', label: 'Trophy', required: true },
          { key: 'a', label: 'Team A', type: 'select', options: teams },
          { key: 'b', label: 'Team B', type: 'select', options: teams },
          { key: 'winsA', label: 'Team A wins', type: 'number' },
          { key: 'winsB', label: 'Team B wins', type: 'number' },
          { key: 'history', label: 'History', type: 'textarea' },
          { key: 'trophyText', label: 'The trophy', type: 'textarea' },
          { key: 'bet', label: 'The bet', type: 'textarea' },
        ]}
        titleOf={r => String(r.name)}
        subOf={r => `${String(r.a)} vs ${String(r.b)} · ${String(r.winsA)}–${String(r.winsB)}`}
      />
    </>
  );
}
