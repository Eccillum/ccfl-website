/* eslint-disable react-refresh/only-export-components */
// Blocks for feature-release headlines: a launch banner, a standings snapshot, a rating graph and two explainers.
// They look different from the weekly recap blocks on purpose.
import Box from '@mui/material/Box';
import type { Config } from '@puckeditor/core';
import type { Team } from '../../lib/league';
import { color, font, outline } from '../../theme/tokens';
import { Pill, TeamAvatar } from '../../ui';
import RatingGraph from '../rating/RatingGraph';

export type FeatureBlockProps = {
  FeatureHero: { kicker: string; title: string; sub: string; buttonText: string; buttonTo: string };
  TableSnapshot: { address: string; caption: string; items: Array<{ manager: string; record: string; allPlay: string; rating: string; change: string }> };
  RatingChart: { title: string; caption: string; seasons: string; items: Array<{ manager: string; values: string }> };
  SplitBar: { title: string; bigShare: number; bigLabel: string; bigNote: string; smallLabel: string; smallNote: string };
  ScoreTiles: { title: string; items: Array<{ value: string; label: string; note: string }> };
};

const display = { fontFamily: font.display, fontWeight: 400, textTransform: 'uppercase', lineHeight: 1.05 } as const;
const signed = (change: number) => `${change > 0 ? '+' : '\u2212'}${Math.abs(change)}`;

function Snapshot({ address, caption, items, byId }: FeatureBlockProps['TableSnapshot'] & { byId: Map<string, Team> }) {
  const cols = { xs: '22px minmax(0,1fr) 42px 62px', sm: '28px minmax(0,1fr) 50px 66px 96px' };
  return (
    <Box component="figure" sx={{ m: 0, my: 3 }}>
      {/* Drawn as a browser window so it reads as a picture of the site. */}
      <Box sx={{ border: outline, borderRadius: '18px', overflow: 'hidden', background: color.card, transform: { sm: 'rotate(-0.8deg)' }, boxShadow: '8px 10px 0 rgba(0,0,0,.45)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, px: 1.5, py: 1, background: color.card2, borderBottom: `2px solid ${color.line}` }}>
          {[color.red, color.gold, color.green].map(c => <Box key={c} sx={{ width: 10, height: 10, borderRadius: '50%', background: c }} />)}
          <Box sx={{ ml: 1, flex: 1, minWidth: 0, background: color.ground, borderRadius: 999, px: 1.5, py: '3px', fontSize: 11, fontWeight: 700, color: color.muted }}>{address}</Box>
        </Box>
        <Box sx={{ p: { xs: 1, sm: 1.75 }, display: 'grid', gap: '5px' }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: cols, gap: 1, px: 1, fontSize: 10, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: color.muted }}>
            <span>#</span><span>Team</span><span>Rec</span><Box component="span" sx={{ display: { xs: 'none', sm: 'block' } }}>All-play</Box><Box component="span" sx={{ color: color.gold }}>Rating</Box>
          </Box>
          {items.map((r, i) => {
            const team = byId.get(r.manager);
            const change = Number(r.change) || 0;
            return (
              <Box key={i} sx={{ display: 'grid', gridTemplateColumns: cols, gap: 1, alignItems: 'center', background: color.row, borderRadius: '10px', px: 1, py: 0.75, fontSize: 13, fontWeight: 800 }}>
                <Box sx={{ ...display, fontSize: 16, color: color.gold }}>{i + 1}</Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
                  <TeamAvatar team={team ?? { name: r.manager, avatarUrl: undefined }} size={24} />
                  <Box sx={{ ...display, fontSize: 14, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{team?.short ?? r.manager}</Box>
                </Box>
                <span>{r.record}</span>
                <Box component="span" sx={{ display: { xs: 'none', sm: 'block' } }}>{r.allPlay}</Box>
                <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
                  {r.rating}
                  {change !== 0 && <Box component="span" sx={{ ml: 0.5, fontSize: 11, color: change > 0 ? color.green : color.redText }}>{signed(change)}</Box>}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
      {caption && <Box component="figcaption" sx={{ mt: 2, textAlign: 'center', fontSize: 13, fontWeight: 700, color: color.muted }}>{caption}</Box>}
    </Box>
  );
}

/** The stored article keeps ratings as text; turn them back into the graph's numbers. */
function StoredGraph({ title, caption, seasons, items, byId }: FeatureBlockProps['RatingChart'] & { byId: Map<string, Team> }) {
  // "2023:0,2024:18" marks where each season starts.
  const starts = seasons.split(',').map(s => s.split(':')).map(([year, i]) => ({ year, i: Number(i) }));
  const series = items.map(s => ({ id: s.manager, team: byId.get(s.manager) ?? { name: s.manager, short: s.manager, avatarUrl: undefined }, values: s.values.split(',').map(Number) }));
  return <RatingGraph title={title} caption={caption} starts={starts} series={series} />;
}

export function featureComponents(byId: Map<string, Team>, managerOptions: Array<{ label: string; value: string }>): Config<FeatureBlockProps>['components'] {
  const manager = { type: 'select' as const, label: 'Manager', options: managerOptions };
  const text = (label: string) => ({ type: 'text' as const, label });
  return {
    FeatureHero: {
      label: 'Launch banner',
      defaultProps: { kicker: 'New on ccfl.football', title: 'New feature', sub: '', buttonText: '', buttonTo: '' },
      fields: { kicker: text('Small line on top'), title: text('Title'), sub: text('One line under it'), buttonText: text('Button text'), buttonTo: text('Button page, such as /standings') },
      render: ({ kicker, title, sub, buttonText, buttonTo }) => (
        <Box sx={{ my: 2, borderRadius: '28px', border: `3px solid ${color.gold}`, overflow: 'hidden', textAlign: 'center', background: `repeating-conic-gradient(from 0deg at 50% 120%, rgba(255,201,60,.14) 0 6deg, transparent 6deg 14deg), ${color.ground}` }}>
          <Box sx={{ background: color.gold, color: color.ground, py: 0.75, fontSize: 12, fontWeight: 900, letterSpacing: '0.3em', textTransform: 'uppercase' }}>{kicker}</Box>
          <Box sx={{ px: 2.5, py: { xs: 4, sm: 6 } }}>
            <Box sx={{ ...display, fontSize: { xs: 48, sm: 86 }, textShadow: `4px 5px 0 ${color.black}` }}>{title}</Box>
            {sub && <Box sx={{ mt: 1.5, fontSize: { xs: 15, sm: 18 }, fontWeight: 700, color: color.muted }}>{sub}</Box>}
            {buttonText && <Pill variant="primary" to={buttonTo || '/'} sx={{ mt: 2.5 }}>{buttonText}</Pill>}
          </Box>
        </Box>
      ),
    },
    TableSnapshot: {
      label: 'Table snapshot',
      defaultProps: { address: 'ccfl.football/standings', caption: '', items: [] },
      fields: {
        address: text('Address shown in the window'),
        caption: text('Caption'),
        items: { type: 'array', label: 'Rows, top first', getItemSummary: (r, i) => `#${(i ?? 0) + 1} ${byId.get(r.manager)?.name ?? 'Manager'}`, arrayFields: { manager, record: text('Record'), allPlay: text('All-play'), rating: text('Rating'), change: text('Change, such as 12 or -12') } },
      },
      render: props => <Snapshot {...props} byId={byId} />,
    },
    RatingChart: {
      label: 'Rating graph',
      defaultProps: { title: 'Rating history', caption: '', seasons: '', items: [] },
      fields: {
        title: text('Title'),
        caption: text('Caption'),
        seasons: text('Season starts, such as 2023:0,2024:18'),
        items: { type: 'array', label: 'Lines', getItemSummary: s => byId.get(s.manager)?.name ?? 'Manager', arrayFields: { manager, values: { type: 'textarea', label: 'Ratings, comma separated' } } },
      },
      render: props => <StoredGraph {...props} byId={byId} />,
    },
    SplitBar: {
      label: 'Split bar',
      defaultProps: { title: '', bigShare: 75, bigLabel: '', bigNote: '', smallLabel: '', smallNote: '' },
      fields: { title: text('Title'), bigShare: { type: 'number', label: 'Bigger share (%)', min: 50, max: 95 }, bigLabel: text('Bigger part'), bigNote: text('Its note'), smallLabel: text('Smaller part'), smallNote: text('Its note') },
      render: ({ title, bigShare, bigLabel, bigNote, smallLabel, smallNote }) => (
        <Box sx={{ my: 3 }}>
          {title && <Box sx={{ ...display, fontSize: { xs: 24, sm: 30 }, textAlign: 'center', mb: 1.5 }}>{title}</Box>}
          <Box sx={{ display: 'flex', gap: '3px', height: { xs: 76, sm: 96 }, borderRadius: '18px', overflow: 'hidden' }}>
            {[{ share: bigShare, bg: color.green }, { share: 100 - bigShare, bg: color.gold }].map(part => (
              <Box key={part.bg} sx={{ flex: `${part.share} 0 0`, display: 'grid', placeItems: 'center', background: part.bg, color: color.ground, ...display, fontSize: { xs: 24, sm: 40 } }}>{part.share}%</Box>
            ))}
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mt: 1 }}>
            <Box><Box sx={{ fontWeight: 900, color: color.green }}>{bigLabel}</Box><Box sx={{ fontSize: 13, color: color.muted }}>{bigNote}</Box></Box>
            <Box sx={{ textAlign: 'right' }}><Box sx={{ fontWeight: 900, color: color.gold }}>{smallLabel}</Box><Box sx={{ fontSize: 13, color: color.muted }}>{smallNote}</Box></Box>
          </Box>
        </Box>
      ),
    },
    ScoreTiles: {
      label: 'Score tiles',
      defaultProps: { title: '', items: [] },
      fields: { title: text('Title'), items: { type: 'array', label: 'Tiles', getItemSummary: t => t.label, arrayFields: { value: text('Big number, such as +30'), label: text('What happened'), note: text('Small line') } } },
      render: ({ title, items }) => (
        <Box sx={{ my: 3 }}>
          {title && <Box sx={{ ...display, fontSize: { xs: 24, sm: 30 }, textAlign: 'center', mb: 1.5 }}>{title}</Box>}
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 1.5 }}>
            {items.map((t, i) => {
              const down = /^[-\u2212]/.test(t.value);
              return (
                <Box key={i} sx={{ borderRadius: '20px', border: `2.5px solid ${down ? color.red : color.green}`, background: color.card, p: 2, textAlign: 'center' }}>
                  <Box sx={{ ...display, fontSize: { xs: 40, sm: 56 }, color: down ? color.redText : color.green }}>{t.value}</Box>
                  <Box sx={{ mt: 0.5, fontWeight: 800, fontSize: 14 }}>{t.label}</Box>
                  {t.note && <Box sx={{ fontSize: 12, color: color.muted }}>{t.note}</Box>}
                </Box>
              );
            })}
          </Box>
        </Box>
      ),
    },
  };
}
