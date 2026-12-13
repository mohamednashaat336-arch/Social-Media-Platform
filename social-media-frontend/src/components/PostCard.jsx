import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Pencil, Trash2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import { deletePost, toggleLike, updatePost } from '../api/postsApi';
import { errorMessage, uploadUrl } from '../api/client';
import Avatar from './Avatar';
import Comments from './Comments';
import LikesDialog from './LikesDialog';
import PhotoDialog from './PhotoDialog';
import { ErrorMessage } from './Feedback';
import './PostCard.css';

function formatDate(value) {
  return new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function PostCard({ post, onChange, onDelete, showComments = false }) {
  const user = useSelector((state) => state.auth.user);
  const [commentsOpen, setCommentsOpen] = useState(showComments);
  const [likesOpen, setLikesOpen] = useState(false);
  const imageDialog = useRef(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const liked = post.likes.includes(user._id);
  const likesCount = post.likesCount ?? post.likes.length;
  const author = post.author?._id === user._id ? user : post.author;
  const mayEdit = author?._id === user._id || user.role === 'admin';
  const image = uploadUrl(post.image);

  async function like() {
    const previous = post.likes;
    setBusy(true);
    setError('');
    onChange({ _id: post._id, likes: liked ? previous.filter((id) => id !== user._id) : [...previous, user._id],
      likesCount: (post.likesCount ?? previous.length) + (liked ? -1 : 1) });
    try {
      const result = await toggleLike(post._id);
      const others = previous.filter((id) => id !== user._id);
      onChange({ _id: post._id, likes: result.liked ? [...others, user._id] : others, likesCount: result.likesCount });
    } catch (err) {
      onChange({ _id: post._id, likes: previous, likesCount: post.likesCount ?? previous.length });
      setError(errorMessage(err));
    } finally { setBusy(false); }
  }

  async function edit(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    setBusy(true);
    setError('');
    try {
      const result = await updatePost(post._id, draft.trim());
      onChange({ _id: post._id, content: result.post.content });
      setEditing(false);
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }

  async function remove() {
    if (!window.confirm('Delete this post and its comments?')) return;
    setBusy(true);
    setError('');
    try { await deletePost(post._id); onDelete(post._id); }
    catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }

  return <article className="surface post-card">
    <header className="post-header">
      <div className="person">
        <Avatar user={author} />
        <div className="text-truncate">
          {author ? <Link to={`/users/${author._id}`} className="name-link">{author.name}</Link> : <strong>Unknown member</strong>}
          <span className="post-date"><time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time></span>
        </div>
      </div>
      {mayEdit && <div className="d-flex gap-1">
        <button type="button" className="btn btn-icon" aria-label="Edit post" title="Edit post" disabled={busy} onClick={() => { setDraft(post.content); setError(''); setEditing(true); }}><Pencil size={17} /></button>
        <button type="button" className="btn btn-icon" aria-label="Delete post" title="Delete post" disabled={busy} onClick={remove}><Trash2 size={17} /></button>
      </div>}
    </header>
    <ErrorMessage message={error} />
    {editing ? <form className="mb-3" onSubmit={edit}>
      <textarea className="form-control mb-2" aria-label="Edit post content" rows={3} maxLength={2000} value={draft} onChange={(event) => setDraft(event.target.value)} disabled={busy} required />
      <div className="d-flex gap-2">
        <button className="btn btn-brand btn-sm" disabled={busy || !draft.trim()}>Save post</button>
        <button type="button" className="btn btn-quiet btn-sm" disabled={busy} onClick={() => setEditing(false)}>Cancel</button>
      </div>
    </form> : showComments ? <>
      {image && <button type="button" className="post-image-zoom" onClick={() => imageDialog.current.showModal()} aria-label="View image larger">
        <img className="post-image post-image-full" src={image} alt="Attachment to this post" />
      </button>}
      <p className="post-content">{post.content}</p>
    </> : <Link className="post-body-link" to={`/posts/${post._id}`} aria-label="Open this post">
      <p className="post-content">{post.content}</p>
      {image && <img className="post-image" src={image} alt="Attachment to this post" loading="lazy" />}
    </Link>}
    <div className="post-actions">
      <button type="button" className={`btn btn-quiet${liked ? ' liked' : ''}`} aria-label={liked ? 'Unlike post' : 'Like post'} aria-pressed={liked} disabled={busy}
        onClick={like}><Heart size={18} fill={liked ? 'currentColor' : 'none'} /> {liked ? 'Liked' : 'Like'}</button>
      <button type="button" className="btn btn-quiet like-count" aria-label="See who liked this post" disabled={!likesCount}
        onClick={() => setLikesOpen(true)}>{likesCount} {likesCount === 1 ? 'like' : 'likes'}</button>
      <button type="button" className="btn btn-quiet" aria-expanded={commentsOpen} onClick={() => setCommentsOpen(!commentsOpen)}>
        <MessageCircle size={18} /> {post.commentsCount} {post.commentsCount === 1 ? 'comment' : 'comments'}
      </button>
    </div>
    {image && <PhotoDialog dialogRef={imageDialog} src={image} alt="Attachment to this post" />}
    <LikesDialog open={likesOpen} postId={post._id} likes={post.likes} onClose={() => setLikesOpen(false)} />
    {commentsOpen && <Comments post={post} user={user} onCountChange={(delta) => onChange({ _id: post._id, commentsCount: Math.max(0, post.commentsCount + delta) })} />}
  </article>;
}
