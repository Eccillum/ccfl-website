import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Loading } from '../ui';

type Props = {
  /** Only commissioners may enter. */
  requireCommissioner?: boolean;
  /** Any approved member (or commissioner) may enter. Default: any signed-in user. */
  requireMember?: boolean;
};

export default function ProtectedRoute({ requireCommissioner, requireMember }: Props) {
  const { user, isCommissioner, isMember, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <Loading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (requireCommissioner && !isCommissioner) return <Navigate to="/" replace />;
  if (requireMember && !isMember) return <Navigate to="/signup" replace />;

  return <Outlet />;
}
