import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { getPost } from '../api/postsApi';
import { getUser } from '../api/usersApi';
import Avatar from './Avatar';
import { Loading } from './Feedback';
import './LikesDialog.css';

export default function LikesDialog({ open, postId, likes, onClose }) {
  const dialogRef = useRef(null);
  const [users, setUsers] = useState(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    setUsers(null);
    getPost(postId)
      .then((result) => result.post.likes ?? likes)
      .catch(() => likes)
      .then((ids) => Promise.all(ids.map((id) => getUser(id).then((item) => item.user).catch(() => null))))
      .then((list) => { if (active) setUsers(list.filter(Boolean)); });
    return () => { active = false; };
  }, [open, postId, likes]);

  return <dialog ref={dialogRef} className="likes-dialog" aria-label="People who liked this post" onClose={onClose}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <header className="likes-head">
      <h2>Liked by</h2>
      <button type="button" className="btn btn-icon" aria-label="Close" onClick={onClose}><X size={18} /></button>
    </header>
    {!users && <Loading>Loading…</Loading>}
    {users?.length === 0 && <p className="muted small mb-0">No likes yet.</p>}
    {users?.length > 0 && <ul className="likes-list">
      {users.map((user) => <li key={user._id}>
        <Link to={`/users/${user._id}`} onClick={onClose}>
          <Avatar user={user} size={38} />
          <span>{user.name}</span>
        </Link>
      </li>)}
    </ul>}
  </dialog>;
}
