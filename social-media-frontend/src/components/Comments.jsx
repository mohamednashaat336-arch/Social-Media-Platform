import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, Trash2 } from 'lucide-react';
import { createComment, deleteComment, getComments } from '../api/postsApi';
import { errorMessage } from '../api/client';
import Avatar from './Avatar';
import { ErrorMessage, Loading } from './Feedback';
import Pagination from './Pagination';
import './Comments.css';

export default function Comments({ post, user, onCountChange }) {
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [content, setContent] = useState('');

  useEffect(() => {
    let active = true;
    setData(null);
    setError('');
    getComments(post._id, { page, limit: 5 }).then((result) => {
      if (active) setData(result);
    }).catch((err) => { if (active) setError(errorMessage(err)); });
    return () => { active = false; };
  }, [post._id, page, version]);

  async function add(event) {
    event.preventDefault();
    if (!content.trim()) return;
    setBusy(true);
    setError('');
    try {
      await createComment(post._id, content.trim());
      setContent('');
      onCountChange(1);
      setPage(1);
      setVersion((value) => value + 1);
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }

  async function remove(id) {
    if (!window.confirm('Delete this comment?')) return;
    setBusy(true);
    setError('');
    try {
      await deleteComment(id);
      onCountChange(-1);
      if (data.comments.length === 1 && page > 1) setPage(page - 1);
      setVersion((value) => value + 1);
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }

  return <section className="comments" aria-label="Post comments">
    <form onSubmit={add} className="d-flex align-items-center gap-2 mb-3">
      <input className="form-control" aria-label="Write a comment" placeholder="Write a comment" value={content}
        maxLength={500} onChange={(event) => setContent(event.target.value)} disabled={busy} required />
      <button className="btn btn-brand" type="submit" aria-label="Send comment" disabled={busy || !content.trim()}><Send size={17} /></button>
    </form>
    <ErrorMessage message={error} onRetry={!data ? () => setVersion((value) => value + 1) : undefined} />
    {!data && !error && <Loading>Loading comments…</Loading>}
    {data?.comments.length === 0 && <p className="muted small mb-0">No comments yet.</p>}
    {data?.comments.map((comment) => <div className="comment" key={comment._id}>
      <Avatar user={comment.author} size={32} />
      <div className="comment-body">
        {comment.author ? <Link className="name-link" to={`/users/${comment.author._id}`}>{comment.author.name}</Link> : <strong>Unknown member</strong>}
        <p className="mb-0">{comment.content}</p>
      </div>
      {(comment.author?._id === user._id || post.author?._id === user._id || user.role === 'admin') &&
        <button type="button" className="btn btn-icon" aria-label="Delete comment" disabled={busy} onClick={() => remove(comment._id)}><Trash2 size={16} /></button>}
    </div>)}
    {data && <Pagination {...data} label="Comments" onChange={setPage} />}
  </section>;
}
