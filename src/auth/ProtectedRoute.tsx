import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';

type Props = { requireCommissioner?: boolean };

const ProtectedRoute: React.FC<Props> = ({ requireCommissioner }) => {
  const { user, isCommissioner } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (requireCommissioner && !isCommissioner) return <Navigate to="/" replace />;

  return <Outlet />;
};

export default ProtectedRoute;
