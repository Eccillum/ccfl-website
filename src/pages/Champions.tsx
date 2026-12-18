import Box from '@mui/material/Box';
import Confetti from '../features/champions/Confetti';
import Trophy from '../features/champions/Trophy';
import { useChampions, type ChampionEntry } from '../features/champions/useChampions';
import { color, font, outline, hardShadow } from '../theme/tokens';
import { Card, DataHead, DisplayTitle, DataRow, EmptyState, Label, Loading, SectionTitle, TeamAvatar, TeamName } from '../ui';

const COLS = '44px 184px repeat(4, minmax(0,1fr))';

function Hero({ c }: { c: ChampionEntry }) {
  return (
    <Box sx={{ position: 'relative', background: color.card, border: outline, borderRadius: '24px', boxShadow: hardShadow, p: { xs: 2, md: 3 }, overflow: 'hidden' }}>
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

const INK = '#0b0c0f';
const SHAPE = 'polygon(0 0, 100% 0, 100% calc(100% - 56px), 50% 100%, 0 calc(100% - 56px))';
const TILTS = ['-1deg', '0.8deg', '-0.6deg'];

/** A hanging pennant for one decided season: pole and finials, green felt with stitching, the year, a red champion tag and the winner. */
function Banner({ c, i }: { c: ChampionEntry; i: number }) {
  return (
    <Box sx={{ position: 'relative', pt: '30px', transformOrigin: '50% 0', transform: `rotate(${TILTS[i % TILTS.length]})`, '@media (prefers-reduced-motion: no-preference)': { transition: 'transform .25s ease', '&:hover': { transform: 'rotate(0deg) translateY(-4px)' } } }}>
      {(['left', 'right'] as const).map(side => <Box key={side} aria-hidden sx={{ position: 'absolute', [side]: 34, top: 0, width: 7, height: 44, background: '#cfc3a0', border: `3px solid ${INK}`, borderRadius: '4px', boxSizing: 'content-box' }} />)}
      <Box aria-hidden sx={{ position: 'absolute', left: 0, right: 0, top: '22px', height: 16, background: color.gold, border: `3px solid ${INK}`, borderRadius: '10px', boxShadow: 'inset 0 -4px 0 #d99a14', zIndex: 2 }} />
      <Box sx={{ mx: '10px', filter: `drop-shadow(3px 0 0 ${INK}) drop-shadow(-3px 0 0 ${INK}) drop-shadow(0 3px 0 ${INK}) drop-shadow(0 -3px 0 ${INK}) drop-shadow(7px 8px 0 ${INK})` }}>
        <Box sx={{ clipPath: SHAPE, background: color.green, p: '4px' }}>
          <Box sx={{ position: 'relative', clipPath: SHAPE, background: '#0f6049', minHeight: 500, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', pb: '70px' }}>
            <Box aria-hidden sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, transparent 0 14%, rgba(255,255,255,.06) 14% 27%, transparent 27% 52%, rgba(0,0,0,.16) 52% 66%, transparent 66% 84%, rgba(255,255,255,.05) 84% 92%, transparent 92%)' }} />
            <Box aria-hidden sx={{ position: 'absolute', inset: 0, background: 'radial-gradient(rgba(0,0,0,.28) 1.3px, transparent 1.7px) 0 0 / 8px 8px', maskImage: 'linear-gradient(180deg, transparent 35%, #000 100%)', WebkitMaskImage: 'linear-gradient(180deg, transparent 35%, #000 100%)' }} />
            <Box aria-hidden sx={{ position: 'relative', width: '100%', height: 46, background: '#0a4535', borderBottom: `3px solid ${INK}` }} />
            <Box aria-hidden sx={{ position: 'absolute', left: 0, right: 0, top: 36, borderTop: '2px dashed rgba(245,233,208,.35)' }} />
            <Box aria-hidden sx={{ position: 'absolute', left: 12, right: 12, top: 62, bottom: 74, border: '2px dashed rgba(245,233,208,.3)', borderBottom: 'none' }} />
            <Box sx={{ position: 'relative', mt: '22px', fontSize: 12, fontWeight: 700, letterSpacing: '4px', color: color.cream, opacity: 0.8 }}>CCFL</Box>
            <Box sx={{ position: 'relative', mt: '2px', fontFamily: font.display, fontSize: 86, lineHeight: 1.05, color: color.cream, textShadow: `4px 4px 0 ${INK}` }}>{c.year}</Box>
            <Box sx={{ position: 'relative', mt: '10px', background: color.red, px: 3, pt: '5px', pb: '3px', border: `3px solid ${INK}`, boxShadow: `4px 4px 0 ${INK}`, fontFamily: font.display, fontSize: 22, letterSpacing: '3px', color: color.cream }}>CHAMPION</Box>
            <Box sx={{ position: 'relative', mt: '26px', width: 100, height: 100, boxSizing: 'border-box', borderRadius: '50%', border: `4px solid ${INK}`, boxShadow: `0 0 0 4px ${color.gold}, 0 0 0 7px ${INK}, 6px 6px 0 7px ${INK}`, display: 'grid', placeItems: 'center', background: color.cream, color: INK, fontFamily: font.display, fontSize: 34, overflow: 'hidden' }}>
              {c.championTeam ? <TeamAvatar team={c.championTeam} size={92} /> : '?'}
            </Box>
            <Box sx={{ position: 'relative', mt: '26px', px: '14px', fontFamily: font.display, fontSize: 25, letterSpacing: '0.5px', color: color.gold, textAlign: 'center', textTransform: 'uppercase', textShadow: `3px 3px 0 ${INK}`, lineHeight: 1.1 }}>{c.champion}</Box>
          </Box>
        </Box>
      </Box>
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

          <SectionTitle>Banners</SectionTitle>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 340px)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }, justifyContent: 'center', gap: { xs: 4, md: '34px' }, mt: 3, px: '6px' }}>
            {items.map((r, i) => <Banner key={r.id} c={r} i={i} />)}
          </Box>
        </>
      )}
    </>
  );
}
