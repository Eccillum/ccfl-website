// Publishing a questionnaire also posts a headline that carries it, the same way polls do.
import type { NewsItem } from '../content';

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const paragraphs = (t: string) => t.split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');

export function questionnaireUpdate(questionnaireId: string, title: string, description: string, deadline?: Date): Omit<NewsItem, 'id'> & { blocksJson: string } {
  const intro = description.trim().split(/\n{2,}/).slice(0, 2).join('\n\n');
  const blocks = [
    ...(intro ? [{ type: 'Prose', props: { headline: '', body: paragraphs(intro), textColor: '', headlineColor: '', size: 'm', align: 'left' } }] : []),
    { type: 'Questionnaire', props: { questionnaireId } },
  ];
  return {
    title: title.trim(),
    category: 'Questionnaire',
    date: new Date().toISOString().slice(0, 10),
    summary: `A league questionnaire for every manager.${deadline ? ` Due ${deadline.toLocaleDateString([], { month: 'short', day: 'numeric' })}.` : ''} Fill it out on the Questionnaires page.`,
    featured: false,
    questionnaireId,
    blocksJson: JSON.stringify({ content: blocks.map((b, i) => ({ type: b.type, props: { ...b.props, id: `survey-${i}` } })), root: { props: {} } }),
  };
}
