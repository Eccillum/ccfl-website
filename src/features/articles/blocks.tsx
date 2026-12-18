/* eslint-disable react-refresh/only-export-components */
// Block library for league updates. Each block is a Puck component: `fields` is the form the
// commissioner fills in, `render` is how it looks on the site. Rendering uses the site's own tokens,
// so articles match the rest of the design. Add new blocks here and they appear in the editor.
import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { Config, Data } from '@puckeditor/core';
import type { Team } from '../../lib/league';
import { color, font } from '../../theme/tokens';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../auth/AuthContext';
import { Pill, Tag, TeamAvatar } from '../../ui';
import { getMyResponse, isQuestionnaireClosed } from '../questionnaires/store';
import { useQuestionnaires } from '../questionnaires/useQuestionnaires';
import BracketBlock from '../bracket/BracketBlock';
import { featureComponents, type FeatureBlockProps } from './featureBlocks';
import { colorField, imageField } from './fields';
import PollCard from '../polls/PollCard';
import { formatRemaining } from '../polls/time';
import { usePolls } from '../polls/usePolls';

export type AwardItem = { manager: string; subtitle: string; amount: string; winner: boolean };

export type BlockProps = FeatureBlockProps & {
  TitleBanner: { season: string; date: string; titleLead: string; titleAccent: string; leadColor: string; accentColor: string; bgColor: string; image: string };
  Prose: { headline: string; body: ReactNode; textColor: string; headlineColor: string; size: string; align: string };
  SectionHeading: { text: string; textColor: string; lineColor: string };
  Image: { src: string; caption: string; width: string; align: string; rounded: boolean; link: string };
  AwardsList: { items: AwardItem[] };
  DotPot: { items: Array<{ manager: string; score: string; label: string }> };
  Callout: { eyebrow: string; number: string; body: string };
  MatchupList: { items: Array<{ winner: string; winnerScore: string; loser: string; loserScore: string; blurb: string }> };
  RivalryBanner: { title: string; sub: string };
  PowerRankings: { items: Array<{ manager: string; record: string; move: string; blurb: string }> };
  PlayoffWatch: { heading: string; items: Array<{ manager: string; seed: string; status: string; note: string }> };
  TradeReport: { managerA: string; givesA: string; managerB: string; givesB: string; take: string };
  RuleChange: { title: string; was: string; now: string; note: string };
  ChampionCard: { manager: string; year: string; line: string; body: string };
  CustomBlock: {
    tone: string;
    align: string;
    eyebrow: string;
    headline: string;
    bigNumber: string;
    body: string;
    imageUrl: string;
    manager: string;
    rows: Array<{ label: string; value: string; note: string }>;
    bgColor: string;
    textColor: string;
  };
  RivalryCard: {
    name: string;
    managerA: string;
    recordA: string;
    managerB: string;
    recordB: string;
    trophyName: string;
    trophyImageUrl: string;
    series: string;
    history: Array<{ year: string; text: string }>;
    body: ReactNode;
  };
  ClosingCard: { text: string; sub: string; bgColor: string; textColor: string; countdownPollId: string };
  Poll: { pollId: string; mode: string; compact?: string };
  Questionnaire: { questionnaireId: string };
  Bracket: { kind: string; asOfWeek: string };
};

export type ArticleData = Data;

export const EMPTY_ARTICLE: ArticleData = { content: [], root: { props: {} } };

/** Stored articles are JSON strings (Firestore can't hold the nested arrays Puck produces). */
export function parseArticle(json: unknown): ArticleData {
  if (typeof json !== 'string' || !json) return EMPTY_ARTICLE;
  try {
    const data = JSON.parse(json) as ArticleData;
    return Array.isArray(data.content) ? data : EMPTY_ARTICLE;
  } catch {
    return EMPTY_ARTICLE;
  }
}

const displayText = { fontFamily: font.display, fontWeight: 400, textTransform: 'uppercase', lineHeight: 1.05 } as const;

/** A league poll embedded in an update. Only signed-in members can vote; others see a prompt to log in. */
function EmbeddedPoll({ pollId, mode, compact }: { pollId: string; mode: string; compact?: string }) {
  const polls = usePolls();
  const poll = polls.data?.find(p => p.id === pollId.trim());
  if (!pollId.trim()) return <Box sx={{ my: 2, color: color.muted, fontSize: 13 }}>Choose a poll: paste its Poll ID from Admin &gt; Polls.</Box>;
  if (!poll) return <Box sx={{ my: 2, color: color.muted, fontSize: 13 }}>{polls.isLoading ? 'Loading poll…' : 'Poll not available. Log in as a league member to see it.'}</Box>;
  return <Box sx={{ my: 2 }}><PollCard poll={poll} resultsOnly={mode === 'results'} hideQuestion={compact === 'yes'} /></Box>;
}

/** A questionnaire in an update: shows whether you still owe it and sends you to fill it out. */
function EmbeddedQuestionnaire({ questionnaireId }: { questionnaireId: string }) {
  const { user, team } = useAuth();
  const list = useQuestionnaires();
  const q = list.data?.find(x => x.id === questionnaireId.trim());
  const mine = useQuery({ queryKey: ['questionnaire', questionnaireId, 'mine', user?.email], queryFn: () => getMyResponse(questionnaireId, user!.email!), enabled: !!q && !!user?.email && !!team, retry: false });
  if (!questionnaireId.trim()) return <Box sx={{ my: 2, color: color.muted, fontSize: 13 }}>Choose a questionnaire: paste its ID from Admin &gt; Questionnaires.</Box>;
  if (!q) return <Box sx={{ my: 2, color: color.muted, fontSize: 13 }}>{list.isLoading ? 'Loading…' : 'Log in as a manager to see this questionnaire.'}</Box>;
  const closed = isQuestionnaireClosed(q);
  const done = !!mine.data;
  return (
    <Box sx={{ my: 2, background: color.card2, borderRadius: '12px', p: 2, display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
      {done ? <Tag tone="green">Submitted</Tag> : closed ? <Tag tone="cream">Closed</Tag> : <Tag tone="gold">To do</Tag>}
      <Box sx={{ flex: 1, minWidth: 180 }}>
        <Box sx={{ fontWeight: 800 }}>{q.title}</Box>
        <Box sx={{ fontSize: 12, color: color.muted }}>{q.questions.length} questions{q.deadline ? ` · due ${q.deadline.toDate().toLocaleDateString([], { month: 'short', day: 'numeric' })}` : ''}</Box>
      </Box>
      <Pill size="sm" variant={done || closed ? undefined : 'primary'} to="/questionnaires">{done ? 'See your answers' : closed ? 'See it' : 'Fill it out'}</Pill>
    </Box>
  );
}

/** Replaces {time} in a line with the time left on a poll, counting down live ("2d 23h", "4m 09s"; "now closed" at the end). */
function CountdownText({ text, pollId }: { text: string; pollId: string }) {
  const polls = usePolls(!!pollId.trim());
  const poll = polls.data?.find(p => p.id === pollId.trim());
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!poll) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [poll]);
  if (!text.includes('{time}')) return <>{text}</>;
  if (!poll) return <>{text.replace('{time}', '…')}</>;
  const ms = (poll.closedAt?.toMillis() ?? poll.deadline.toMillis()) - now;
  return <>{ms <= 0 || poll.closedAt ? 'The poll is now closed.' : text.replace('{time}', formatRemaining(ms))}</>;
}

function ManagerChip({ team, fallback, size = 52 }: { team?: Team; fallback: string; size?: number }) {
  return <TeamAvatar team={team ?? { name: fallback || '?', avatarUrl: undefined }} size={size} radius={12} />;
}

/** Width of the article column on the site. The editor canvas uses the same value so what you see is what ships. */
export const ARTICLE_WIDTH = 760;

export function buildConfig(teams: Team[], opts: { editor?: boolean } = {}): Config<BlockProps> {
  const byId = new Map(teams.map(t => [t.id, t]));
  const managerOptions = [{ label: 'Choose a manager', value: '' }, ...teams.map(t => ({ label: t.name, value: t.id }))];

  return {
    // In the editor, draw the canvas like the live page: the site's dark background and the same 760px column.
    ...(opts.editor
      ? {
          root: {
            render: ({ puck }: { puck: { renderDropZone: (props: { zone: string }) => ReactNode } }) => (
              <Box sx={{ background: color.ground, color: color.cream, fontFamily: font.body, minHeight: '100%', px: { xs: 1.5, sm: 2.5 }, py: 4 }}>
                <Box sx={{ maxWidth: ARTICLE_WIDTH, mx: 'auto' }}>{puck.renderDropZone({ zone: 'default-zone' })}</Box>
              </Box>
            ),
          },
        }
      : {}),
    categories: {
      layout: { title: 'Page layout', components: ['TitleBanner', 'SectionHeading', 'Prose', 'Image', 'Poll', 'Questionnaire', 'ClosingCard'] },
      weekly: { title: 'Weekly recap', components: ['Callout', 'AwardsList', 'DotPot', 'MatchupList', 'PowerRankings'] },
      season: { title: 'Playoffs & league news', components: ['PlayoffWatch', 'ChampionCard', 'TradeReport', 'RuleChange', 'RivalryBanner', 'RivalryCard'] },
      feature: { title: 'Feature launch', components: ['FeatureHero', 'TableSnapshot', 'RatingChart', 'SplitBar', 'ScoreTiles'] },
      custom: { title: 'Build your own', components: ['CustomBlock'], defaultExpanded: true },
    },
    components: {
      ...featureComponents(byId, managerOptions),
      TitleBanner: {
        label: 'Title banner',
        defaultProps: { season: '2026 Season', date: '', titleLead: 'Week 13', titleAccent: 'Update', leadColor: '', accentColor: '', bgColor: '', image: '' },
        fields: {
          season: { type: 'text', label: 'Badge' },
          date: { type: 'text', label: 'Date' },
          titleLead: { type: 'text', label: 'Title (white)' },
          titleAccent: { type: 'text', label: 'Title (green)' },
          leadColor: colorField('First part color (default white)'),
          accentColor: colorField('Second part color (default green)'),
          bgColor: colorField('Banner background color'),
          image: imageField('Background image (optional)'),
        },
        render: ({ season, date, titleLead, titleAccent, leadColor, accentColor, bgColor, image }) => (
          <Box sx={{ background: image ? `linear-gradient(rgba(18,19,22,0.55), rgba(18,19,22,0.8)), center / cover url("${image}")` : bgColor || color.card, border: `2.5px solid ${color.line}`, borderRadius: '24px', p: { xs: 2.5, md: 3.5 }, my: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1.5, flexWrap: 'wrap' }}>
              <Box component="img" src="/logo.png" alt="CCFL" sx={{ height: { xs: 64, md: 88 }, width: 'auto', display: 'block' }} />
              <Box sx={{ textAlign: 'right' }}>
                {season && <Tag tone="green">{season}</Tag>}
                {date && <Box sx={{ mt: 0.75, fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', color: color.muted, textTransform: 'uppercase' }}>{date}</Box>}
              </Box>
            </Box>
            <Box component="h2" sx={{ ...displayText, m: 0, mt: { xs: 3, md: 5 }, fontSize: { xs: 38, md: 64 }, letterSpacing: '0.02em', ...(leadColor ? { color: leadColor } : {}) }}>
              {titleLead} <Box component="span" sx={{ color: accentColor || color.green }}>{titleAccent}</Box>
            </Box>
          </Box>
        ),
      },

      Prose: {
        label: 'Text',
        defaultProps: { headline: '', body: '<p>Start writing…</p>', textColor: '', headlineColor: '', size: 'm', align: 'left' },
        fields: {
          headline: { type: 'text', label: 'Headline (optional)' },
          headlineColor: colorField('Headline color'),
          body: { type: 'richtext', label: 'Body' },
          textColor: colorField('Body text color'),
          size: { type: 'radio', label: 'Text size', options: [{ label: 'Small', value: 's' }, { label: 'Normal', value: 'm' }, { label: 'Large', value: 'l' }] },
          align: { type: 'radio', label: 'Alignment', options: [{ label: 'Left', value: 'left' }, { label: 'Center', value: 'center' }] },
        },
        render: ({ headline, body, textColor, headlineColor, size, align }) => (
          <Box sx={{ my: 2.5, px: { xs: 0.5, md: 1.5 }, overflowWrap: 'anywhere', textAlign: align === 'center' ? 'center' : 'left' }}>
            {headline && <Box component="h3" sx={{ ...displayText, m: '0 0 12px', fontSize: { xs: 26, md: 36 }, ...(headlineColor ? { color: headlineColor } : {}) }}>{headline}</Box>}
            <Box sx={{ lineHeight: 1.7, fontSize: size === 's' ? 14 : size === 'l' ? 19 : 16, ...(textColor ? { color: textColor } : {}), '& p': { m: '0 0 1em' }, '& a': { color: color.gold, textDecoration: 'underline' }, '& strong': { color: textColor || color.cream } }}>{body}</Box>
          </Box>
        ),
      },

      Image: {
        label: 'Image / graphic',
        defaultProps: { src: '', caption: '', width: 'full', align: 'center', rounded: true, link: '' },
        fields: {
          src: imageField('Image'),
          caption: { type: 'text', label: 'Caption (optional)' },
          width: { type: 'radio', label: 'Width', options: [{ label: 'Small', value: 'small' }, { label: 'Medium', value: 'medium' }, { label: 'Full', value: 'full' }] },
          align: { type: 'radio', label: 'Alignment', options: [{ label: 'Left', value: 'left' }, { label: 'Center', value: 'center' }, { label: 'Right', value: 'right' }] },
          rounded: { type: 'radio', label: 'Corners', options: [{ label: 'Rounded', value: true }, { label: 'Square', value: false }] },
          link: { type: 'text', label: 'Link when clicked (optional)' },
        },
        render: ({ src, caption, width, align, rounded, link }) => {
          if (!src) return <Box sx={{ my: 2, p: 3, border: `2px dashed ${color.line}`, borderRadius: '12px', color: color.muted, textAlign: 'center', fontSize: 13 }}>Upload an image or paste a link in the panel.</Box>;
          const img = <Box component="img" src={src} alt={caption} sx={{ display: 'block', maxWidth: '100%', width: width === 'small' ? '35%' : width === 'medium' ? '65%' : '100%', height: 'auto', borderRadius: rounded ? '18px' : 0, mx: align === 'center' ? 'auto' : 0, ml: align === 'right' ? 'auto' : undefined }} />;
          return (
            <Box component="figure" sx={{ m: '16px 0' }}>
              {link ? <Box component="a" href={link} target="_blank" rel="noopener noreferrer" sx={{ display: 'block' }}>{img}</Box> : img}
              {caption && <Box component="figcaption" sx={{ mt: 1, fontSize: 13, color: color.muted, textAlign: align === 'left' ? 'left' : align === 'right' ? 'right' : 'center' }}>{caption}</Box>}
            </Box>
          );
        },
      },

      SectionHeading: {
        label: 'Section heading',
        defaultProps: { text: 'Weekly Awards', textColor: '', lineColor: '' },
        fields: { text: { type: 'text', label: 'Heading' }, textColor: colorField('Text color'), lineColor: colorField('Line color') },
        render: ({ text, textColor, lineColor }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 4, mb: 2 }}>
            <Box component="h3" sx={{ ...displayText, m: 0, fontSize: { xs: 20, md: 28 }, letterSpacing: { xs: '0.03em', sm: '0.06em' }, whiteSpace: { xs: 'normal', sm: 'nowrap' }, minWidth: 0, ...(textColor ? { color: textColor } : {}) }}>{text}</Box>
            <Box sx={{ flex: 1, borderTop: `3px solid ${lineColor || textColor || color.cream}` }} />
          </Box>
        ),
      },

      AwardsList: {
        label: 'Weekly awards',
        defaultProps: { items: [{ manager: '', subtitle: '', amount: '$100', winner: true }] },
        fields: {
          items: {
            type: 'array',
            label: 'Awards',
            getItemSummary: (item, i) => `${byId.get(item.manager)?.name ?? 'Manager'}${item.amount ? ` · ${item.amount}` : ''}` || `Award ${(i ?? 0) + 1}`,
            defaultItemProps: { manager: '', subtitle: '', amount: '', winner: false },
            arrayFields: {
              manager: { type: 'select', label: 'Manager', options: managerOptions },
              subtitle: { type: 'text', label: 'What for' },
              amount: { type: 'text', label: 'Amount' },
              winner: { type: 'radio', label: 'Highlight', options: [{ label: 'No', value: false }, { label: 'Yes', value: true }] },
            },
          },
        },
        render: ({ items }) => (
          <Box sx={{ display: 'grid', gap: 1.25, my: 1.5 }}>
            {items.map((item, i) => {
              const team = byId.get(item.manager);
              return (
                <Box
                  key={i}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    p: item.winner ? 2 : 1.5,
                    borderRadius: '24px',
                    background: item.winner ? color.green : color.card2,
                    color: item.winner ? color.ground : color.cream,
                  }}
                >
                  <ManagerChip team={team} fallback={item.manager} size={item.winner ? 64 : 52} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ ...displayText, fontSize: item.winner ? 26 : 20, letterSpacing: '0.03em' }}>{team?.name ?? 'Manager'}</Box>
                    {item.subtitle && <Box sx={{ fontSize: 13, fontWeight: 600, color: item.winner ? 'rgba(0,0,0,0.65)' : color.muted }}>{item.subtitle}</Box>}
                  </Box>
                  {item.amount && <Box sx={{ ...displayText, fontSize: item.winner ? 38 : 28 }}>{item.amount}</Box>}
                </Box>
              );
            })}
          </Box>
        ),
      },

      DotPot: {
        label: 'Top scores podium',
        defaultProps: { items: [{ manager: '', score: '', label: '' }] },
        fields: {
          items: {
            type: 'array',
            label: 'Top scorers',
            getItemSummary: item => `${byId.get(item.manager)?.name ?? 'Manager'}${item.score ? ` · ${item.score}` : ''}`,
            defaultItemProps: { manager: '', score: '', label: '' },
            arrayFields: {
              manager: { type: 'select', label: 'Manager', options: managerOptions },
              score: { type: 'text', label: 'Score' },
              label: { type: 'text', label: 'Caption (e.g. Gold, Silver)' },
            },
          },
        },
        render: ({ items }) => (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: `repeat(${Math.min(Math.max(items.length, 1), 4)}, 1fr)` }, gap: 2, my: 1.5 }}>
            {items.map((item, i) => {
              const team = byId.get(item.manager);
              return (
                <Box key={i} sx={{ textAlign: 'center', display: 'grid', justifyItems: 'center', gap: 0.5, gridColumn: { xs: items.length % 2 === 1 && i === items.length - 1 && items.length > 1 ? '1 / -1' : 'auto', md: 'auto' } }}>
                  <ManagerChip team={team} fallback={item.manager} size={84} />
                  <Box sx={{ ...displayText, fontSize: 20 }}>{team?.name ?? 'Manager'}</Box>
                  {item.score && <Box sx={{ ...displayText, fontSize: 30, color: color.gold }}>{item.score}</Box>}
                  {item.label && <Box sx={{ fontSize: 12, fontWeight: 700, color: color.muted }}>{item.label}</Box>}
                </Box>
              );
            })}
          </Box>
        ),
      },

      Callout: {
        label: 'Big number (high score, etc.)',
        defaultProps: { eyebrow: 'Week 12 high score', number: '176.50', body: '' },
        fields: {
          eyebrow: { type: 'text', label: 'Label' },
          number: { type: 'text', label: 'Big number' },
          body: { type: 'textarea', label: 'Caption' },
        },
        render: ({ eyebrow, number, body }) => (
          <Box sx={{ background: color.card, border: `2.5px solid ${color.line}`, borderRadius: '24px', p: 3, textAlign: 'center', my: 2 }}>
            {eyebrow && <Tag tone="green">{eyebrow}</Tag>}
            <Box sx={{ ...displayText, fontSize: { xs: 56, md: 88 }, mt: 1 }}>{number}</Box>
            {body && <Box sx={{ color: color.muted, mt: 1, lineHeight: 1.6 }}>{body}</Box>}
          </Box>
        ),
      },

      MatchupList: {
        label: 'Matchup recaps',
        defaultProps: { items: [{ winner: '', winnerScore: '', loser: '', loserScore: '', blurb: '' }] },
        fields: {
          items: {
            type: 'array',
            label: 'Matchups',
            getItemSummary: item => `${byId.get(item.winner)?.name ?? 'Winner'} over ${byId.get(item.loser)?.name ?? 'Loser'}`,
            defaultItemProps: { winner: '', winnerScore: '', loser: '', loserScore: '', blurb: '' },
            arrayFields: {
              winner: { type: 'select', label: 'Winner', options: managerOptions },
              winnerScore: { type: 'text', label: 'Winner score' },
              loser: { type: 'select', label: 'Loser', options: managerOptions },
              loserScore: { type: 'text', label: 'Loser score' },
              blurb: { type: 'textarea', label: 'Blurb' },
            },
          },
        },
        render: ({ items }) => (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5, my: 1.5 }}>
            {items.map((m, i) => {
              const w = byId.get(m.winner);
              const l = byId.get(m.loser);
              return (
                <Box key={i} sx={{ border: `2.5px solid ${color.line}`, borderRadius: '24px', p: 2 }}>
                  {([[w, m.winner, m.winnerScore, true], [l, m.loser, m.loserScore, false]] as const).map(([team, id, score, win], j) => (
                    <Box key={j} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, py: 0.5, opacity: win ? 1 : 0.6 }}>
                      <ManagerChip team={team} fallback={id} size={32} />
                      {win && <Box sx={{ width: 10, height: 10, borderRadius: '50%', border: `3px solid ${color.green}` }} />}
                      <Box sx={{ ...displayText, fontSize: { xs: 15, sm: 17 }, flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>{team?.name ?? 'Manager'}</Box>
                      <Box sx={{ ...displayText, fontSize: 20 }}>{score}</Box>
                    </Box>
                  ))}
                  {m.blurb && <Box sx={{ mt: 1, fontSize: 14, lineHeight: 1.6, color: color.cream }}>{m.blurb}</Box>}
                </Box>
              );
            })}
          </Box>
        ),
      },

      RivalryBanner: {
        label: 'Rivalry Week banner',
        defaultProps: { title: 'Rivalry Week', sub: 'Year 3' },
        fields: { title: { type: 'text' }, sub: { type: 'text', label: 'Subtitle' } },
        render: ({ title, sub }) => (
          <Box sx={{ background: color.card, borderRadius: '24px', py: 2.5, px: 3, textAlign: 'center', my: 4 }}>
            <Box sx={{ ...displayText, fontSize: { xs: 36, md: 56 } }}>{title}</Box>
            {sub && <Box sx={{ ...displayText, fontSize: 16, letterSpacing: '0.2em', color: color.green }}>{sub}</Box>}
          </Box>
        ),
      },

      PowerRankings: {
        label: 'Power Rankings',
        defaultProps: { items: [{ manager: '', record: '', move: 'same', blurb: '' }] },
        fields: {
          items: {
            type: 'array',
            label: 'Teams (listed in rank order, #1 first)',
            getItemSummary: (item, i) => `#${(i ?? 0) + 1} ${byId.get(item.manager)?.name ?? 'Manager'}`,
            defaultItemProps: { manager: '', record: '', move: 'same', blurb: '' },
            arrayFields: {
              manager: { type: 'select', label: 'Manager', options: managerOptions },
              record: { type: 'text', label: 'Record (e.g. 8-4)' },
              move: { type: 'select', label: 'Movement', options: [{ label: 'No change', value: 'same' }, { label: 'Up', value: 'up' }, { label: 'Down', value: 'down' }] },
              blurb: { type: 'textarea', label: 'Blurb' },
            },
          },
        },
        render: ({ items }) => (
          <Box sx={{ display: 'grid', gap: 1.25, my: 1.5 }}>
            {items.map((item, i) => {
              const team = byId.get(item.manager);
              const arrow = item.move === 'up' ? '▲' : item.move === 'down' ? '▼' : '–';
              const arrowColor = item.move === 'up' ? color.green : item.move === 'down' ? color.redText : color.muted;
              return (
                <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, borderRadius: '24px', background: i === 0 ? color.green : color.card2, color: i === 0 ? color.ground : color.cream }}>
                  <Box sx={{ ...displayText, fontSize: 30, width: 44, textAlign: 'center' }}>{i + 1}</Box>
                  <ManagerChip team={team} fallback={item.manager} size={48} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ ...displayText, fontSize: 20 }}>{team?.name ?? 'Manager'}{item.record && <Box component="span" sx={{ fontSize: 14, ml: 1, opacity: 0.7 }}>{item.record}</Box>}</Box>
                    {item.blurb && <Box sx={{ fontSize: 13, lineHeight: 1.5, color: i === 0 ? 'rgba(0,0,0,0.7)' : color.muted }}>{item.blurb}</Box>}
                  </Box>
                  <Box sx={{ fontWeight: 900, color: i === 0 ? color.ground : arrowColor }}>{arrow}</Box>
                </Box>
              );
            })}
          </Box>
        ),
      },

      PlayoffWatch: {
        label: 'Playoff / Toilet Bowl watch',
        defaultProps: { heading: 'NFC playoff picture', items: [{ manager: '', seed: '1', status: 'Alive', note: '' }] },
        fields: {
          heading: { type: 'text', label: 'Heading (e.g. AFC playoffs, NFC Toilet Bowl)' },
          items: {
            type: 'array',
            label: 'Teams',
            getItemSummary: item => `${item.seed ? `#${item.seed} ` : ''}${byId.get(item.manager)?.name ?? 'Manager'} · ${item.status}`,
            defaultItemProps: { manager: '', seed: '', status: 'Alive', note: '' },
            arrayFields: {
              manager: { type: 'select', label: 'Manager', options: managerOptions },
              seed: { type: 'text', label: 'Seed' },
              status: { type: 'select', label: 'Status', options: ['Clinched', 'Bye', 'Alive', 'Eliminated'].map(v => ({ label: v, value: v })) },
              note: { type: 'text', label: 'What they need' },
            },
          },
        },
        render: ({ heading, items }) => (
          <Box sx={{ border: `2.5px solid ${color.line}`, borderRadius: '24px', p: 2, my: 2 }}>
            {heading && <Box sx={{ ...displayText, fontSize: 24, mb: 1.25 }}>{heading}</Box>}
            <Box sx={{ display: 'grid', gap: 0.75 }}>
              {items.map((item, i) => {
                const team = byId.get(item.manager);
                const tone = item.status === 'Eliminated' ? 'red' : item.status === 'Alive' ? 'gold' : 'green';
                return (
                  <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, py: 0.5, opacity: item.status === 'Eliminated' ? 0.6 : 1 }}>
                    <Box sx={{ ...displayText, fontSize: 20, width: 28, textAlign: 'center' }}>{item.seed}</Box>
                    <ManagerChip team={team} fallback={item.manager} size={36} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ ...displayText, fontSize: 17 }}>{team?.name ?? 'Manager'}</Box>
                      {item.note && <Box sx={{ fontSize: 12, color: color.muted }}>{item.note}</Box>}
                    </Box>
                    <Tag tone={tone}>{item.status}</Tag>
                  </Box>
                );
              })}
            </Box>
          </Box>
        ),
      },

      TradeReport: {
        label: 'Trade report',
        defaultProps: { managerA: '', givesA: '', managerB: '', givesB: '', take: '' },
        fields: {
          managerA: { type: 'select', label: 'Manager A', options: managerOptions },
          givesA: { type: 'textarea', label: 'A sends (one player per line)' },
          managerB: { type: 'select', label: 'Manager B', options: managerOptions },
          givesB: { type: 'textarea', label: 'B sends (one player per line)' },
          take: { type: 'textarea', label: 'Commissioner take (optional)' },
        },
        render: ({ managerA, givesA, managerB, givesB, take }) => (
          <Box sx={{ border: `2.5px solid ${color.line}`, borderRadius: '24px', p: 2, my: 2 }}>
            <Box sx={{ ...displayText, fontSize: 14, letterSpacing: '0.12em', color: color.green, mb: 1.25, textAlign: 'center' }}>Trade alert</Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              {([[managerA, givesA], [managerB, givesB]] as const).map(([id, gives], i) => {
                const team = byId.get(id);
                return (
                  <Box key={i} sx={{ textAlign: 'center', display: 'grid', justifyItems: 'center', gap: 0.5 }}>
                    <ManagerChip team={team} fallback={id} size={56} />
                    <Box sx={{ ...displayText, fontSize: 18 }}>{team?.name ?? 'Manager'}</Box>
                    <Box sx={{ fontSize: 11, fontWeight: 800, color: color.muted, textTransform: 'uppercase' }}>Sends</Box>
                    {gives.split('\n').filter(Boolean).map((line, j) => <Box key={j} sx={{ fontWeight: 700 }}>{line}</Box>)}
                  </Box>
                );
              })}
            </Box>
            {take && <Box sx={{ mt: 1.5, fontSize: 14, lineHeight: 1.6, color: color.cream, textAlign: 'center' }}>{take}</Box>}
          </Box>
        ),
      },

      RuleChange: {
        label: 'Rule change / Constitution',
        defaultProps: { title: 'Rule change', was: '', now: '', note: '' },
        fields: {
          title: { type: 'text', label: 'Rule' },
          was: { type: 'textarea', label: 'Old rule' },
          now: { type: 'textarea', label: 'New rule' },
          note: { type: 'textarea', label: 'Why / vote result (optional)' },
        },
        render: ({ title, was, now, note }) => (
          <Box sx={{ background: color.card, border: `2.5px solid ${color.line}`, borderRadius: '24px', p: 2.5, my: 2 }}>
            <Box sx={{ ...displayText, fontSize: 26, mb: 1.5 }}>{title}</Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1.5 }}>
              <Box sx={{ background: color.card2, borderRadius: '12px', p: 1.5 }}>
                <Tag tone="cream">Was</Tag>
                <Box sx={{ mt: 0.75, lineHeight: 1.6, color: color.muted }}>{was}</Box>
              </Box>
              <Box sx={{ background: color.card2, borderRadius: '12px', p: 1.5 }}>
                <Tag tone="green">Now</Tag>
                <Box sx={{ mt: 0.75, lineHeight: 1.6 }}>{now}</Box>
              </Box>
            </Box>
            {note && <Box sx={{ mt: 1.5, fontSize: 14, lineHeight: 1.6, color: color.muted }}>{note}</Box>}
          </Box>
        ),
      },

      ChampionCard: {
        label: 'Champion crowned',
        defaultProps: { manager: '', year: '2026', line: '', body: '' },
        fields: {
          manager: { type: 'select', label: 'Champion', options: managerOptions },
          year: { type: 'text', label: 'Season' },
          line: { type: 'text', label: 'Result (e.g. Beat Fragile Italian 312.4–288.1)' },
          body: { type: 'textarea', label: 'Write-up (optional)' },
        },
        render: ({ manager, year, line, body }) => {
          const team = byId.get(manager);
          return (
            <Box sx={{ background: color.gold, color: color.ground, borderRadius: '24px', p: 3, my: 3, textAlign: 'center', display: 'grid', justifyItems: 'center', gap: 0.75 }}>
              <Box sx={{ ...displayText, fontSize: 14, letterSpacing: '0.2em' }}>★ {year} CCFL Champion ★</Box>
              <ManagerChip team={team} fallback={manager} size={96} />
              <Box sx={{ ...displayText, fontSize: { xs: 34, md: 52 } }}>{team?.name ?? 'Manager'}</Box>
              {line && <Box sx={{ fontWeight: 800 }}>{line}</Box>}
              {body && <Box sx={{ lineHeight: 1.6, maxWidth: 560 }}>{body}</Box>}
            </Box>
          );
        },
      },

      CustomBlock: {
        label: 'Custom block (build your own)',
        defaultProps: { tone: 'card', align: 'center', eyebrow: '', headline: 'Your headline', bigNumber: '', body: '', imageUrl: '', manager: '', rows: [], bgColor: '', textColor: '' },
        fields: {
          tone: { type: 'select', label: 'Look', options: [{ label: 'Dark card', value: 'card' }, { label: 'Outlined', value: 'outline' }, { label: 'Green', value: 'green' }, { label: 'Gold', value: 'gold' }, { label: 'Red', value: 'red' }] },
          align: { type: 'radio', label: 'Alignment', options: [{ label: 'Center', value: 'center' }, { label: 'Left', value: 'left' }] },
          eyebrow: { type: 'text', label: 'Small label (optional)' },
          headline: { type: 'text', label: 'Headline (optional)' },
          bigNumber: { type: 'text', label: 'Big number or word (optional)' },
          manager: { type: 'select', label: 'Show a manager (optional)', options: managerOptions },
          imageUrl: imageField('Image (optional)'),
          bgColor: colorField('Background color (overrides Look)'),
          textColor: colorField('Text color'),
          body: { type: 'textarea', label: 'Text (optional)' },
          rows: {
            type: 'array',
            label: 'Rows (optional list: label, value, note)',
            getItemSummary: item => `${item.label || 'Row'}${item.value ? ` · ${item.value}` : ''}`,
            defaultItemProps: { label: '', value: '', note: '' },
            arrayFields: { label: { type: 'text', label: 'Label' }, value: { type: 'text', label: 'Value' }, note: { type: 'text', label: 'Note' } },
          },
        },
        render: ({ tone, align, eyebrow, headline, bigNumber, body, imageUrl, manager, rows, bgColor, textColor }) => {
          const solid = !bgColor && (tone === 'green' || tone === 'gold' || tone === 'red');
          const bg = bgColor || (tone === 'green' ? color.green : tone === 'gold' ? color.gold : tone === 'red' ? color.red : tone === 'outline' ? 'transparent' : color.card);
          const fg = textColor || (solid ? color.ground : color.cream);
          const sub = textColor || (solid ? 'rgba(0,0,0,0.65)' : color.muted);
          const team = byId.get(manager);
          const left = align === 'left';
          return (
            <Box sx={{ background: bg, color: fg, border: tone === 'outline' ? `2.5px solid ${color.line}` : 'none', borderRadius: '24px', p: 3, my: 2, textAlign: left ? 'left' : 'center', display: 'grid', justifyItems: left ? 'start' : 'center', gap: 1 }}>
              {eyebrow && <Tag tone={solid ? 'cream' : 'green'}>{eyebrow}</Tag>}
              {manager && <ManagerChip team={team} fallback={manager} size={72} />}
              {imageUrl && <Box component="img" src={imageUrl} alt="" sx={{ maxWidth: '100%', maxHeight: 320, borderRadius: '12px' }} />}
              {headline && <Box sx={{ ...displayText, fontSize: { xs: 28, md: 40 } }}>{headline}</Box>}
              {bigNumber && <Box sx={{ ...displayText, fontSize: { xs: 56, md: 88 } }}>{bigNumber}</Box>}
              {body && <Box sx={{ lineHeight: 1.6, color: sub, whiteSpace: 'pre-wrap' }}>{body}</Box>}
              {rows.length > 0 && (
                <Box sx={{ width: '100%', display: 'grid', gap: 0.5, mt: 0.5, textAlign: 'left' }}>
                  {rows.map((r, i) => (
                    <Box key={i} sx={{ display: 'flex', gap: 1.5, alignItems: 'baseline', py: 0.5, borderTop: i ? `1px solid ${solid ? 'rgba(0,0,0,0.2)' : color.line}` : 'none' }}>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box sx={{ fontWeight: 800 }}>{r.label}</Box>
                        {r.note && <Box sx={{ fontSize: 12, color: sub }}>{r.note}</Box>}
                      </Box>
                      <Box sx={{ ...displayText, fontSize: 22 }}>{r.value}</Box>
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          );
        },
      },

      RivalryCard: {
        label: 'Rivalry matchup card',
        defaultProps: {
          name: 'Rivalry Name',
          managerA: '', recordA: '',
          managerB: '', recordB: '',
          trophyName: '', trophyImageUrl: '',
          series: '',
          history: [],
          body: '<p>The story of the rivalry…</p>',
        },
        fields: {
          name: { type: 'text', label: 'Rivalry name' },
          managerA: { type: 'select', label: 'Manager (left)', options: managerOptions },
          recordA: { type: 'text', label: 'Left record · seed (e.g. 5-7 · 7th)' },
          managerB: { type: 'select', label: 'Manager (right)', options: managerOptions },
          recordB: { type: 'text', label: 'Right record · seed' },
          trophyName: { type: 'text', label: 'Trophy name' },
          trophyImageUrl: imageField('Trophy image'),
          series: { type: 'text', label: 'Series (e.g. Anthony leads 2-0)' },
          history: {
            type: 'array',
            label: 'Past results',
            getItemSummary: item => `${item.year} ${item.text}`,
            defaultItemProps: { year: '2025', text: '' },
            arrayFields: { year: { type: 'text' }, text: { type: 'text', label: 'Result' } },
          },
          body: { type: 'richtext', label: 'Write-up' },
        },
        render: ({ name, managerA, recordA, managerB, recordB, trophyName, trophyImageUrl, series, history, body }) => {
          const a = byId.get(managerA);
          const b = byId.get(managerB);
          const side = (team: Team | undefined, id: string, record: string) => (
            <Box sx={{ textAlign: 'center', display: 'grid', justifyItems: 'center', gap: 0.75 }}>
              <ManagerChip team={team} fallback={id} size={96} />
              <Box sx={{ ...displayText, fontSize: 20, background: color.card2, borderRadius: 999, px: 2, py: 0.5 }}>{team?.name ?? 'Manager'}</Box>
              <Box sx={{ fontSize: 12, color: color.muted, fontWeight: 700 }}>{record}</Box>
            </Box>
          );
          return (
            <Box sx={{ border: `2.5px solid ${color.line}`, borderRadius: '24px', p: { xs: 2, md: 3 }, my: 2.5 }}>
              <Box sx={{ ...displayText, textAlign: 'center', fontSize: { xs: 26, md: 36 }, mb: 2 }}>★ {name} ★</Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 1.5 }}>
                {side(a, managerA, recordA)}
                <Box sx={{ textAlign: 'center', display: 'grid', justifyItems: 'center', gap: 0.5, maxWidth: 120 }}>
                  {trophyImageUrl && <Box component="img" src={trophyImageUrl} alt="" sx={{ width: 90, height: 'auto' }} />}
                  {trophyName && <Box sx={{ fontFamily: font.script, fontSize: 18 }}>{trophyName}</Box>}
                  <Box sx={{ ...displayText, fontSize: 13, background: color.card2, borderRadius: '50%', width: 34, height: 34, display: 'grid', placeItems: 'center' }}>VS</Box>
                </Box>
                {side(b, managerB, recordB)}
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center', mt: 2 }}>
                {series && <Tag tone="green">{series}</Tag>}
                {history.map((h, i) => (
                  <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.75, background: color.card2, borderRadius: 999, pr: 1.5 }}>
                    <Tag tone="cream">{h.year}</Tag>
                    <Box sx={{ fontSize: 12 }}>{h.text}</Box>
                  </Box>
                ))}
              </Box>
              <Box sx={{ mt: 2, lineHeight: 1.7, '& p': { m: '0 0 1em' } }}>{body}</Box>
            </Box>
          );
        },
      },

      Poll: {
        label: 'League poll',
        defaultProps: { pollId: '', mode: 'vote', compact: 'no' },
        fields: {
          pollId: { type: 'text', label: 'Poll ID (from Admin > Polls)' },
          mode: { type: 'radio', label: 'Show', options: [{ label: 'Voting (turns into results when it closes)', value: 'vote' }, { label: 'Results only', value: 'results' }] },
          compact: { type: 'radio', label: 'Question', options: [{ label: 'Show the question', value: 'no' }, { label: 'Hide it (the headline already says it)', value: 'yes' }] },
        },
        render: ({ pollId, mode, compact }) => <EmbeddedPoll pollId={pollId} mode={mode ?? 'vote'} compact={compact} />,
      },

      Questionnaire: {
        label: 'Questionnaire',
        defaultProps: { questionnaireId: '' },
        fields: { questionnaireId: { type: 'text', label: 'Questionnaire ID (from Admin > Questionnaires)' } },
        render: ({ questionnaireId }) => <EmbeddedQuestionnaire questionnaireId={questionnaireId} />,
      },

      Bracket: {
        label: 'Playoff bracket',
        defaultProps: { kind: 'playoff', asOfWeek: '14' },
        fields: {
          kind: { type: 'radio', label: 'Bracket', options: [{ label: 'Playoffs', value: 'playoff' }, { label: 'Toilet Bowl', value: 'toilet' }] },
          asOfWeek: { type: 'text', label: 'Show results through week (frozen, so later weeks do not change it)' },
        },
        render: ({ kind, asOfWeek }) => <BracketBlock kind={kind === 'toilet' ? 'toilet' : 'playoff'} asOfWeek={Number(asOfWeek) || undefined} />,
      },

      ClosingCard: {
        label: 'Closing card',
        defaultProps: { text: 'This was a long one, who’s made it to the bottom?', sub: '', bgColor: '', textColor: '', countdownPollId: '' },
        fields: { text: { type: 'text', label: 'Line (use {time} for a live poll countdown)' }, countdownPollId: { type: 'text', label: 'Poll ID for the countdown (optional)' }, sub: { type: 'text', label: 'Small print' }, bgColor: colorField('Background color'), textColor: colorField('Text color') },
        render: ({ text, sub, bgColor, textColor, countdownPollId }) => (
          <Box sx={{ background: bgColor || color.green, color: textColor || color.ground, borderRadius: '24px', p: 3, textAlign: 'center', my: 4 }}>
            <Box sx={{ ...displayText, fontSize: { xs: 24, md: 32 } }}><CountdownText text={text} pollId={countdownPollId ?? ''} /></Box>
            {sub && <Box sx={{ mt: 1, fontWeight: 700, fontSize: 14 }}>{sub}</Box>}
          </Box>
        ),
      },
    },
  };
}
