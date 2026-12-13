export type LegalClause = { n: string; title: string; body: string };
export type LegalArticle = { numeral: string; title: string; clauses: LegalClause[] };
export type LegalDocument = {
  slug: 'terms' | 'privacy';
  title: string;
  short: string;
  version: string;
  effective: string;
  intro: string;
  articles: LegalArticle[];
};

export const LEGAL_EFFECTIVE = 'December 5, 2026';
export const LEGAL_VERSION = '1.0';
export const LEGAL_OPERATORS = 'Matthew Newton and Kevin McLaughlin';

const SERVICES =
  'the CCFL website at ccfl.football (the "Website"), the CCFL Discord bot (the "Bot"), and the CCFL Discord server (the "Server"), together the "Services"';

export const TERMS: LegalDocument = {
  slug: 'terms',
  title: 'Terms of Service',
  short: 'The rules for using the CCFL website, Discord bot and Discord server.',
  version: LEGAL_VERSION,
  effective: LEGAL_EFFECTIVE,
  intro: `These Terms of Service ("Terms") govern your use of ${SERVICES}, operated by the Couch Coaching Football League ("CCFL", "we", "us") under its commissioners, ${LEGAL_OPERATORS} (the "Commissioners"). By using any of the Services you agree to these Terms.`,
  articles: [
    { numeral: 'I', title: 'The Services', clauses: [
      { n: '1.1', title: 'Purpose', body: 'The Services exist to run a private fantasy football league: standings, updates, polls, questionnaires, draft and contract records, league history and announcements.' },
      { n: '1.2', title: 'Website', body: 'The Website presents league information and, for signed-in owners, tools such as polls, questionnaires and, where enabled, salary cap and contract features.' },
      { n: '1.3', title: 'Bot', body: 'The Bot is a Discord application that posts league updates and reminders, answers commands such as standings and matchup lookups, and links a Discord account to a Website account.' },
      { n: '1.4', title: 'Server', body: 'The Server is the league’s private Discord community. Access and roles are granted by the Commissioners.' },
      { n: '1.5', title: 'Not commercial', body: 'The Services are a hobby project. Nothing is sold, and no fees are charged for using them. Any league dues are handled under the league charter, not through the Services.' },
    ] },
    { numeral: 'II', title: 'Eligibility and Accounts', clauses: [
      { n: '2.1', title: 'Who may use them', body: 'The Services are for CCFL owners and for viewers or fans the Commissioners invite. You must be at least 18 years old.' },
      { n: '2.2', title: 'Owner accounts', body: 'An owner account must be approved by a Commissioner and is linked to one team. You are responsible for activity under your account and for keeping your sign-in secure.' },
      { n: '2.3', title: 'One person, one vote', body: 'You may not vote, answer a questionnaire or act for another owner, and may not share your account.' },
      { n: '2.4', title: 'Discord linking', body: 'Linking your Discord account to your Website account is optional. Linking gives you the matching roles on the Server. You may unlink at any time.' },
    ] },
    { numeral: 'III', title: 'Acceptable Use', clauses: [
      { n: '3.1', title: 'Conduct', body: 'Treat other members with respect. Do not harass, threaten or discriminate against anyone, and do not post unlawful, hateful, sexually explicit or deceptive content.' },
      { n: '3.2', title: 'Integrity', body: 'Do not attempt to access data you are not meant to see, including other owners’ votes, answers or contract information. Do not probe, overload, reverse engineer or interfere with the Services.' },
      { n: '3.3', title: 'Bot use', body: 'Use Bot commands for their intended purpose. Do not spam commands, attempt to make the Bot post harmful content, or misuse its roles and permissions.' },
      { n: '3.4', title: 'Discord rules', body: 'Discord’s own Terms of Service and Community Guidelines apply on the Server and to the Bot in addition to these Terms.' },
      { n: '3.5', title: 'Enforcement', body: 'The Commissioners may remove content, withdraw roles, suspend or end access to any of the Services at their discretion, with or without notice, where these Terms or the league charter are broken.' },
    ] },
    { numeral: 'IV', title: 'League Decisions and Data', clauses: [
      { n: '4.1', title: 'Charter governs', body: 'League rules, voting thresholds and disputes are governed by the league charter, as published on the Constitution page. If these Terms and the charter conflict on a league matter, the charter controls.' },
      { n: '4.2', title: 'Polls and questionnaires', body: 'Polls and questionnaires collect input. They are binding only where the charter says a vote is binding.' },
      { n: '4.3', title: 'Third-party data', body: 'Rosters, scores and player information come from Sleeper and may be late, incomplete or wrong. Scoring disputes are settled under the charter, not by the Services.' },
    ] },
    { numeral: 'V', title: 'Content and Ownership', clauses: [
      { n: '5.1', title: 'League content', body: 'The Website design, league history and written updates belong to CCFL and its Commissioners. You may share links to them within the league.' },
      { n: '5.2', title: 'Your content', body: 'You keep ownership of what you post. By posting on the Services you allow CCFL to display it for league purposes.' },
      { n: '5.3', title: 'Third-party marks', body: 'NFL, Sleeper, Discord and Google names and marks belong to their owners. CCFL is not affiliated with or endorsed by any of them.' },
    ] },
    { numeral: 'VI', title: 'Availability and Liability', clauses: [
      { n: '6.1', title: 'As is', body: 'The Services are provided "as is" and "as available", without warranties of any kind. We do not promise that they will be uninterrupted, error-free or secure.' },
      { n: '6.2', title: 'Limitation', body: 'To the fullest extent the law allows, CCFL and its Commissioners are not liable for any indirect, incidental or consequential loss arising from use of the Services, including missed deadlines, lost votes or incorrect scores.' },
      { n: '6.3', title: 'Changes to the Services', body: 'We may change, pause or discontinue any part of the Services at any time.' },
    ] },
    { numeral: 'VII', title: 'General', clauses: [
      { n: '7.1', title: 'Changes to these Terms', body: 'We may update these Terms. The effective date at the top shows the current version. Continued use after an update means you accept it.' },
      { n: '7.2', title: 'Privacy', body: 'Our Privacy Policy explains how personal data is handled and forms part of these Terms.' },
      { n: '7.3', title: 'Severability', body: 'If any part of these Terms is found unenforceable, the rest stays in effect.' },
      { n: '7.4', title: 'Contact', body: 'Questions about these Terms go to the Commissioners through the league Server.' },
    ] },
  ],
};

export const PRIVACY: LegalDocument = {
  slug: 'privacy',
  title: 'Privacy Policy',
  short: 'What data the website, Discord bot and Discord server collect, and what we do with it.',
  version: LEGAL_VERSION,
  effective: LEGAL_EFFECTIVE,
  intro: `This Privacy Policy explains what personal data is collected through ${SERVICES}, how it is used, who can see it, and the choices you have. The Services are operated by the Commissioners of CCFL, ${LEGAL_OPERATORS}, for the members of one private fantasy football league.`,
  articles: [
    { numeral: 'I', title: 'Data We Collect', clauses: [
      { n: '1.1', title: 'Account data', body: 'When you sign up or sign in we receive your email address and display name through Firebase Authentication. A Commissioner links your account to your team and role.' },
      { n: '1.2', title: 'League activity', body: 'Which updates you have opened, whether you voted in a poll, your questionnaire answers, and, where the feature is enabled, contract and salary cap activity for your team.' },
      { n: '1.3', title: 'Bot and Discord data', body: 'If you link Discord, the Bot stores your Discord user ID, Discord username, the date you linked, and the roles it manages for you. If you use a Bot command, the Bot receives that command and its options.' },
      { n: '1.4', title: 'What the Bot does not do', body: 'The Bot does not read, log or store your ordinary chat messages, direct messages to other people, voice activity or presence. It acts only on commands and button clicks addressed to it.' },
      { n: '1.5', title: 'Technical data', body: 'Hosting and Google services keep standard logs, such as IP address, browser type and request times, for security and operation.' },
    ] },
    { numeral: 'II', title: 'How We Use Data', clauses: [
      { n: '2.1', title: 'Running the league', body: 'We use your data to sign you in, show your team, count votes and responses, send reminders for open polls and questionnaires, and give you the right roles on the Server.' },
      { n: '2.2', title: 'What we do not do', body: 'We do not sell personal data, run advertising, build marketing profiles or share data with data brokers.' },
      { n: '2.3', title: 'Legal basis', body: 'We process data because it is needed to run the league you chose to join, and, for optional features such as Discord linking, because you chose to use them.' },
    ] },
    { numeral: 'III', title: 'Polls, Votes and Anonymity', clauses: [
      { n: '3.1', title: 'Anonymous polls', body: 'For an anonymous poll, the Services record that you voted, so turnout can be counted, but store the vote under a code that cannot be traced back to you by the Website, the Bot or the Commissioners.' },
      { n: '3.2', title: 'Named polls', body: 'For a poll that is not anonymous, Commissioners can see who voted for what. The poll says so when it is created.' },
      { n: '3.3', title: 'Results', body: 'Results appear after a poll closes, or live where the poll was set up that way. The Bot posts counts only, never names.' },
    ] },
    { numeral: 'IV', title: 'Who Can See Data', clauses: [
      { n: '4.1', title: 'League members', body: 'Members and viewers see the public parts of the Website and the channels they have roles for.' },
      { n: '4.2', title: 'Commissioners', body: 'Commissioners can see account details, read and vote participation and questionnaire responses, and manage roles.' },
      { n: '4.3', title: 'Email addresses', body: 'Email addresses are never posted to Discord or shown to other owners.' },
      { n: '4.4', title: 'Legal requests', body: 'We may disclose data where the law requires it.' },
    ] },
    { numeral: 'V', title: 'Service Providers', clauses: [
      { n: '5.1', title: 'Google Firebase', body: 'Sign-in, database, hosting and server functions are provided by Google Firebase. Data is stored on Google’s infrastructure.' },
      { n: '5.2', title: 'Discord', body: 'The Server and the Bot run on Discord, which handles your Discord account and messages under its own Privacy Policy.' },
      { n: '5.3', title: 'Bot hosting', body: 'The Bot runs on a cloud host (Fly.io) that processes its traffic, and reads league data from Firebase.' },
      { n: '5.4', title: 'Sleeper', body: 'League scores and rosters are fetched from Sleeper’s public data. We send Sleeper no personal data.' },
      { n: '5.5', title: 'Google Analytics', body: 'The public pages of the Website use Google Analytics to count visits and see which pages are used. It sets cookies and receives your page views, browser and approximate location, but not your name or email. The commissioner pages are not tracked. You can block it with a browser extension or by turning off cookies.' },
    ] },
    { numeral: 'VI', title: 'Retention and Security', clauses: [
      { n: '6.1', title: 'Retention', body: 'We keep account and league data while you are a member and as long as the league needs its history. Link codes expire after 10 minutes. Past results, drafts and records stay in the league archive.' },
      { n: '6.2', title: 'Security', body: 'Access is limited by sign-in and server-side rules, secrets are kept out of the public code, and sensitive records such as votes cannot be read from the browser. No system is perfectly secure.' },
    ] },
    { numeral: 'VII', title: 'Your Choices', clauses: [
      { n: '7.1', title: 'Unlink Discord', body: 'You can unlink your Discord account at any time with the Bot’s unlink command. The Bot then removes your linked roles.' },
      { n: '7.2', title: 'Access and deletion', body: 'You may ask a Commissioner for a copy of your data or to have your account and personal data deleted. We will act on valid requests, though league records such as past results and drafts stay in the archive.' },
      { n: '7.3', title: 'Leaving', body: 'If you leave the league, tell a Commissioner. Your access will be closed.' },
    ] },
    { numeral: 'VIII', title: 'General', clauses: [
      { n: '8.1', title: 'Children', body: 'The Services are for adults, 18 and over. We do not knowingly collect data from children.' },
      { n: '8.2', title: 'Changes', body: 'We may update this policy and will change the effective date when we do. If a change is significant we will post an update.' },
      { n: '8.3', title: 'Contact', body: 'Questions, access requests and deletion requests go to the Commissioners through the league Server.' },
    ] },
  ],
};

export const LEGAL_DOCS = [TERMS, PRIVACY] as const;
