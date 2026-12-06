import Box from '@mui/material/Box';
import { RIVALRIES_SEED, type Rivalry as RivalryItem } from '../features/content';
import { useContent } from '../hooks/useContent';
import { color, font } from '../theme/tokens';
import { Card, DisplayTitle, EmptyState, Label, SampleNote, Tag } from '../ui';

function Side({ name, wins }: { name: string; wins: number }) {
  return (
    <Box sx={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
      <Box sx={{ fontFamily: font.display, fontSize: { xs: 18, md: 24 }, overflowWrap: 'anywhere' }}>{name}</Box>
      <Box sx={{ color: color.muted, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em' }}>{wins} RIVALRY {wins === 1 ? 'WIN' : 'WINS'}</Box>
    </Box>
  );
}

export default function Rivalry() {
  const { items, isSample } = useContent<RivalryItem>('rivalries', RIVALRIES_SEED);
  return (
    <>
      <DisplayTitle accent="gold">GRUDGE MATCH</DisplayTitle>
      <Box sx={{ textAlign: 'center', color: color.muted, fontWeight: 600, my: 2.5 }}>Week 4: six out-of-conference grudges that cover all 12 teams.</Box>
      {isSample && <Box sx={{ textAlign: 'center', mb: 2 }}><SampleNote /></Box>}
      {items.length === 0 ? <EmptyState /> : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>
          {items.map(r => (
            <Card key={r.id} component="article" sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
              <Box sx={{ textAlign: 'center' }}>
                <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: 28, textTransform: 'uppercase' }}>{r.name} &#9733;</Box>
                <Tag tone="gold">{r.trophy}</Tag>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, background: color.card2, borderRadius: '18px', p: 1.75 }}>
                <Side name={r.a} wins={r.winsA} />
                <Box sx={{ fontFamily: font.display, color: color.red, fontSize: 22 }}>VS</Box>
                <Side name={r.b} wins={r.winsB} />
              </Box>
              {([['History', r.history], ['The trophy', r.trophyText], ['The bet', r.bet]] as const).map(([h, t]) => (
                <Box key={h} sx={{ borderTop: `2px dashed ${color.line}`, pt: 1.25 }}>
                  <Label>{h}</Label>
                  <Box sx={{ mt: 0.5, lineHeight: 1.5 }}>{t}</Box>
                </Box>
              ))}
            </Card>
          ))}
        </Box>
      )}
    </>
  );
}
