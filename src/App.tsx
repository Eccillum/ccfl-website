import { lazy } from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import SiteLayout from './components/SiteLayout';

// Pages are code-split; each one is a default export in src/pages.
const Home = lazy(() => import('./pages/Home'));
const ProfileDetail = lazy(() => import('./pages/ProfileDetail'));
const Standings = lazy(() => import('./pages/Standings'));
const Champions = lazy(() => import('./pages/Champions'));
const Updates = lazy(() => import('./pages/Updates'));
const UpdateArticle = lazy(() => import('./pages/UpdateArticle'));
const Draft = lazy(() => import('./pages/Draft'));
const Records = lazy(() => import('./pages/Records'));
const Rivalry = lazy(() => import('./pages/Rivalry'));
const Medals = lazy(() => import('./pages/Medals'));
const Constitution = lazy(() => import('./pages/Constitution'));
const TrophyRoom = lazy(() => import('./pages/TrophyRoom'));
const History = lazy(() => import('./pages/History'));
const Illustrations = lazy(() => import('./pages/Illustrations'));
const Login = lazy(() => import('./pages/Login'));
const SignUp = lazy(() => import('./pages/SignUp'));
const NotFound = lazy(() => import('./pages/NotFound'));

const CapCommissioner = lazy(() => import('./pages/cap/CapCommissioner'));
const Trades = lazy(() => import('./pages/cap/Trades'));
const Negotiation = lazy(() => import('./pages/cap/Negotiation'));
const ContractView = lazy(() => import('./pages/cap/ContractView'));
const OpeningContracts = lazy(() => import('./pages/cap/OpeningContracts'));
const RookieView = lazy(() => import('./pages/cap/RookieView'));
const TeamOverview = lazy(() => import('./pages/cap/TeamOverview'));

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminUpdates = lazy(() => import('./pages/admin/AdminUpdates'));
const AdminUpdateEditor = lazy(() => import('./pages/admin/AdminUpdateEditor'));
const AdminLabs = lazy(() => import('./pages/admin/AdminLabs'));
const AdminLeague = lazy(() => import('./pages/admin/AdminLeague'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));

function RedirectProfile() {
  const { id } = useParams();
  return <Navigate to={`/profiles/${id}`} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="profiles" element={<ProfileDetail />} />
        <Route path="profiles/:teamId" element={<ProfileDetail />} />
        <Route path="standings" element={<Standings />} />
        <Route path="champions" element={<Champions />} />
        <Route path="updates" element={<Updates />} />
        <Route path="updates/:id" element={<UpdateArticle />} />
        <Route path="draft" element={<Draft />} />
        <Route path="records" element={<Records />} />
        <Route path="rivalry" element={<Rivalry />} />
        <Route path="medals" element={<Medals />} />
        <Route path="constitution" element={<Constitution />} />
        <Route path="trophy-room" element={<TrophyRoom />} />
        <Route path="history" element={<History />} />
        <Route path="illustrations" element={<Illustrations />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<SignUp />} />

        {/* Cap and contracts: unfinished, so hidden unless a commissioner switches the `cap` flag on (Admin > Labs). */}
        <Route path="cap" element={<ProtectedRoute requireMember requireFlag="cap" />}>
          <Route path="team/:teamId" element={<TeamOverview />} />
          <Route path="contract/:playerId" element={<ContractView />} />
          <Route path="negotiation" element={<Negotiation />} />
          <Route path="rookies" element={<RookieView />} />
          <Route element={<ProtectedRoute requireCommissioner />}>
            <Route index element={<CapCommissioner />} />
            <Route path="trades" element={<Trades />} />
            <Route path="opening-contracts" element={<OpeningContracts />} />
          </Route>
        </Route>

        {/* Legacy URLs from the previous site */}
        <Route path="teams" element={<Navigate to="/profiles" replace />} />
        <Route path="teams/:id" element={<RedirectProfile />} />
        <Route path="news" element={<Navigate to="/updates" replace />} />
        <Route path="drafts" element={<Navigate to="/draft" replace />} />
        <Route path="rules" element={<Navigate to="/constitution" replace />} />
        <Route path="legacy" element={<Navigate to="/records" replace />} />
        <Route path="franchises" element={<Navigate to="/profiles" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="admin" element={<ProtectedRoute requireCommissioner />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="updates" element={<AdminUpdates />} />
          <Route path="updates/:id" element={<AdminUpdateEditor />} />
          <Route path="labs" element={<AdminLabs />} />
          <Route path="rivalries" element={<Navigate to="/admin" replace />} />
          <Route path="champions" element={<Navigate to="/admin" replace />} />
          <Route path="league" element={<AdminLeague />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="requests" element={<Navigate to="/admin/users" replace />} />
          <Route path="news" element={<Navigate to="/admin/updates" replace />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}
