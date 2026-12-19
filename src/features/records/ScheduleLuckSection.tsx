import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import type { SeasonInput } from '../profile/teamGames';
import type { Team } from '../../lib/league';
import { color, font } from '../../theme/tokens';
import { Card, TeamAvatar } from '../../ui';
import { emptyRec, fmtRec, scheduleLuck, type Rec } from './scheduleLuck';

type View = 'allplay' | 'swap';
const ALL = 'all';

const pct = (r?: Rec) => (r && r.w + r.l + r.t ? (r.w + r.t / 2) / (r.w + r.l + r.t) : 0);

const cell = { px: '8px', minWidth: 52, py: '7px', textAlign: 'center', whiteSpace: 'nowrap', fontSize: 13, fontWeight: 700, borderBottom: `1px solid ${color.line}` } as const;
const stickyTeam = { minWidth: { xs: 44, sm: 150 }, position: 'sticky', left: 0, zIndex: 1, background: color.card, textAlign: 'left', px: '8px', py: '7px', borderBottom: `1px solid ${color.line}`, whiteSpace: 'nowrap' } as const;

/** Two luck-free views of the standings: each week's record against the whole league, and every team's scores replayed on every other team's schedule. */
export default function ScheduleLuckSection({ seasons, teams, live, spot, onSpot }: { seasons: SeasonInput[]; teams: Map<string, Team>; live?: { season: string; week: number }; spot?: string; onSpot: (id: string) => void }) {
  const years = useMemo(() => [...seasons].map(s => s.season).sort().reverse(), [seasons]);
  const [pick, setPick] = useState<string>();
  const [view, setView] = useState<View>('allplay');
  const season = pick ?? years[0];
  const luck = useMemo(() => scheduleLuck(seasons, season === ALL ? undefined : season, live), [seasons, season, live]);

  const rows = luck.teamIds
    .filter(id => teams.has(id))
    .sort((a, b) => (view === 'allplay'
      ? pct(luck.allPlayTotal.get(b)) - pct(luck.allPlayTotal.get(a))
      : pct(luck.swap.get(b)?.get(b)) - pct(luck.swap.get(a)?.get(a))));
  const nameOf = (id: string) => teams.get(id)!;
  const toggle = onSpot;
  const dim = (id: string, other?: string) => (spot && spot !== id && spot !== other ? 0.35 : 1);

  return (
    <Card>
      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
        <Box sx={{ position: 'relative', flex: '0 0 auto' }}>
          <Box component="select" aria-label="Season" value={season} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setPick(e.target.value)}
            sx={{ appearance: 'none', minHeight: 48, pl: 2.5, pr: 5, borderRadius: 999, border: `2px solid ${color.gold}`, background: color.card2, color: color.cream, fontFamily: font.display, fontSize: 18, letterSpacing: '0.04em', cursor: 'pointer', boxShadow: '0 2px 0 rgba(0,0,0,0.35)', '&:hover': { background: color.card } }}>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
            <option value={ALL}>All time</option>
          </Box>
          <Box aria-hidden sx={{ position: 'absolute', right: 18, top: '50%', width: 8, height: 8, mt: '-6px', borderRight: `2px solid ${color.gold}`, borderBottom: `2px solid ${color.gold}`, transform: 'rotate(45deg)', pointerEvents: 'none' }} />
        </Box>
        <Box role="group" aria-label="View" sx={{ flex: { xs: '1 1 100%', sm: 1 }, minWidth: 0, display: 'flex', gap: 0.5, p: 0.5, borderRadius: 999, background: color.card2, border: `1px solid ${color.line}` }}>
          {([['allplay', 'All-play'], ['swap', 'Schedule swap']] as const).map(([v, label]) => (
            <Box key={v} component="button" type="button" aria-pressed={view === v} onClick={() => setView(v)}
              sx={{ flex: 1, minHeight: 44, border: 0, borderRadius: 999, cursor: 'pointer', fontFamily: font.display, fontSize: 14, letterSpacing: '0.05em', textTransform: 'uppercase', transition: 'background .15s',
                background: view === v ? color.gold : 'transparent', color: view === v ? color.ground : color.cream,
                boxShadow: view === v ? '0 2px 0 rgba(0,0,0,0.4)' : 'none', '&:hover': { background: view === v ? color.gold : color.card } }}>{label}</Box>
          ))}
        </Box>
      </Box>

      {rows.length === 0 ? <Box sx={{ color: color.muted }}>No finished weeks yet.</Box> : (
        <Box sx={{ overflowX: 'auto' }}>
          <Box component="table" sx={{ borderCollapse: 'separate', borderSpacing: 0, minWidth: '100%' }}>
            <thead>
              <tr>
                <Box component="th" sx={{ ...stickyTeam, fontFamily: font.display, fontSize: 12, letterSpacing: '0.08em', color: color.muted, fontWeight: 400 }}>
                  {view === 'swap' ? 'TEAM ↓  SCHEDULE →' : 'TEAM'}
                </Box>
                {view === 'allplay'
                  ? <>
                    {luck.columns.map(c => <Box component="th" key={c.key} sx={{ ...cell, color: color.muted, fontSize: 11 }}>{c.label}</Box>)}
                    <Box component="th" sx={{ ...cell, color: color.cream, fontSize: 11 }}>TOTAL</Box>
                  </>
                  : rows.map(id => <Box component="th" key={id} sx={{ ...cell, px: '4px', opacity: dim(id), background: spot === id ? color.card2 : undefined }}><Box component="button" type="button" onClick={() => toggle(id)} aria-pressed={spot === id} sx={{ display: 'grid', placeItems: 'center', border: 0, background: 'none', p: 0, cursor: 'pointer', mx: 'auto' }} title={nameOf(id).name}><TeamAvatar team={nameOf(id)} size={26} /></Box></Box>)}
              </tr>
            </thead>
            <tbody>
              {rows.map(id => {
                const t = nameOf(id);
                const actual = luck.swap.get(id)?.get(id);
                return (
                  <tr key={id} style={{ opacity: view === 'allplay' ? dim(id) : 1 }}>
                    <Box component="th" scope="row" sx={{ ...stickyTeam, opacity: dim(id), background: spot === id ? color.card2 : color.card, boxShadow: spot === id ? `inset 3px 0 0 ${color.gold}` : undefined }}>
                      <Box component="button" type="button" onClick={() => toggle(id)} aria-pressed={spot === id} sx={{ display: 'flex', alignItems: 'center', gap: 1, border: 0, background: 'none', p: 0, cursor: 'pointer', color: 'inherit', textAlign: 'left' }} title={t.name}>
                        <TeamAvatar team={t} size={26} />
                        <Box sx={{ display: { xs: 'none', sm: 'block' }, fontFamily: font.display, fontSize: 14, textTransform: 'uppercase', fontWeight: 400 }}>{t.short}</Box>
                      </Box>
                    </Box>
                    {view === 'allplay'
                      ? <>
                        {luck.columns.map(c => <Box component="td" key={c.key} sx={{ ...cell, background: spot === id ? color.card2 : undefined }}>{fmtRec(luck.allPlay.get(id)?.get(c.key))}</Box>)}
                        <Box component="td" sx={{ ...cell, color: color.gold, fontWeight: 800, background: spot === id ? color.card2 : undefined }}>{fmtRec(luck.allPlayTotal.get(id) ?? emptyRec())}</Box>
                      </>
                      : rows.map(sid => {
                        const r = luck.swap.get(id)?.get(sid);
                        const own = sid === id;
                        // Better than his real record: green. Worse: red. The real record is boxed.
                        const tone = own || !r || !actual ? color.cream : pct(r) > pct(actual) ? color.green : pct(r) < pct(actual) ? color.redText : color.cream;
                        return <Box component="td" key={sid} sx={{ ...cell, color: tone, opacity: spot && spot !== id && spot !== sid ? 0.35 : 1, background: spot === id || spot === sid ? color.card2 : undefined, ...(own ? { outline: `2px solid ${color.gold}`, outlineOffset: -2, borderRadius: '6px', background: color.card2 } : {}) }}>{fmtRec(r)}</Box>;
                      })}
                  </tr>
                );
              })}
            </tbody>
          </Box>
        </Box>
      )}
    </Card>
  );
}
