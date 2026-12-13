import { useEffect } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Bell, House, Search, UserRound } from 'lucide-react';
import { refreshUnread } from '../features/notifications/notificationsSlice';
import Brand from './Brand';
import Avatar from './Avatar';
import SearchBar from './SearchBar';
import ThemeButton from './ThemeButton';
import './Dashboard.css';

export default function Dashboard() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const unread = useSelector((state) => state.notifications.unread);
  const profile = `/users/${user._id}`;

  useEffect(() => {
    const refresh = () => { if (!document.hidden) dispatch(refreshUnread()); };
    refresh();
    const interval = window.setInterval(refresh, 15000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', refresh);
    };
  }, [dispatch, user._id]);

  return <>
    <a className="visually-hidden-focusable skip-link" href="#main-content">Skip to content</a>
    <header className="topbar">
      <div className="frame topbar-inner">
        <Link to="/" className="brand-link" aria-label="Commonroom home"><Brand /></Link>
        <SearchBar />
        <div className="top-actions">
          <ThemeButton />
          <Link to="/notifications" className="btn btn-icon notification-button" aria-label={`Notifications, ${unread} unread`}>
            <Bell size={19} />{unread > 0 && <span className="count-badge">{unread > 99 ? '99+' : unread}</span>}
          </Link>
          <Link to={profile} className="top-avatar" aria-label="My profile"><Avatar user={user} size={36} /></Link>
        </div>
      </div>
    </header>
    <div className="frame dashboard-grid">
      <aside className="sidebar">
        <nav aria-label="Main navigation" className="side-nav">
          <NavLink end to="/"><House size={18} /><span>Home</span></NavLink>
          <NavLink to="/search"><Search size={18} /><span>Explore</span></NavLink>
          <NavLink to="/notifications"><Bell size={18} /><span>Notifications</span>{unread > 0 && <span className="side-count">{unread > 99 ? '99+' : unread}</span>}</NavLink>
          <NavLink to={profile}><UserRound size={18} /><span>Profile</span></NavLink>
        </nav>
      </aside>
      <main id="main-content" className="main-column"><Outlet /></main>
    </div>
  </>;
}
