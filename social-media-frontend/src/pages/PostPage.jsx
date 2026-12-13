import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getPost } from '../api/postsApi';
import { errorMessage } from '../api/client';
import PostCard from '../components/PostCard';
import { ErrorMessage, Loading } from '../components/Feedback';
import './PostPage.css';

export default function PostPage({ id }) {
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const navigate = useNavigate();
  useEffect(() => {
    let active = true;
    setError('');
    getPost(id).then((result) => { if (active) setPost(result.post); })
      .catch((err) => { if (active) setError(errorMessage(err)); });
    return () => { active = false; };
  }, [id, version]);
  return <div className="narrow-column">
    <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to feed</Link>
    <header className="page-heading"><h1>Post</h1></header>
    <ErrorMessage message={error} onRetry={() => setVersion((value) => value + 1)} />
    {!post && !error && <Loading>Loading post…</Loading>}
    {post && <PostCard post={post} onChange={(updated) => setPost((current) => ({ ...current, ...updated }))} onDelete={() => navigate('/', { replace: true })} showComments />}
  </div>;
}
