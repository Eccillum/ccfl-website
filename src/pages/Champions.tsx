import Box from '@mui/material/Box';
import Confetti from '../features/champions/Confetti';
import Trophy from '../features/champions/Trophy';
import { useChampions, type ChampionEntry } from '../features/champions/useChampions';
import { color, font, outline, hardShadow } from '../theme/tokens';
import { Card, DataHead, Pill, DisplayTitle, DataRow, EmptyState, Label, Loading, SectionTitle, TeamAvatar, TeamName } from '../ui';

const COLS = '44px 184px repeat(4, minmax(0,1fr))';

function Hero({ c }: { c: ChampionEntry }) {
  return (
    <Box sx={{ position: 'relative', background: color.card, border: outline, borderRadius: '28px', boxShadow: hardShadow, p: { xs: 2, md: 3 }, overflow: 'hidden' }}>
      <Box sx={{ position: 'relative', textAlign: 'center' }}>
        <Box sx={{ fontFamily: font.display, fontSize: { xs: 28, md: 38 } }}>{c.year}</Box>
        <Box
          sx={{
            display: 'inline-block', mt: 1, px: { xs: 5, md: 9 }, py: { xs: 0.75, md: 1.25 }, background: color.cream, color: color.ground, fontFamily: font.display, letterSpacing: '0.06em',
            fontSize: { xs: 34, md: 64 }, lineHeight: 1.1, clipPath: 'polygon(0 0, 100% 0, 96% 50%, 100% 100%, 0 100%, 4% 50%)',
          }}
        >
          CHAMPION
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 0.9fr' }, gap: 2, mt: 3, textAlign: 'center' }}>
          <Box sx={{ background: color.card2, borderRadius: '24px', display: 'grid', placeItems: 'center', minHeight: { xs: 150, md: 320 } }}>
            <Trophy height={280} />
          </Box>
          <Box sx={{ background: color.card2, borderRadius: '24px', p: 2.5, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}>
            {c.championTeam ? <TeamAvatar team={c.championTeam} size={150} radius={32} /> : <Box sx={{ fontFamily: font.display, fontSize: 80, color: color.muted }}>?</Box>}
            <Box sx={{ fontFamily: font.display, fontSize: { xs: 24, md: 30 }, textTransform: 'uppercase', lineHeight: 1.1 }}>{c.champion}</Box>
            {c.final && <Box sx={{ fontSize: 12, fontWeight: 700, color: color.muted }}>Title game: {c.final}</Box>}
          </Box>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, gap: 2 }}>
            {[{ label: 'Record', value: c.record }, { label: 'Avg points', value: c.avgPts }].map(s => (
              <Box key={s.label} sx={{ flex: 1, background: color.card2, borderRadius: '24px', p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                <Label>{s.label}</Label>
                <Box sx={{ fontFamily: font.display, fontSize: { xs: 30, md: 44 } }}>{s.value ?? '—'}</Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
      <Confetti />
    </Box>
  );
}

function Banner({ c }: { c: ChampionEntry }) {
  return (
    <Box sx={{ position: 'relative', textAlign: 'center', background: color.ground, border: `3px solid ${color.green}`, borderBottom: 'none', borderRadius: '6px 6px 0 0', px: 2, pt: 2.5, pb: 6, clipPath: 'polygon(0 0, 100% 0, 100% 86%, 50% 100%, 0 86%)' }}>
      <Box sx={{ fontFamily: font.display, fontSize: 16, color: color.muted }}>{c.year}</Box>
      <Box sx={{ fontFamily: font.display, fontSize: 34, letterSpacing: '0.04em' }}>CHAMPION</Box>
      <Box sx={{ my: 1.25, display: 'flex', justifyContent: 'center' }}>{c.championTeam && <TeamAvatar team={c.championTeam} size={56} radius={14} />}</Box>
      <Box sx={{ fontFamily: font.display, fontSize: 19, color: color.gold, textTransform: 'uppercase', lineHeight: 1.1 }}>{c.champion}</Box>
    </Box>
  );
}

export default function Champions() {
  const { items, isLoading, latest } = useChampions();
  if (isLoading) return <Loading label="Loading champions" />;

  return (
    <>
      <DisplayTitle>THE THRONE ROOM</DisplayTitle>
      <Box sx={{ mt: 1 }}>{latest ? <Hero c={latest} /> : <Card><EmptyState>No champion has been crowned yet.</EmptyState></Card>}</Box>

      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}><Pill to="/recap" size="sm">Season recap →</Pill></Box>

      {items.length > 0 && (
        <>
          <SectionTitle>Season champions</SectionTitle>
          <Card tone="card" sx={{ p: { xs: 1.5, md: 2.25 } }}>
            <Box sx={{ overflowX: 'auto' }}>
              <Box sx={{ minWidth: 760 }}>
                <DataHead cols={COLS} labels={['Year', 'Champion', '2nd place', '3rd place', 'Points', 'All-play']} />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {items.map(r => (
                    <DataRow key={r.id} cols={COLS} sx={{ whiteSpace: 'nowrap', fontSize: 13, '& > *': { overflow: 'hidden', textOverflow: 'ellipsis' } }}>
                      <Box sx={{ fontFamily: font.display, fontSize: 18, color: color.gold }}>{r.year}</Box>
                      <Box sx={{ minWidth: 0 }}>{r.championTeam ? <TeamName team={r.championTeam} size={28} short link /> : <Box sx={{ fontFamily: font.display, textTransform: 'uppercase' }}>{r.champion}</Box>}</Box>
                      <span>{r.secondTeam?.short ?? r.second}</span>
                      <span>{r.thirdTeam?.short ?? r.third}</span>
                      <span>{r.points}</span>
                      <span>{r.allPlay}</span>
                    </DataRow>
                  ))}
                </Box>
              </Box>
            </Box>
          </Card>

          <SectionTitle sub="Every decided season, newest first.">Banners</SectionTitle>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(auto-fit, minmax(200px, 1fr))' }, gap: 2.5 }}>
            {items.map(r => <Banner key={r.id} c={r} />)}
          </Box>
        </>
      )}
    </>
  );
}
