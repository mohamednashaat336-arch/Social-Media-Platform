import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { getUsers } from '../api/usersApi';
import { getPosts } from '../api/postsApi';
import { errorMessage } from '../api/client';
import { Empty, ErrorMessage, Loading } from '../components/Feedback';
import Avatar from '../components/Avatar';
import Pagination from '../components/Pagination';
import './SearchPage.css';

function Results({ query, people }) {
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setError('');
    setResult(null);
    (people ? getUsers : getPosts)({ q: query, page, limit: 5 })
      .then((data) => { if (active) setResult(data); })
      .catch((err) => { if (active) setError(errorMessage(err)); });
    return () => { active = false; };
  }, [people, query, page, version]);

  const items = people ? result?.users : result?.posts;
  const label = people ? 'People' : 'Posts';
  return <section className="feed-stack" aria-label={label}>
    <h2 className="list-title">{label}{result && <span className="result-count">{result.total}</span>}</h2>
    <ErrorMessage message={error} onRetry={() => setVersion((value) => value + 1)} />
    {!result && !error && <Loading>Searching {label.toLowerCase()}…</Loading>}
    {items?.length === 0 && <Empty title={`No ${label.toLowerCase()} found`}>Try a different search term.</Empty>}
    {items?.length > 0 && <div className="surface result-list">
      {items.map((item) => people ? <Link className="result-row" to={`/users/${item._id}`} key={item._id}>
        <Avatar user={item} />
        <span className="result-description"><strong>{item.name}</strong>{item.bio && <span className="muted">{item.bio}</span>}</span>
        <ArrowUpRight size={18} className="result-arrow" />
      </Link> : <Link className="result-row" to={`/posts/${item._id}`} key={item._id}>
        <Avatar user={item.author} />
        <span className="result-description"><strong>{item.author?.name || 'Unknown member'}</strong><span className="muted">{item.content}</span></span>
        <ArrowUpRight size={18} className="result-arrow" />
      </Link>)}
    </div>}
    {result && <Pagination {...result} label={label} onChange={setPage} />}
  </section>;
}

export default function SearchPage() {
  const [params] = useSearchParams();
  const query = (params.get('q') || '').trim().slice(0, 60);
  return <>
    <header className="page-heading">
      <h1>Explore</h1>
      <p className="muted mb-0 text-break">{query ? <>Search results for “{query}”</> : 'Find people and posts across Commonroom.'}</p>
    </header>
    {query ? <div className="search-results" key={query}><Results query={query} people /><Results query={query} /></div> :
      <Empty title="Start with a search">Enter a name or some words from a post in the search bar.</Empty>}
  </>;
}
