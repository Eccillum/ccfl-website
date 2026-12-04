// The player's voice, first person. This is the plain-template version of what the Haiku model will write later:
// the engine decides and produces structured hints, and this turns them into words. It is also the fallback
// if a model call ever fails, so it must always read well on its own.
import { formatMoney, type Decision, type NegotiationPrefs, type Offer } from '../../lib/cap/engine';

const per = (o: Offer) => formatMoney(o.total / o.years);

export function playerLine(d: Decision, offer: Offer, prefs: NegotiationPrefs): string {
  const hint = (lever: 'guarantee' | 'years' | 'salary') => d.hints.find(h => h.lever === lever);
  switch (d.result) {
    case 'accept':
      return `Deal. ${offer.years} years, ${formatMoney(offer.total)}, ${formatMoney(offer.guaranteed)} guaranteed. Let's get it done.`;
    case 'counter': {
      const c = d.counter!;
      const also = d.lever === 'guarantee' ? hint('years') : hint('guarantee');
      const alt = also?.lever === 'years' && also.to !== offer.years
        ? ` I'd also feel better at ${also.to} years.`
        : also?.lever === 'guarantee' ? ` More guaranteed money would help too.` : '';
      if (d.lever === 'guarantee') {
        const all = c.guaranteed >= c.total * 0.99;
        return `I like the number, but I need more security. ${all ? 'Guarantee the whole deal' : `Get me to ${formatMoney(c.guaranteed)} guaranteed`} and I'm close.${alt}`;
      }
      if (d.lever === 'years') return `The money is close, but I'd rather do ${c.years} years than ${offer.years}. Do that and we can talk.`;
      return prefs.guaranteeWeight >= 0.15
        ? `I'm closer to ${per(c)} a year. Or guarantee more of it and I'll come down.`
        : `I'm looking at about ${per(c)} a year. Meet me near there and we're good.`;
    }
    case 'reject':
      return `That's not serious. You're not close, and I won't keep talking at that number.`;
    default:
      return `We're done here. I'm going to see what the market says.`;
  }
}
