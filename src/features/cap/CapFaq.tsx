import Box from '@mui/material/Box';
import { color, font } from '../../theme/tokens';
import { Card } from '../../ui';

const FAQ: Array<{ q: string; a: string[] }> = [
  {
    q: 'How does the salary cap work?',
    a: [
      'Every team has a $200M cap. Each player on your roster has a contract, and your cap used is the total of their cap hits plus any dead money.',
      'You can sit over the cap in the offseason while you negotiate, cut and restructure, but you have to be under it at two checkpoints: the start of the new league year and before Week 1. A team still over after the grace window has its whole roster locked until it is compliant.',
    ],
  },
  {
    q: 'What is a cap hit?',
    a: [
      'Usually a player’s yearly salary. It changes with his roster spot: a player in one of your three Sleeper IR slots counts at 75%, and a rookie on your taxi squad counts a flat $500K.',
      'Relief follows the Sleeper slot, not the NFL injury label, so an injured player left on your bench still counts in full.',
    ],
  },
  {
    q: 'How were my players’ salaries set?',
    a: [
      'Rosters carried over, and every player was priced once from his last three seasons of results: 50% for the most recent, 30% for the one before and 20% for the one before that. A single big year is pulled back toward his other seasons.',
      'Players are ranked within their position, and the rank maps onto that position’s salary scale. Veterans got 1-year deals that start in 2027, so none of them count against the 2026 cap. Everyone on one is up for a new contract during 2027.',
    ],
  },
  {
    q: 'How do rookie contracts work?',
    a: [
      'Rookies are paid by draft slot, set by round and pick like the NFL’s wage scale. The first pick of a round earns the most and the last pick the least. Every pick from round 4 on is paid the same as round 4.',
      'Rookie deals run 4 years. First-round picks also get a fifth-year option, decided in the final year, and priced at the average of the 3rd to 12th highest salaries at their position.',
      'A rookie on your taxi squad counts $500K. Move him to the active roster and he counts his full slot salary. He can’t go back to taxi.',
    ],
  },
  {
    q: 'How do I negotiate a contract?',
    a: [
      'When a contract is in its final year it shows under Expiring contracts. Open it and send an offer: years, total salary and guaranteed money. Offers are numbers only, so there is no text to argue with.',
      'The player answers in his own voice: he accepts, counters, or rejects. His patience wears down with every round, so make them count.',
    ],
  },
  {
    q: 'What does the player want?',
    a: [
      'There is no single magic number. Each player will sign anywhere inside a range, and you can build the deal different ways to get there.',
      'More guaranteed money lets him take less per year. A contract length close to the one he wants does the same. Older players and injured players usually value guaranteed money and length; younger players usually care more about the yearly figure.',
      'His counters hint at what he cares about most, such as “get me to $X guaranteed” or “I’d rather do 4 years.”',
    ],
  },
  {
    q: 'What is willingness, and what moves it?',
    a: [
      'Willingness is how much he wants to stay with you, from 0 to 100. The higher it is, the less he needs to accept. Tap his name on your roster to see what he likes and doesn’t about your team.',
      'It comes from five things: his production and market value (40%), your franchise (this season’s record, all-time record and championships, 20%), how often you start him and how sharp your lineups are (15%), his age and health (15%), and your cap room and loyalty (10%).',
    ],
  },
  {
    q: 'Does it matter if I start or bench him?',
    a: [
      'Yes. Every week he plays and you start him helps, and every week he plays and you leave him on your bench counts against you. A star stashed on a bench becomes less willing to re-sign. Weeks he scores nothing, such as a bye or an injury, are never held against you.',
    ],
  },
  {
    q: 'What is patience, and what is an insulting offer?',
    a: [
      'Patience is a number from 0 to 100. The more willing a player is to stay with you, the more patience he starts with. Every round of back and forth wears it down a little. A lowball offer is insulting: he rejects it and loses a lot of patience, even more if he was already lukewarm about you. An offer that is close to what he wants costs less and makes him more willing. You are never told his number, so read his replies.',
      'If his patience hits 0, or the back and forth drags on too long, talks end and he heads to the draft pool.',
    ],
  },
  {
    q: 'What happens if a contract falls through?',
    a: [
      'A player who is still unsigned when the exclusive window closes drops into the draft pool, and your team gets no right to match. Free agency opens after the draft, and winning a FAAB bid only earns the right to negotiate with him. If the deal fails, the FAAB is gone and he goes back to the pool.',
    ],
  },
  {
    q: 'What if I cut a player?',
    a: [
      'Any guaranteed money still owed stays on your cap, all at once in the current year. The unguaranteed part disappears. That is the trade-off for guaranteed money: it makes a player more willing to sign, but it costs more to cut.',
    ],
  },
  {
    q: 'Can anyone cheat the cap, including the commissioner?',
    a: [
      'The Cap Audit, linked in the footer, is a public record of every change to contracts, cap settings and player pricing. Each entry shows what changed, when, and which account did it. It is written automatically by the server, and nobody can add, edit or delete an entry from the website.',
      'Entries are numbered with no gaps, and each one carries a fingerprint of the one before it, so changing or removing an old entry breaks every entry after it. The Verify button on the audit page re-checks the whole chain in your own browser.',
      'Each morning the latest fingerprint is posted to the league Discord, so a rewritten history would no longer match what was posted. Edits made straight in the database console show up in the log too, as server changes.',
    ],
  },
  {
    q: 'What can I do that is not live yet?',
    a: [
      'Right now you can view your roster and contracts, and look at each player. Negotiation is being tested, so the Negotiate button may be closed. Restructures, trades through the cap check and the draft signing window will follow.',
    ],
  },
];

/** A plain explainer for managers. Closed by default; each question opens on its own. */
export default function CapFaq() {
  return (
    <Card sx={{ mt: 3 }}>
      <Box sx={{ fontFamily: font.display, fontSize: 24, mb: 0.5 }}>HOW CONTRACTS WORK</Box>
      <Box sx={{ color: color.muted, fontSize: 13, mb: 1.5 }}>Tap a question.</Box>
      <Box sx={{ display: 'grid', gap: '6px' }}>
        {FAQ.map(item => (
          <Box key={item.q} component="details" sx={{ background: color.row, borderRadius: '14px', px: 1.75, py: 1.25, '&[open] summary': { mb: 1 }, '& summary': { cursor: 'pointer', fontWeight: 800, listStyle: 'none', display: 'flex', justifyContent: 'space-between', gap: 1.5 }, '& summary::-webkit-details-marker': { display: 'none' }, '& summary::after': { content: '"+"', color: color.muted, fontWeight: 900 }, '&[open] summary::after': { content: '"−"' } }}>
            <summary>{item.q}</summary>
            {item.a.map((para, i) => <Box key={i} sx={{ color: color.cream, fontSize: 14, lineHeight: 1.6, mt: i ? 0.75 : 0 }}>{para}</Box>)}
          </Box>
        ))}
      </Box>
    </Card>
  );
}
