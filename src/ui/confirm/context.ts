import { createContext } from 'react';

export type ConfirmOptions = {
  message: string;
  title?: string;
  confirmLabel?: string;
  /** Style the confirm button as destructive (delete, remove). */
  danger?: boolean;
};
export type Confirm = (options: ConfirmOptions | string) => Promise<boolean>;

export const ConfirmContext = createContext<Confirm | null>(null);
