import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import './SearchBar.css';

export default function SearchBar() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const query = params.get('q') || '';
  const [text, setText] = useState(query);
  useEffect(() => { setText(query); }, [query]);

  function submit(event) {
    event.preventDefault();
    navigate(text.trim() ? `/search?${new URLSearchParams({ q: text.trim() })}` : '/search');
  }
  return <form className="global-search" role="search" onSubmit={submit}>
    <button type="submit" aria-label="Search" className="search-submit"><Search size={18} /></button>
    <input type="search" aria-label="Search people and posts" placeholder="Search people and posts" maxLength={60}
      value={text} onChange={(event) => setText(event.target.value)} />
  </form>;
}
