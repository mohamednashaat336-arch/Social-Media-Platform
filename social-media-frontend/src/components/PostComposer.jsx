import { useState } from 'react';
import { ImagePlus, Send } from 'lucide-react';
import { createPost } from '../api/postsApi';
import { errorMessage, imageError } from '../api/client';
import Avatar from './Avatar';
import { ErrorMessage } from './Feedback';
import './PostComposer.css';

export default function PostComposer({ user, onCreated }) {
  const [content, setContent] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!content.trim()) return;
    if (imageError(file)) { setError(imageError(file)); return; }
    setBusy(true);
    setError('');
    try {
      const data = new FormData();
      data.set('content', content.trim());
      if (file) data.set('image', file);
      const { post } = await createPost(data);
      setContent('');
      setFile(null);
      form.reset();
      onCreated(post);
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }

  return <form className="surface composer" onSubmit={submit}>
    <div className="d-flex align-items-start gap-3">
      <Avatar user={user} />
      <textarea className="form-control" aria-label="Write a post" placeholder="What’s on your mind?" rows={4} maxLength={2000}
        value={content} disabled={busy} onChange={(event) => setContent(event.target.value)} required />
    </div>
    <div className="composer-actions">
      <label className="upload-label">
        <input type="file" className="visually-hidden" aria-label="Add a photo" accept="image/png,image/jpeg,image/webp" disabled={busy}
          onChange={(event) => { const next = event.target.files[0]; setFile(next || null); setError(imageError(next)); }} />
        <ImagePlus size={19} /><span>{file ? file.name : 'Add a photo'}</span>
      </label>
      <button className="btn btn-brand" disabled={busy || !content.trim()}><Send size={16} /> {busy ? 'Posting…' : 'Publish'}</button>
    </div>
    <ErrorMessage message={error} />
  </form>;
}
