import Box from '@mui/material/Box';
import { useAuth } from '../../auth/AuthContext';
import { ROLLOVER_TASKS, useRollover } from '../../features/admin/rollover';
import { useCurrentLeague } from '../../hooks/useSleeper';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, DataRow, Pill, Tag, useConfirm } from '../../ui';

/** The yearly checklist for moving the league and the site to a new season. */
export default function AdminRollover() {
  const { hasFlag } = useAuth();
  const confirm = useConfirm();
  const { season } = useCurrentLeague();
  const { state, save, saving, error } = useRollover(Number(season) + 1);
  const tasks = ROLLOVER_TASKS.filter(t => !t.flag || hasFlag(t.flag));
  const doneCount = tasks.filter(t => state.done[t.id]).length;
  const groups = [...new Set(tasks.map(t => t.group))];
  const toggle = (id: string) => save({ ...state, done: { ...state.done, [id]: !state.done[id] } });
  const startNext = async () => {
    if (await confirm({ message: `Start the ${state.season + 1} checklist? This clears every check mark and moves the list to the next season.`, confirmLabel: 'Start new season' })) save({ season: state.season + 1, done: {} });
  };
  return (
    <>
      <AdminPageHeader title={`${state.season} ROLLOVER`} sub="Everything to do to move the league and the site to the new season. Check items off as you go." actions={<Pill size="sm" onClick={() => void startNext()}>Start next season</Pill>} />
      <Card sx={{ mb: 2.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 1 }}>
          <Box sx={{ fontFamily: font.display, fontSize: 28 }}>{doneCount} OF {tasks.length} DONE</Box>
          {saving && <Box sx={{ fontSize: 12, color: color.muted, fontWeight: 700 }}>Saving…</Box>}
        </Box>
        <Box sx={{ height: 12, borderRadius: 999, background: color.row, overflow: 'hidden' }}>
          <Box sx={{ height: '100%', width: `${tasks.length ? (doneCount / tasks.length) * 100 : 0}%`, background: color.green, transition: 'width .2s' }} />
        </Box>
        {error && <Box sx={{ color: color.redText, fontSize: 12, fontWeight: 700, mt: 1 }}>Could not save: {error.message}</Box>}
      </Card>
      {groups.map(g => (
        <Card key={g} sx={{ mb: 2.5 }}>
          <Box component="h2" sx={{ m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 24 }}>{g.toUpperCase()}</Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {tasks.filter(t => t.group === g).map(t => {
              const on = !!state.done[t.id];
              return (
                <DataRow key={t.id} cols="28px minmax(0,1fr) auto" sx={{ alignItems: 'center' }}>
                  <Box component="button" type="button" aria-label={on ? 'Mark not done' : 'Mark done'} onClick={() => toggle(t.id)} sx={{ width: 24, height: 24, borderRadius: '50%', cursor: 'pointer', p: 0, border: `2.5px solid ${on ? color.green : color.muted}`, background: on ? color.green : 'transparent', color: color.ground, fontSize: 14, lineHeight: 1, fontFamily: font.display }}>{on ? '✓' : ''}</Box>
                  <Box sx={{ minWidth: 0, opacity: on ? 0.6 : 1 }}>
                    <Box sx={{ fontWeight: 800, textDecoration: on ? 'line-through' : 'none' }}>{t.title}{t.flag && <> <Tag tone="gold">Labs</Tag></>}</Box>
                    {t.note && <Box sx={{ fontSize: 12, color: color.muted, lineHeight: 1.5 }}>{t.note}</Box>}
                  </Box>
                  {t.to ? <Pill size="sm" to={t.to}>{t.toLabel ?? 'Open'}</Pill> : <span />}
                </DataRow>
              );
            })}
          </Box>
        </Card>
      ))}
    </>
  );
}
