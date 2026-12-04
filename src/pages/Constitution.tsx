import Box from '@mui/material/Box';
import { color, font } from '../theme/tokens';
import { Card, DisplayTitle } from '../ui';

const SECTIONS = [
  { title: 'The League', body: 'Couch Coaching Football League, founded 2023. Twelve teams play dynasty on Sleeper, split into the AFC and the NFC with two divisions in each.' },
  { title: 'The Schedule', body: 'Weeks 1–13 are the regular season. Week 4 is Rivalry Week: six out-of-conference games that cover all 12 teams. The rest of the slate mixes division, conference and non-conference games.' },
  { title: 'Playoffs', body: 'Starts Week 14. Each conference sends its two division winners plus a wild card. Seed 1 gets a bye, seed 2 hosts seed 3 in Round 1 (Week 14), then the conference finals (Week 15). The championship is a two-week game played in Weeks 16 and 17, and the winner is whoever has the most combined points over the two weeks.' },
  { title: 'Toilet Bowl', body: 'Teams that miss the playoffs play their own bracket in the same format. The winner earns the trophy nobody wants.' },
  { title: 'Rosters', body: 'Three IR slots and a taxi squad. A taxi rookie must be promoted or released before his second season starts.' },
  { title: 'Trades', body: 'Trades are made in Sleeper and sit in a 48-hour review with veto votes off. During the review the commissioner checks the deal for cap compliance and approves or rejects it. Cap space cannot be traded; picks can go up to three years out.' },
  { title: 'Salary Cap', body: 'Draft rules, under review: $200M cap, numeric-only offers, and FAAB claims are the right to negotiate. If a contract falls through, the FAAB is gone and the player returns to the pool.' },
  { title: 'Commissioners', body: 'Two commissioners run the league. Either can act, and both are pinged on every compliance, trade or contract alert.' },
];

export default function Constitution() {
  return (
    <>
      <DisplayTitle>CONSTITUTION</DisplayTitle>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '230px minmax(0, 1fr)' }, gap: 3, mt: 4, alignItems: 'start' }}>
        <Card tone="card2" flat sx={{ position: { md: 'sticky' }, top: 16 }} component="nav" aria-label="Constitution sections">
          <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 0.75 }}>
            {SECTIONS.map((s, i) => (
              <Box component="li" key={s.title}>
                <Box component="a" href={`#sec-${i + 1}`} sx={{ display: 'block', py: 0.75, px: 1.25, borderRadius: '10px', fontWeight: 800, fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', '&:hover': { background: color.row, color: color.gold } }}>
                  {i + 1}. {s.title}
                </Box>
              </Box>
            ))}
          </Box>
        </Card>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {SECTIONS.map((s, i) => (
            <Card key={s.title} id={`sec-${i + 1}`} component="section" sx={{ scrollMarginTop: '16px', display: 'flex', gap: 2.25, alignItems: 'flex-start' }}>
              <Box sx={{ flex: 'none', width: 44, height: 44, borderRadius: '50%', display: 'grid', placeItems: 'center', background: color.gold, color: color.ground, fontFamily: font.display, fontSize: 22 }}>{i + 1}</Box>
              <Box>
                <Box component="h2" sx={{ m: '0 0 6px', fontFamily: font.display, fontWeight: 400, fontSize: 26, textTransform: 'uppercase' }}>{s.title}</Box>
                <Box sx={{ lineHeight: 1.6, color: color.cream }}>{s.body}</Box>
              </Box>
            </Card>
          ))}
        </Box>
      </Box>
    </>
  );
}
