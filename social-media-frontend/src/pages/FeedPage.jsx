import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RefreshCw } from 'lucide-react';
import { loadFeed, replaceFeedPost } from '../features/posts/postsSlice';
import { Empty, ErrorMessage, Loading } from '../components/Feedback';
import Pagination from '../components/Pagination';
import PostCard from '../components/PostCard';
import PostComposer from '../components/PostComposer';
import './FeedPage.css';

export default function FeedPage() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const feed = useSelector((state) => state.posts);
  const [page, setPage] = useState(1);
  const [announcement, setAnnouncement] = useState('');
  const reload = () => dispatch(loadFeed(page));
  useEffect(() => { dispatch(loadFeed(page)); }, [dispatch, page]);

  function created() {
    setAnnouncement('Post published.');
    if (page === 1) reload();
    else setPage(1);
  }

  function removed() {
    setAnnouncement('Post deleted.');
    if (feed.posts.length === 1 && page > 1) setPage(page - 1);
    else reload();
  }

  return <>
    <header className="page-heading">
      <h1>Home feed</h1>
      <p className="muted mb-0">The latest posts from people in Commonroom.</p>
    </header>
    <div>
      <section className="feed-stack" aria-label="Community feed">
        <PostComposer user={user} onCreated={created} />
        <div className="d-flex justify-content-between align-items-center list-heading">
          <h2>Latest posts</h2>
          <button type="button" className="btn btn-quiet btn-sm" disabled={feed.status === 'loading'} onClick={reload}><RefreshCw size={15} /> Refresh</button>
        </div>
        <p className="visually-hidden" role="status">{announcement}</p>
        <ErrorMessage message={feed.error} onRetry={reload} />
        {(feed.status === 'idle' || feed.status === 'loading') && <Loading>Loading your feed…</Loading>}
        {feed.status === 'ready' && <>
          {feed.posts.length === 0 && <Empty title="No posts yet">Share an update to start the conversation.</Empty>}
          {feed.posts.map((post) => <PostCard key={post._id} post={post} onChange={(updated) => dispatch(replaceFeedPost(updated))} onDelete={removed} />)}
          <Pagination {...feed} onChange={setPage} label="Feed" />
        </>}
      </section>
    </div>
  </>;
}
