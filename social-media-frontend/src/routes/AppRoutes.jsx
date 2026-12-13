import { Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Dashboard from '../components/Dashboard';
import AuthPage from '../pages/AuthPage';
import FeedPage from '../pages/FeedPage';
import ProfilePage from '../pages/ProfilePage';
import PostPage from '../pages/PostPage';
import SearchPage from '../pages/SearchPage';
import NotificationsPage from '../pages/NotificationsPage';

function ProtectedRoute() {
  const { token, signedOut } = useSelector((state) => state.auth);
  const location = useLocation();
  return token ? <Outlet /> : <Navigate to="/login" state={signedOut ? null : { from: location.pathname + location.search }} replace />;
}

function GuestRoute() {
  const { token } = useSelector((state) => state.auth);
  const location = useLocation();
  return token ? <Navigate to={location.state?.from || '/'} replace /> : <Outlet />;
}

function ProfileRoute() {
  const { id } = useParams();
  return <ProfilePage key={id} id={id} />;
}

function PostRoute() {
  const { id } = useParams();
  return <PostPage key={id} id={id} />;
}

export default function AppRoutes() {
  return <Routes>
    <Route element={<GuestRoute />}>
      <Route path="/login" element={<AuthPage key="login" />} />
      <Route path="/register" element={<AuthPage key="register" register />} />
    </Route>
    <Route element={<ProtectedRoute />}>
      <Route element={<Dashboard />}>
        <Route index element={<FeedPage />} />
        <Route path="/users/:id" element={<ProfileRoute />} />
        <Route path="/posts/:id" element={<PostRoute />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
