import Box from '@mui/material/Box';
import { Link as RouterLink } from 'react-router-dom';
import { LEGAL_DOCS, LEGAL_OPERATORS, PRIVACY, TERMS, type LegalDocument } from '../features/legal/documents';
import { color, font } from '../theme/tokens';
import { Card, DisplayTitle, Label, Tag } from '../ui';

function DocumentView({ doc }: { doc: LegalDocument }) {
  const other = doc.slug === 'terms' ? PRIVACY : TERMS;
  return (
    <>
      <DisplayTitle>{doc.title.toUpperCase()}</DisplayTitle>
      <Box sx={{ textAlign: 'center', mt: 1.5, display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Tag tone="gold">Effective {doc.effective}</Tag>
        <Tag>Version {doc.version}</Tag>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '230px minmax(0, 1fr)' }, gap: 3, mt: 4, alignItems: 'start' }}>
        <Card tone="card2" flat sx={{ position: { md: 'sticky' }, top: 16 }} component="nav" aria-label={`${doc.title} sections`}>
          <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 0.75 }}>
            {doc.articles.map(a => (
              <Box component="li" key={a.numeral}>
                <Box component="a" href={`#${doc.slug}-${a.numeral}`} sx={{ display: 'block', py: 0.75, px: 1.25, borderRadius: '10px', fontWeight: 800, fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', '&:hover': { background: color.row, color: color.gold } }}>
                  {a.numeral}. {a.title}
                </Box>
              </Box>
            ))}
          </Box>
        </Card>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Card>
            <Label>Parties and scope</Label>
            <Box sx={{ mt: 1, lineHeight: 1.65 }}>{doc.intro}</Box>
          </Card>
          {doc.articles.map(a => (
            <Card key={a.numeral} id={`${doc.slug}-${a.numeral}`} component="section" sx={{ scrollMarginTop: '16px' }}>
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mb: 1.75 }}>
                <Box sx={{ fontFamily: font.display, fontSize: 18, color: color.muted, letterSpacing: '0.08em' }}>ARTICLE {a.numeral}</Box>
                <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: 26, textTransform: 'uppercase' }}>{a.title}</Box>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {a.clauses.map(c => (
                  <Box key={c.n} sx={{ display: 'flex', gap: 1.5 }}>
                    <Box sx={{ flex: 'none', minWidth: 44, fontFamily: font.display, fontSize: 17, color: color.gold, pt: '2px' }}>{c.n}</Box>
                    <Box sx={{ lineHeight: 1.6 }}><Box component="span" sx={{ fontWeight: 800 }}>{c.title}.</Box> {c.body}</Box>
                  </Box>
                ))}
              </Box>
            </Card>
          ))}
          <Card tone="card2" flat sx={{ fontSize: 13, color: color.muted, lineHeight: 1.6 }}>
            Issued by the CCFL Commissioners, {LEGAL_OPERATORS}. Version {doc.version}, effective {doc.effective}.
            {' '}See also the <Box component={RouterLink} to={`/${other.slug}`} sx={{ color: color.gold, fontWeight: 800 }}>{other.title}</Box> and the <Box component={RouterLink} to="/constitution" sx={{ color: color.gold, fontWeight: 800 }}>league Constitution</Box>.
          </Card>
        </Box>
      </Box>
    </>
  );
}

export function Terms() { return <DocumentView doc={TERMS} />; }
export function Privacy() { return <DocumentView doc={PRIVACY} />; }

export default function Legal() {
  return (
    <>
      <DisplayTitle>THE FINE PRINT</DisplayTitle>
      <Box sx={{ textAlign: 'center', mt: 1.5, color: color.muted, fontSize: 14 }}>
        These documents cover the CCFL website, the CCFL Discord bot and the CCFL Discord server.
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, mt: 4 }}>
        {LEGAL_DOCS.map(d => (
          <Box key={d.slug} component={RouterLink} to={`/${d.slug}`} sx={{ display: 'block' }}>
          <Card sx={{ height: '100%', '&:hover': { borderColor: color.gold } }}>
            <Label>Effective {d.effective}</Label>
            <Box sx={{ fontFamily: font.display, fontSize: 30, textTransform: 'uppercase', mt: 0.5 }}>{d.title}</Box>
            <Box sx={{ mt: 1, color: color.muted, lineHeight: 1.55 }}>{d.short}</Box>
            <Box sx={{ mt: 1.5, color: color.gold, fontWeight: 800, fontSize: 13, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Read {d.title} →</Box>
          </Card>
          </Box>
        ))}
      </Box>
      <Box sx={{ mt: 3, fontSize: 13, color: color.muted, textAlign: 'center' }}>
        League rules and rulings are in the <Box component={RouterLink} to="/constitution" sx={{ color: color.gold, fontWeight: 800 }}>Constitution</Box>.
      </Box>
    </>
  );
}
