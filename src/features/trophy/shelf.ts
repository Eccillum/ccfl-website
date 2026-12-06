import type { Team } from '../../lib/league';

export const TINTS = ['#FF9F5A', '#E0383E', '#3E6FD1', '#3DDC97', '#FFC93C', '#B79CFF'];
export const initials = (t: Team) => t.short.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
