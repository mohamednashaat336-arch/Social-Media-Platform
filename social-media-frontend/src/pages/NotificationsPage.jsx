import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { CheckCheck, RefreshCw } from 'lucide-react';
import { getNotifications, markAllRead, markRead } from '../api/notificationsApi';
import { errorMessage } from '../api/client';
import { refreshUnread } from '../features/notifications/notificationsSlice';
import Avatar from '../components/Avatar';
import { Empty, ErrorMessage, Loading } from '../components/Feedback';
import Pagination from '../components/Pagination';
import './NotificationsPage.css';

export default function NotificationsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setError('');
    setData(null);
    getNotifications({ page, limit: 10 }).then((result) => { if (active) setData(result); })
      .catch((err) => { if (active) setError(errorMessage(err)); });
    return () => { active = false; };
  }, [page, version]);

  function refresh() {
    setVersion((value) => value + 1);
    dispatch(refreshUnread());
  }

  async function open(item) {
    if (!item.post?._id) return;
    if (!item.isRead) {
      try { await markRead(item._id); } catch { /* the post still opens */ }
      setData((current) => ({ ...current, notifications: current.notifications.map((row) => (
        row._id === item._id ? { ...row, isRead: true } : row
      )) }));
      dispatch(refreshUnread());
    }
    navigate(`/posts/${item.post._id}`);
  }

  async function mark(id) {
    setBusy(true);
    setError('');
    try {
      if (id) await markRead(id);
      else await markAllRead();
      setData((current) => ({ ...current, notifications: current.notifications.map((item) => (
        !id || item._id === id ? { ...item, isRead: true } : item
      )) }));
      dispatch(refreshUnread());
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }

  return <div className="narrow-column">
    <header className="page-heading"><h1>Notifications</h1><p className="muted mb-0">Keep up with likes and comments on your posts.</p></header>
    <div className="notification-tools">
      <button type="button" className="btn btn-quiet" disabled={busy || (!data && !error)} onClick={refresh}><RefreshCw size={16} /> Refresh</button>
      <button type="button" className="btn btn-quiet" disabled={busy || !data?.notifications.length} onClick={() => mark()}><CheckCheck size={18} /> Mark all as read</button>
    </div>
    <ErrorMessage message={error} onRetry={!data ? refresh : undefined} />
    {!data && !error && <Loading>Loading notifications…</Loading>}
    {data?.notifications.length === 0 && <Empty title="You’re all caught up">New activity on your posts will appear here.</Empty>}
    {data?.notifications.length > 0 && <ul className="surface notification-list list-unstyled">
      {data.notifications.map((item) => <li className={`notification-row${item.isRead ? '' : ' unread'}`} key={item._id}>
        <button type="button" className="notification-open" disabled={!item.post} onClick={() => open(item)}>
          <Avatar user={item.sender} />
          <span className="notification-copy">
            <span className="d-block"><strong>{item.sender?.name || 'Someone'}</strong> {item.type === 'like' ? 'liked' : 'commented on'} your post.</span>
            <span className="muted small">{new Date(item.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>
            {!item.isRead && <span className="unread-label">Unread</span>}
          </span>
        </button>
      </li>)}
    </ul>}
    {data && <Pagination {...data} label="Notifications" onChange={setPage} />}
  </div>;
}
