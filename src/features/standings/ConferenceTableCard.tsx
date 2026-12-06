import type { Clinch } from '../../lib/clinch';
import type { Team } from '../../lib/league';
import { Card, SectionTitle } from '../../ui';
import { ConferenceTable } from '../TeamRows';

export default function ConferenceTableCard({ name, teams, playoffCount, marks }: { name: string; teams: Team[]; playoffCount: number; marks?: Map<string, Clinch[]> }) {
  return (
    <Card>
      <SectionTitle sx={{ mt: 0, mb: 2 }}>{name}</SectionTitle>
      <ConferenceTable teams={teams} playoffCount={playoffCount} marks={marks} />
    </Card>
  );
}
