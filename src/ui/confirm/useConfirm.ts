import { useContext } from 'react';
import { ConfirmContext, type Confirm } from './context';

/**
 * An in-app replacement for window.confirm. Browsers can switch their own dialogs off
 * ("Prevent this page from creating additional dialogs"); this one can't be.
 * Usage: `if (await confirm('Delete this?')) …` or `confirm({ message, danger: true }).then(ok => ok && …)`.
 */
export function useConfirm(): Confirm {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error('useConfirm needs a <ConfirmProvider> above it.');
  return confirm;
}
