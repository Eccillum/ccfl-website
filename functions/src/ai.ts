// The player's voice, worded by Claude through the Anthropic API (key: the ANTHROPIC_API_KEY server secret; this
// file runs only on the server). The engine has already decided; this only words the reply. If the model is off, over its daily
// limit, slow, or says anything the engine did not produce, the built-in template is used instead, so a reply always exists.
import { getFirestore } from 'firebase-admin/firestore';
import { type CapConfig, type Decision, type NegotiationPrefs, type Offer } from '../../src/lib/cap/engine';
import { playerLine } from '../../src/features/cap/voice';

const SYSTEM = [
  'You voice an NFL fantasy football player in a contract negotiation with his team owner.',
  'Reply with one or two short sentences, first person, casual, with a little personality.',
  'Use only the facts given. Mention only dollar amounts and years that appear in the facts. Never reveal a formula, a score, or a hidden range.',
  'If the result is "counter", say which lever you want moved: guarantee, years, or salary.',
  'Plain text only. No markdown, no quotes around the reply.',
].join(' ');

const m = (d: number) => (d / 1_000_000).toFixed(1);

/** The only numbers the reply may contain, taken from the engine's own output. */
function facts(decision: Decision, offer: Offer, prefs: NegotiationPrefs, age: number | null) {
  const allowed = new Set<number>([offer.years, prefs.preferredYears]);
  const money = (d: number) => { allowed.add(Number(m(d))); allowed.add(Math.round(d / 1_000_000)); };
  money(offer.total); money(offer.total / offer.years); money(offer.guaranteed);
  const f: Record<string, unknown> = {
    result: decision.result,
    yourOffer: { years: offer.years, perYearMillions: m(offer.total / offer.years), totalMillions: m(offer.total), guaranteedMillions: m(offer.guaranteed) },
    iPreferYears: prefs.preferredYears,
    iValueGuaranteedMoney: prefs.guaranteeWeight >= 0.15,
    myAge: age,
    lever: decision.lever ?? null,
  };
  if (decision.counter) {
    const c = decision.counter;
    money(c.total); money(c.total / c.years); money(c.guaranteed); allowed.add(c.years);
    f.myCounter = { years: c.years, perYearMillions: m(c.total / c.years), totalMillions: m(c.total), guaranteedMillions: m(c.guaranteed) };
  }
  return { facts: f, allowed };
}

/** Rejects a reply that mentions a number the engine did not produce, or is too long. */
function acceptable(text: string, allowed: Set<number>): boolean {
  if (!text || text.length > 320 || /[`*#]/.test(text)) return false;
  for (const raw of text.match(/\d+(?:\.\d+)?/g) ?? []) {
    const n = Number(raw);
    if (![...allowed].some(a => Math.abs(a - n) < 0.051)) return false;
  }
  return true;
}

/** Counts one model call against today's limit. Returns false when the limit is reached. */
async function takeCall(limit: number): Promise<boolean> {
  const db = getFirestore();
  const ref = db.collection('capAiUsage').doc(new Date().toISOString().slice(0, 10));
  return db.runTransaction(async tx => {
    const used = ((await tx.get(ref)).data()?.calls as number | undefined) ?? 0;
    if (used >= limit) return false;
    tx.set(ref, { calls: used + 1 }, { merge: true });
    return true;
  });
}

export async function voiceLine(decision: Decision, offer: Offer, prefs: NegotiationPrefs, age: number | null, cfg: CapConfig, apiKey: string | undefined): Promise<{ line: string; by: 'model' | 'template' }> {
  const template = playerLine(decision, offer, prefs);
  if (!cfg.ai.enabled || !apiKey) return { line: template, by: 'template' };
  try {
    if (!(await takeCall(cfg.ai.maxCallsPerDay))) return { line: template, by: 'template' };
    const { facts: f, allowed } = facts(decision, offer, prefs, age);
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: cfg.ai.model, max_tokens: 120, system: SYSTEM, messages: [{ role: 'user', content: JSON.stringify(f) }] }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { line: template, by: 'template' };
    const body = (await res.json()) as { content?: Array<{ type: string; text?: string }> };
    const text = body.content?.find(c => c.type === 'text')?.text?.trim() ?? '';
    return acceptable(text, allowed) ? { line: text, by: 'model' } : { line: template, by: 'template' };
  } catch {
    return { line: template, by: 'template' };
  }
}
