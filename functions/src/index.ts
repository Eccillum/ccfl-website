import { restructureContract } from './restructure';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { defineSecret } from 'firebase-functions/params';
import { setGlobalOptions } from 'firebase-functions/v2';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { acceptCounter, negotiate } from './negotiate';
import { createLinkCode, linkStatus } from './discord';
import { decideOption } from './option';
import { castVote, pollResults } from './polls';
import { submitQuestionnaire } from './questionnaires';
import { sendVoteReminders } from './voteReminders';
import { refreshMarket } from './sleeper';
import { dailyCheckpoint } from './capAudit';
export { auditCapConfig, auditContracts, auditMarket } from './capAudit';

initializeApp();
setGlobalOptions({ region: 'us-central1', maxInstances: 3 });

const ANTHROPIC_API_KEY = defineSecret('ANTHROPIC_API_KEY');

/** A manager (or the commissioner, while testing) sends a numeric offer. The decision is made here. */
export const negotiateOffer = onCall({ secrets: [ANTHROPIC_API_KEY], memory: '256MiB', timeoutSeconds: 30 }, req => negotiate(req, ANTHROPIC_API_KEY.value() || undefined));

export const acceptPlayerCounter = onCall({ memory: '256MiB', timeoutSeconds: 30 }, acceptCounter);

/** Fifth-year option: quote the price, exercise or decline. */
export const restructurePlayerContract = onCall({ memory: '256MiB', timeoutSeconds: 30 }, restructureContract);
export const decideFifthYearOption = onCall({ memory: '256MiB', timeoutSeconds: 30 }, decideOption);

/** Commissioner button: rebuild the market snapshot now. */
export const refreshMarketNow = onCall({ memory: '1GiB', timeoutSeconds: 300 }, async req => {
  const email = req.auth?.token.email?.toLowerCase();
  if (!email) throw new HttpsError('unauthenticated', 'Sign in first.');
  const role = (await getFirestore().collection('approvedUsers').doc(email).get()).data()?.role;
  if (role !== 'commissioner') throw new HttpsError('permission-denied', 'Commissioners only.');
  const doc = await refreshMarket();
  return { updatedAt: doc.updatedAt, players: Object.keys(doc.players).length };
});

/** Weekly refresh, so prices follow the season without anyone pressing a button. */
export const refreshMarketWeekly = onSchedule({ schedule: 'every tuesday 06:00', timeZone: 'America/New_York', memory: '1GiB', timeoutSeconds: 300 }, async () => {
  await refreshMarket();
});

/** Polls: the browser never reads votes. These record one vote per member and return tallies only when allowed. */
export const castPollVote = onCall({ memory: '256MiB', timeoutSeconds: 30 }, castVote);
export const getPollResults = onCall({ memory: '256MiB', timeoutSeconds: 30 }, pollResults);

/** Questionnaires: validate and record one submission per member. */
export const submitQuestionnaireResponse = onCall({ memory: '256MiB', timeoutSeconds: 30 }, submitQuestionnaire);

/** Discord linking: a member gets a one-time code to give the bot with /link. The bot does the rest. */
export const createDiscordLinkCode = onCall({ memory: '256MiB', timeoutSeconds: 30 }, createLinkCode);
export const getDiscordLinkStatus = onCall({ memory: '256MiB', timeoutSeconds: 30 }, linkStatus);

/** Posts vote counts for open polls to the Discord channel (about a day out, then a few hours out). Set the secret with: firebase functions:secrets:set DISCORD_REMINDER_WEBHOOK */
const reminderWebhook = defineSecret('DISCORD_REMINDER_WEBHOOK');
export const pollVoteReminders = onSchedule({ schedule: 'every 60 minutes', timeZone: 'America/New_York', memory: '256MiB', timeoutSeconds: 60, secrets: [reminderWebhook] }, async () => {
  await sendVoteReminders(reminderWebhook.value());
});

/** Daily cap-audit checkpoint: saves the chain head and each team's committed salary. The Discord bot posts it (and every audit entry) to the contracts channel. */
export const capAuditCheckpoint = onSchedule({ schedule: 'every day 06:30', timeZone: 'America/New_York', memory: '256MiB', timeoutSeconds: 60 }, async () => {
  await dailyCheckpoint();
});
