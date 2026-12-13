import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { applyTheme, getTheme } from '../theme';
import './ThemeButton.css';

export default function ThemeButton() {
  const [theme, setTheme] = useState(getTheme);
  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  function changeTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    setTheme(next);
  }
  return <button type="button" className="btn btn-icon theme-button" aria-label={label} title={label} onClick={changeTheme}>
    {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
  </button>;
}
