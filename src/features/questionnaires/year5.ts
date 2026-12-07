import { newQuestion, type Question, type QuestionnaireDraft } from './store';

const t = (prompt: string, o: Partial<Question> = {}): Question => ({ ...newQuestion('text'), required: false, prompt, ...o });
const one = (prompt: string, options: string[], o: Partial<Question> = {}): Question => ({ ...newQuestion('choice'), required: false, prompt, options, ...o });
const many = (prompt: string, options: string[], o: Partial<Question> = {}): Question => ({ ...newQuestion('multi'), required: false, prompt, options, ...o });
const scale = (prompt: string, o: Partial<Question> = {}): Question => ({ ...newQuestion('rating'), required: false, prompt, ...o });

/** The Year 5 league questionnaire from the Google Form, ready to review and save as a draft. Who answered comes from their login, so there is no name question. */
export const YEAR5: QuestionnaireDraft = {
  title: 'CCFL Year 5 League Questionnaire',
  description:
    'Year 4 is almost done and year 5 will be upon us in no time, and a league this long-running should feel like more than a group chat. Some of you have played since Day 1 and some of you have never really met the other managers, so this questionnaire is how we fix that.\n\nIt takes about 10 minutes. Every question is optional, and anything you mark "private" stays off the website. Your answers will feed the new CCFL site: manager profiles, Rivalry Week, awards, the Trophy Room and more.\n\nShort and honest beats long and polished. As always feel free to reach out to me via text 971-718-4285 if you have any questions.',
  questions: [
    t('First name. What name should we use for you on the site, and do you go by a nickname?', { section: 'Part 1: The basics' }),
    t('Team name. What is your team name, and what is the story behind it?'),
    t('How you got here. What year did you join CCFL, and who got you in?'),
    t('Who you know. Which managers do you already know outside of fantasy, and how?'),
    t('Who you do not know. Which manager do you know the least about? (They get a spotlight.)'),

    t('Home base. Where are you based (city and state is plenty), and what do you do for work or school?', { section: 'Part 2: Get to know you' }),
    t('Off the clock. What do you do when you are not thinking about fantasy football?'),
    t('Real-life teams. Which NFL and college teams do you root for, and how long have they been making you suffer?'),
    t('Other sports and games. What else do you follow or play (other sports, video games, tabletop, anything)?'),
    t('Fun fact. Tell us one thing about you that nobody in this league would guess.'),
    t('Game-day ritual. What is your go-to food, drink or routine on a Sunday?'),
    t('Your photo. Type "sent" here once you have done it.', { note: 'Please send a clear photo of yourself (face visible, good lighting, solo shot works best) to Matthew by text or email (newtonmatthew@icloud.com). We will use it to create a cartoon avatar of you for the website.' }),

    one('Draft style. Pick the one closest to you.', ['Best player available', 'Positional need', 'RB-heavy', 'Zero-RB', 'QB early', 'Rookies and youth first', 'Win-now vets'], { section: 'Part 3: Your fantasy identity', other: true }),
    one('Dynasty approach. Which are you?', ['Always contending', 'Perpetual rebuilder', 'Buy-low sell-high trader', 'Draft pick hoarder'], { other: true }),
    scale('Trade-happy scale', { lowLabel: 'Never trades', highLabel: 'Trades daily' }),
    t('Who do you most enjoy trading with?'),
    t('Your guy. Which player on your roster are you most attached to, and why?'),
    t('Best move. What is the best move you have ever made in this league?'),
    t('Biggest regret. What is the worst move you have made, and would you do it again?'),
    t('Hot take. Give us one fantasy opinion you would defend to the death.'),
    t('Superstitions. Any lineup rituals, lucky charms or jinxes you take seriously?'),

    t('Moment of the league. What is your most memorable CCFL moment (a win, a loss, a trade, a draft pick)?', { section: 'Part 4: League history and rivalries' }),
    t('Real rival. Who do you think is your biggest rival in the league, and what is the history between you two?'),
    t('Playoff nightmare. Who do you least want to see in your bracket?'),
    t('Respect. Which manager do you respect most as a GM, and who is the most underrated?'),
    t('Wildcard. Who is most likely to make a trade that shocks the whole league?'),
    t('Best and funniest. What was the best season in league history, and what was the funniest moment?'),
    t('Superlative votes. Name one manager for each: best trash talker, smartest trader, biggest gambler, most likely to rebuild, most likely to miss the draft.'),

    scale('How connected do you feel to the other managers?', { section: "Part 5: Investment and the league's future", scale: 10, lowLabel: 'Not at all', highLabel: 'Very connected' }),
    scale('How invested are you in the league overall?', { scale: 10, lowLabel: 'Barely', highLabel: 'All in' }),
    many('What keeps you in? Pick your top three.', ['Winning', 'The draft', 'Trades', 'Trash talk', 'Rivalries', 'Friendships', 'Strategy', 'History and stats', 'Awards and trophies', 'Prizes'], { maxPick: 3 }),
    t('What pulls you back. What would make you check in on the league more often during the week and the offseason?'),
    t('Rule changes. What is one rule, format or schedule thing you would change, and why?'),
    many('Events. Which would you actually show up for?', ['Video-call draft party', 'In-person meetup', 'Mock draft', 'Trade deadline show', "Pick'em or bracket contest", 'Weekly recap'], { other: true }),
    one('Beyond football. Would you join a side contest or a multi-sport dynasty league (basketball, baseball, hockey and so on)?', ['Yes', 'Maybe, tell me more', 'No'], { other: true }),
    t('Growth. Who would you recruit if we had an open spot or an expansion team?'),
    t('Long haul. What would make you commit to this league for the next ten years?'),
    many('Where should league announcements and chat live? Pick all you would be happy to use.', ['Sleeper chat only', 'Group text', 'WhatsApp', 'Discord', 'Email'], { other: true }),
    t('Which of those do you already check every day, and where do important league messages tend to get buried for you?'),

    many('Top features. Which three would you use most?', ['Standings', 'Headlines', 'Manager profiles', 'Draft board', 'Records', 'Champions', 'Trophy Room', 'Rivalry Week', 'Power rankings', 'Polls and the Ballot Box'], { section: 'Part 6: The CCFL website', maxPick: 3 }),
    one('Manager profile. Would you want a short bio on your profile page?', ['Yes, I will write it', 'Yes, write it from my answers here', 'No thanks']),
    t('Awards. What awards should the league hand out? Serious ones (champion, best draft) and silly ones (worst trade, unluckiest team) both count.'),
    t('Team avatar. Describe the mascot or logo you would want for your team name: style, colors, attitude, anything it must or must not include.'),
    t('What punishment ritual should we start doing?'),
    t('How you visit. Do you mostly use your phone or a computer, the Sleeper app or the web, and how often do you check league news?'),
    t('Privacy. Is there anything you do not want shown on the site (photo, location, real name, stats)?'),

    t('Best season story. Which season are you proudest of, and what made it special? (Records and titles come from Sleeper, so just tell us the story.)', { section: 'Part 7: Your shelf', note: 'Every manager gets a shelf in the Trophy Room. It holds the trophies and medals you have earned, so these answers are for your profile and the write-ups.' }),
    t('Motto. Give us a team motto or slogan in one line, plus a walk-out or team song (title and artist).'),
    t('Chasing. Which trophy or medal are you still after, and what would it mean to you?'),
    t('Favorite player ever. Who is your favorite player of all time, from any sport, and why?'),

    t('Describe yourself as a manager in three words.', { section: 'Part 8: Lightning round', note: 'One line each. Do not overthink it.' }),
    t('Best sports moment you have ever watched live or on TV?'),
    t('Whose entire roster would you swap with right now?'),
    t('What is the player or trade you still bring up years later?'),
    t('How would you celebrate a CCFL championship?'),
    t('What is one question you wish we had asked?'),
  ],
};
