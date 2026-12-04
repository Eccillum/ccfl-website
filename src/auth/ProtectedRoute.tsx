import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import type { FlagKey } from '../features/flags';
import { Loading } from '../ui';

type Props = {
  /** Only commissioners may enter. */
  requireCommissioner?: boolean;
  /** Any approved member (or commissioner) may enter. Default: any signed-in user. */
  requireMember?: boolean;
  /** Hidden unless a commissioner has switched this flag on for their own account. */
  requireFlag?: FlagKey;
};

export default function ProtectedRoute({ requireCommissioner, requireMember, requireFlag }: Props) {
  const { user, isCommissioner, isMember, hasFlag, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <Loading />;
  if (requireFlag && !hasFlag(requireFlag)) return <Navigate to="/" replace />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (requireCommissioner && !isCommissioner) return <Navigate to="/" replace />;
  if (requireMember && !isMember) return <Navigate to="/signup" replace />;

  return <Outlet />;
}
