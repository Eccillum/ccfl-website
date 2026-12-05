// A throwaway update with an embedded poll, for trying the poll flow end to end. Saved as a draft.
import type { ArticleData } from './blocks';

export const POLL_TEST_META = {
  title: 'Poll test: how should we handle the Week 14 tiebreaker?',
  category: 'Recaps' as const,
  date: '2026-12-05',
  summary: 'A test update with an embedded poll. Not for publishing.',
  featured: false,
  draft: true,
};

export const POLL_TEST_POLL = {
  question: 'How should we break a tie for the final playoff spot?',
  options: ['Head-to-head record', 'Total points scored', 'Coin flip'],
  anonymous: false,
  showResults: 'afterClose' as const,
};

export const pollTestArticle = (pollId: string): ArticleData => ({
  content: [
    { type: 'TitleBanner', props: { id: 'pt-0', season: 'Test', date: '', titleLead: 'Playoff', titleAccent: 'Tiebreaker', leadColor: '', accentColor: '', bgColor: '', image: '' } },
    { type: 'Prose', props: { id: 'pt-1', headline: 'Two teams could finish level for the last playoff spot', body: '<p>The charter is clear about who gets in on record, but it says less about what happens when two teams finish with the same record. Before it comes up for real, tell us how you would settle it.</p><p>Vote below. You can change your answer until the poll closes, and results are revealed once it does.</p>', textColor: '', headlineColor: '', size: 'm', align: 'left' } },
    { type: 'SectionHeading', props: { id: 'pt-2', text: 'Cast your vote', textColor: '', lineColor: '' } },
    { type: 'Poll', props: { id: 'pt-3', pollId } },
    { type: 'ClosingCard', props: { id: 'pt-4', text: 'Polls close in {time}.', sub: 'One vote per owner.', bgColor: '', textColor: '', countdownPollId: pollId } },
  ],
  root: { props: {} },
} as ArticleData);
