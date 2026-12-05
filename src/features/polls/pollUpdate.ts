// Every poll lives in Updates: creating one publishes an update that carries it. While the poll is open the update
// is the voting page; once it closes the same update shows the final results (see the Poll block in articles/blocks.tsx).
import type { NewsItem } from '../content';

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function pollUpdate(pollId: string, question: string, intro: string, deadline: Date): Omit<NewsItem, 'id'> & { blocksJson: string } {
  const blocks = [
    { type: 'TitleBanner', props: { season: 'League poll', date: '', titleLead: 'Cast your', titleAccent: 'vote', leadColor: '', accentColor: '', bgColor: '', image: '' } },
    ...(intro.trim() ? [{ type: 'Prose', props: { headline: '', body: intro.trim().split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join(''), textColor: '', headlineColor: '', size: 'm', align: 'left' } }] : []),
    { type: 'Poll', props: { pollId, mode: 'vote' } },
    { type: 'ClosingCard', props: { text: 'Voting closes in {time}.', sub: 'One vote per owner. You can change it until then.', bgColor: '', textColor: '', countdownPollId: pollId } },
  ];
  return {
    title: question.trim(),
    category: 'Polls',
    date: new Date().toISOString().slice(0, 10),
    summary: `A league poll. Vote by ${deadline.toLocaleDateString([], { month: 'short', day: 'numeric' })}; the same page shows the results once it closes.`,
    featured: false,
    pollId,
    blocksJson: JSON.stringify({ content: blocks.map((b, i) => ({ type: b.type, props: { ...b.props, id: `poll-${i}` } })), root: { props: {} } }),
  };
}
