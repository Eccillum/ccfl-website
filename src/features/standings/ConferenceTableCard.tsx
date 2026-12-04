import type { Team } from '../../lib/league';
import { Card, SectionTitle } from '../../ui';
import { ConferenceTable } from '../TeamRows';

export default function ConferenceTableCard({ name, teams, playoffCount }: { name: string; teams: Team[]; playoffCount: number }) {
  return (
    <Card>
      <SectionTitle sx={{ mt: 0, mb: 2 }}>{name}</SectionTitle>
      <ConferenceTable teams={teams} playoffCount={playoffCount} />
    </Card>
  );
}
