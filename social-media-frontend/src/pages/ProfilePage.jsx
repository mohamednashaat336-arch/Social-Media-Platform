import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { LogOut, Pencil, UserRound } from 'lucide-react';
import { getUserPosts, updateProfile } from '../api/usersApi';
import { errorMessage, imageError, uploadUrl } from '../api/client';
import { logout, setUser } from '../features/auth/authSlice';
import { loadProfile, replaceProfile } from '../features/users/usersSlice';
import Avatar from '../components/Avatar';
import { Empty, ErrorMessage, Loading } from '../components/Feedback';
import Pagination from '../components/Pagination';
import PhotoDialog from '../components/PhotoDialog';
import PostCard from '../components/PostCard';
import './ProfilePage.css';

function ProfileForm({ user, onSave, onCancel }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const avatar = values.get('avatar');
    const name = values.get('name').trim();
    if (name.length < 3) { setError('Enter a name with at least 3 characters.'); return; }
    if (avatar.size && imageError(avatar)) { setError(imageError(avatar)); return; }
    if (!avatar.size) values.delete('avatar');
    values.set('name', name);
    values.set('bio', values.get('bio').trim());
    setBusy(true);
    setError('');
    try { onSave((await updateProfile(values)).user); }
    catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <form className="surface profile-form" onSubmit={submit}>
    <h2>Edit profile</h2>
    <ErrorMessage message={error} />
    <fieldset disabled={busy}>
      <label className="field-label">Full name<input className="form-control" name="name" defaultValue={user.name} minLength={3} maxLength={50} required /></label>
      <label className="field-label">Bio<textarea className="form-control" name="bio" defaultValue={user.bio} rows={3} maxLength={200} /></label>
      <label className="field-label">Profile photo<input className="form-control" type="file" name="avatar" accept="image/png,image/jpeg,image/webp" /></label>
      <p className="muted small">Optional. Use a PNG, JPEG or WebP image up to 5 MB.</p>
      <div className="d-flex gap-2">
        <button className="btn btn-brand">{busy ? 'Saving…' : 'Save profile'}</button>
        <button type="button" className="btn btn-quiet" onClick={onCancel}>Cancel</button>
      </div>
    </fieldset>
  </form>;
}

export default function ProfilePage({ id }) {
  const dispatch = useDispatch();
  const session = useSelector((state) => state.auth.user);
  const profile = useSelector((state) => state.users);
  const [editing, setEditing] = useState(false);
  const photoDialog = useRef(null);
  const [announcement, setAnnouncement] = useState('');
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState('');
  const own = session._id === id;
  const user = profile.user?._id === id ? profile.user : null;

  useEffect(() => { dispatch(loadProfile(id)); }, [dispatch, id]);
  useEffect(() => {
    let active = true;
    setError('');
    setPosts(null);
    getUserPosts(id, { page, limit: 8 }).then((result) => { if (active) setPosts(result); })
      .catch((err) => { if (active) setError(errorMessage(err)); });
    return () => { active = false; };
  }, [id, page, version]);

  function save(user) {
    dispatch(setUser({ ...session, ...user }));
    dispatch(replaceProfile(user));
    setEditing(false);
    setAnnouncement('Profile saved.');
  }

  function remove() {
    if (posts.posts.length === 1 && page > 1) setPage(page - 1);
    else setVersion((value) => value + 1);
    dispatch(loadProfile(id));
  }

  return <div className="narrow-column">
    <header className="page-heading"><h1>{own ? 'My profile' : 'Profile'}</h1></header>
    <ErrorMessage message={profile.error} onRetry={() => dispatch(loadProfile(id))} />
    {!user && !profile.error && <Loading>Loading profile…</Loading>}
    {user && <>
      <section className="surface profile-card">
        <div className="profile-banner" aria-hidden="true"><UserRound size={130} strokeWidth={0.5} /></div>
        <div className="profile-details">
          <div className="profile-top">
            {user.avatar
              ? <button type="button" className="avatar-zoom" onClick={() => photoDialog.current.showModal()} aria-label="View profile photo"><Avatar user={user} size={76} /></button>
              : <Avatar user={user} size={76} />}
            {own && !editing && <div className="profile-actions">
              <button className="btn btn-quiet" type="button" onClick={() => { setAnnouncement(''); setEditing(true); }}><Pencil size={16} /> Edit profile</button>
              <button className="btn btn-quiet" type="button" onClick={() => dispatch(logout())}><LogOut size={16} /> Log out</button>
            </div>}
          </div>
          <h2>{user.name}</h2>
          {own && <p className="muted mb-2 text-break">{session.email}</p>}
          <p className="profile-bio">{user.bio || 'No bio yet.'}</p>
          <p className="muted small mb-0"><strong>{profile.postsCount}</strong> {profile.postsCount === 1 ? 'post' : 'posts'}</p>
        </div>
      </section>
      {editing && <ProfileForm user={user} onSave={save} onCancel={() => setEditing(false)} />}
      {announcement && <p role="status" className="profile-saved">{announcement}</p>}
      <section className="feed-stack mt-4" aria-label="Profile posts">
        <h2 className="list-title">Posts</h2>
        <ErrorMessage message={error} onRetry={() => setVersion((value) => value + 1)} />
        {!posts && !error && <Loading>Loading posts…</Loading>}
        {posts?.posts.length === 0 && <Empty title="No posts yet">Posts from this profile will appear here.</Empty>}
        {posts?.posts.map((post) => <PostCard key={post._id} post={post} onDelete={remove}
          onChange={(updated) => setPosts((current) => current && ({ ...current, posts: current.posts.map((item) => item._id === updated._id ? { ...item, ...updated } : item) }))} />)}
        {posts && <Pagination {...posts} label="Profile posts" onChange={setPage} />}
      </section>
    </>}
    {user?.avatar && <PhotoDialog dialogRef={photoDialog} src={uploadUrl(user.avatar)} alt={`${user.name}'s profile photo`} />}
  </div>;
}
