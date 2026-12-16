import { lazy } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import SiteLayout from './components/SiteLayout';
import { ConfirmProvider } from './ui';

// Pages are code-split; each one is a default export in src/pages.
import { usePresenceBeat } from './features/presence/usePresenceBeat';
import { usePageTitle } from './features/pageTitle';
import { useTrafficCount } from './features/traffic/useTrafficCount';
const Home = lazy(() => import('./pages/Home'));
const ProfileDetail = lazy(() => import('./pages/ProfileDetail'));
const Standings = lazy(() => import('./pages/Standings'));
const Champions = lazy(() => import('./pages/Champions'));
const Updates = lazy(() => import('./pages/Updates'));
const UpdateArticle = lazy(() => import('./pages/UpdateArticle'));
const Draft = lazy(() => import('./pages/Draft'));
const Records = lazy(() => import('./pages/Records'));
const Rivalry = lazy(() => import('./pages/Rivalry'));
const Questionnaires = lazy(() => import('./pages/Questionnaires'));
const Petitions = lazy(() => import('./pages/Petitions'));
const Medals = lazy(() => import('./pages/Medals'));
const Constitution = lazy(() => import('./pages/Constitution'));
const TrophyRoom = lazy(() => import('./pages/TrophyRoom'));
const History = lazy(() => import('./pages/History'));
const Legal = lazy(() => import('./pages/Legal'));
const Terms = lazy(() => import('./pages/Legal').then(m => ({ default: m.Terms })));
const Privacy = lazy(() => import('./pages/Legal').then(m => ({ default: m.Privacy })));
const Login = lazy(() => import('./pages/Login'));
const SignUp = lazy(() => import('./pages/SignUp'));
const NotFound = lazy(() => import('./pages/NotFound'));

const LeagueCap = lazy(() => import('./pages/LeagueCap'));
const Restructure = lazy(() => import('./pages/Restructure'));
const TradeBuilder = lazy(() => import('./pages/TradeBuilder'));
const Trades = lazy(() => import('./pages/cap/Trades'));
const Negotiation = lazy(() => import('./pages/cap/Negotiation'));
const ContractView = lazy(() => import('./pages/cap/ContractView'));
const RookieView = lazy(() => import('./pages/cap/RookieView'));
const TeamOverview = lazy(() => import('./pages/cap/TeamOverview'));

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminUpdates = lazy(() => import('./pages/admin/AdminUpdates'));
const AdminReads = lazy(() => import('./pages/admin/AdminReads'));
const AdminUpdateEditor = lazy(() => import('./pages/admin/AdminUpdateEditor'));
const CapAudit = lazy(() => import('./pages/CapAudit'));
const Contracts = lazy(() => import('./pages/Contracts'));
const ContractNegotiation = lazy(() => import('./pages/ContractNegotiation'));
const AdminCap = lazy(() => import('./pages/admin/AdminCap'));
const AdminCapTeam = lazy(() => import('./pages/admin/AdminCapTeam'));
const AdminCapOpening = lazy(() => import('./pages/admin/AdminCapOpening'));
const AdminCapRookies = lazy(() => import('./pages/admin/AdminCapRookies'));
const AdminCapSettings = lazy(() => import('./pages/admin/AdminCapSettings'));
const AdminBanners = lazy(() => import('./pages/admin/AdminBanners'));
const AdminLabs = lazy(() => import('./pages/admin/AdminLabs'));
const AdminRollover = lazy(() => import('./pages/admin/AdminRollover'));
const AdminRoadmap = lazy(() => import('./pages/admin/AdminRoadmap'));
const AdminCalendar = lazy(() => import('./pages/admin/AdminCalendar'));
const AdminCommish = lazy(() => import('./pages/admin/AdminCommish'));
const AdminTesters = lazy(() => import('./pages/admin/AdminTesters'));
const AdminCharter = lazy(() => import('./pages/admin/AdminCharter'));
const AdminLeague = lazy(() => import('./pages/admin/AdminLeague'));
const AdminEngagement = lazy(() => import('./pages/admin/AdminEngagement'));
const AdminPolls = lazy(() => import('./pages/admin/AdminPolls'));
const AdminQuestionnaires = lazy(() => import('./pages/admin/AdminQuestionnaires'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));

/** Old address to its new home, keeping the id and any ?query (shared links, Discord posts and bookmarks keep working). */
function MovedTo({ base }: { base: string }) {
  const p = useParams();
  const { search } = useLocation();
  const rest = p.teamId ?? p.id;
  return <Navigate to={`${base}${rest ? `/${rest}` : ''}${search}`} replace />;
}

/** An old address with anything after it (`/contracts/league`) to the same place under its new name. */
function MovedPrefix({ base }: { base: string }) {
  const rest = useParams()['*'];
  const { search } = useLocation();
  return <Navigate to={`${base}${rest ? `/${rest}` : ''}${search}`} replace />;
}

function RedirectProfile() {
  const { id } = useParams();
  return <Navigate to={`/managers/${id}`} replace />;
}

export default function App() {
  usePresenceBeat(); // covers the admin area too, which sits outside SiteLayout
  usePageTitle(); // before the traffic count, so a view is recorded under the right title
  useTrafficCount();
  return (
    <ConfirmProvider>
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="managers" element={<ProfileDetail />} />
        <Route path="managers/:teamId" element={<ProfileDetail />} />
        <Route path="profiles" element={<MovedTo base="/managers" />} />
        <Route path="profiles/:teamId" element={<MovedTo base="/managers" />} />
        <Route path="updates" element={<MovedTo base="/headlines" />} />
        <Route path="updates/:id" element={<MovedTo base="/headlines" />} />
        <Route path="rivalry" element={<MovedTo base="/rivalries" />} />
        <Route path="standings" element={<Standings />} />
        <Route path="champions" element={<Champions />} />
        <Route path="headlines" element={<Updates />} />
        <Route path="headlines/:id" element={<UpdateArticle />} />
        <Route path="draft" element={<Draft />} />
        <Route path="records" element={<Records />} />
        <Route path="rivalries" element={<Rivalry />} />
        <Route path="polls" element={<Navigate to="/headlines?category=Polls" replace />} />
        <Route path="questionnaires" element={<Questionnaires />} />
        <Route path="petitions" element={<Petitions />} />
        <Route path="medals" element={<Medals />} />
        <Route path="constitution" element={<Constitution />} />
        <Route path="trophy-room" element={<TrophyRoom />} />
        <Route path="history" element={<History />} />
        <Route path="contracts/*" element={<MovedPrefix base="/my-team" />} />
        <Route path="my-team" element={<ProtectedRoute requireMember requireFlag="cap" />}>
          <Route index element={<Contracts />} />
          <Route path="league" element={<LeagueCap />} />
          <Route path="restructure" element={<Restructure />} />
          <Route path="trades" element={<TradeBuilder />} />
          <Route path="audit" element={<CapAudit />} />
          <Route path=":playerId" element={<ContractNegotiation />} />
        </Route>
        <Route path="legal" element={<Legal />} />
        <Route path="terms" element={<Terms />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<SignUp />} />

        {/* Cap and contracts: unfinished, so hidden unless a commissioner switches the `cap` flag on (Admin > Labs). */}
        <Route path="cap" element={<ProtectedRoute requireMember requireFlag="cap" />}>
          <Route path="team/:teamId" element={<TeamOverview />} />
          <Route path="contract/:playerId" element={<ContractView />} />
          <Route path="negotiation" element={<Negotiation />} />
          <Route path="rookies" element={<RookieView />} />
          <Route element={<ProtectedRoute requireCommissioner />}>
            <Route index element={<Navigate to="/admin/cap" replace />} />
            <Route path="opening-contracts" element={<Navigate to="/admin/cap/opening" replace />} />
            <Route path="trades" element={<Trades />} />
          </Route>
        </Route>

        {/* Legacy URLs from the previous site */}
        <Route path="teams" element={<Navigate to="/managers" replace />} />
        <Route path="teams/:id" element={<RedirectProfile />} />
        <Route path="news" element={<Navigate to="/headlines" replace />} />
        <Route path="drafts" element={<Navigate to="/draft" replace />} />
        <Route path="rules" element={<Navigate to="/constitution" replace />} />
        <Route path="legacy" element={<Navigate to="/records" replace />} />
        <Route path="franchises" element={<Navigate to="/managers" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="admin" element={<ProtectedRoute requireCommissioner />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="updates" element={<AdminUpdates />} />
          <Route path="updates/:id" element={<AdminUpdateEditor />} />
          <Route path="reads" element={<AdminReads />} />
          <Route path="engagement" element={<AdminEngagement />} />
          <Route path="polls" element={<AdminPolls />} />
          <Route path="questionnaires" element={<AdminQuestionnaires />} />
          <Route path="banners" element={<AdminBanners />} />
          <Route path="labs" element={<AdminLabs />} />
          <Route path="calendar" element={<AdminCalendar />} />
          <Route path="roadmap" element={<AdminRoadmap />} />
          <Route path="rollover" element={<AdminRollover />} />
          <Route path="commish" element={<AdminCommish />} />
          <Route path="testers" element={<AdminTesters />} />
          <Route path="cap" element={<ProtectedRoute requireCommissioner requireFlag="cap" />}>
            <Route index element={<AdminCap />} />
            <Route path="team/:rosterId" element={<AdminCapTeam />} />
            <Route path="opening" element={<AdminCapOpening />} />
            <Route path="rookies" element={<AdminCapRookies />} />
            <Route path="settings" element={<AdminCapSettings />} />
          </Route>
          <Route path="rivalries" element={<Navigate to="/admin" replace />} />
          <Route path="champions" element={<Navigate to="/admin" replace />} />
          <Route path="charter" element={<AdminCharter />} />
          <Route path="league" element={<AdminLeague />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="requests" element={<Navigate to="/admin/users" replace />} />
          <Route path="news" element={<Navigate to="/admin/updates" replace />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Route>
    </Routes>
    </ConfirmProvider>
  );
}
