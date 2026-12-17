import Box from '@mui/material/Box';
import type { Clause } from '../features/constitution/charter';
import { useCharter } from '../features/constitution/useCharter';
import { color, font } from '../theme/tokens';
import { Card, DisplayTitle, Label, Tag } from '../ui';

/** Phones put a label and its value side by side, unless the values are sentences; then every row stacks. */
const stacked = (rows: [string, string][]) => rows.some(([, v]) => v.length > 60);

function ClauseView({ c }: { c: Clause }) {
  return (
    <Box id={`c-${c.n}`} sx={{ display: 'flex', gap: { xs: 1, sm: 1.5 }, ml: c.sub ? { xs: 1, md: 4 } : 0, scrollMarginTop: '16px' }}>
      <Box sx={{ flex: 'none', minWidth: { xs: 30, sm: 44 }, fontFamily: font.display, fontSize: 17, color: color.gold, pt: '2px' }}>{c.n}</Box>
      <Box sx={{ minWidth: 0 }}>
        <Box sx={{ lineHeight: 1.6 }}>
          <Box component="span" sx={{ fontWeight: 800 }}>{c.title}.</Box> {c.body}
        </Box>
        {c.table && (
          <Box sx={{ mt: 1.25, background: color.card2, borderRadius: '12px', p: 1.5 }}>
            <Label>{c.table.caption}</Label>
            <Box sx={{ display: { xs: 'block', sm: 'grid' }, gridTemplateColumns: 'minmax(120px, auto) minmax(0, 1fr)', columnGap: 2, rowGap: 0.5, mt: 0.75, fontSize: 14 }}>
              {c.table.rows.map(([k, v]) => (
                <Box key={k} sx={{ display: { xs: stacked(c.table!.rows) ? 'block' : 'grid', sm: 'contents' }, gridTemplateColumns: 'minmax(0,1fr) fit-content(58%)', columnGap: 1.5, py: 0.75, borderTop: `1px solid ${color.line}` }}>
                  <Box sx={{ color: color.muted, fontWeight: 700 }}>{k}</Box>
                  <Box sx={{ textAlign: { xs: stacked(c.table!.rows) ? 'left' : 'right', sm: 'left' } }}>{v}</Box>
                </Box>
              ))}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default function Constitution() {
  const { charter } = useCharter();
  const CHARTER = charter.articles;
  return (
    <>
      <DisplayTitle>THE LAW OF THE LAND</DisplayTitle>
      <Box sx={{ textAlign: 'center', mt: 1.5 }}>
        <Tag tone="gold">{charter.status}</Tag>
        <Box sx={{ mt: 1, fontSize: 13, color: color.muted }}>Commissioners: {charter.commissioners}. Replaces the 2025 Charter. Future changes go through a league vote under section 1.6.</Box>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '230px minmax(0, 1fr)' }, gap: 3, mt: 4, alignItems: 'start' }}>
        <Card tone="card2" flat sx={{ position: { md: 'sticky' }, top: 16 }} component="nav" aria-label="Constitution articles">
          <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 0.75 }}>
            {CHARTER.map(a => (
              <Box component="li" key={a.numeral}>
                <Box component="a" href={`#art-${a.numeral}`} sx={{ display: 'block', py: 0.75, px: 1.25, borderRadius: '12px', fontWeight: 800, fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', '&:hover': { background: color.row, color: color.gold } }}>
                  {a.archived ? `Archived · ${a.title}` : `${a.numeral}. ${a.title}`}
                </Box>
              </Box>
            ))}
          </Box>
        </Card>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {CHARTER.map(a => (
            <Card key={a.numeral} id={`art-${a.numeral}`} component="section" sx={{ scrollMarginTop: '16px', opacity: a.archived ? 0.8 : 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 1.5, mb: 1.75 }}>
                <Box sx={{ fontFamily: font.display, fontSize: 18, color: color.muted, letterSpacing: '0.08em' }}>{a.archived ? 'ARCHIVED' : `ARTICLE ${a.numeral}`}</Box>
                <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: 26, textTransform: 'uppercase' }}>{a.title}</Box>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {a.clauses.map(c => <ClauseView key={c.n} c={c} />)}
              </Box>
            </Card>
          ))}
        </Box>
      </Box>
    </>
  );
}
