import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, Globe2, MessageCircle, Sparkles } from 'lucide-react';
import { clearAuthError, signIn } from '../features/auth/authSlice';
import Brand from '../components/Brand';
import ThemeButton from '../components/ThemeButton';
import { ErrorMessage } from '../components/Feedback';
import './AuthPage.css';

export default function AuthPage({ register = false }) {
  const dispatch = useDispatch();
  const { status, error } = useSelector((state) => state.auth);
  useEffect(() => { dispatch(clearAuthError()); }, [dispatch, register]);

  function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    dispatch(signIn({ register, fields: {
      ...(register ? { name: values.get('name').trim() } : {}),
      email: values.get('email').trim(), password: values.get('password'),
    } }));
  }

  return <main className="auth-layout">
    <aside className="auth-art">
      <Brand />
      <div className="auth-art-message">
        <span className="art-kicker"><Sparkles size={15} /> A SPACE TO CONNECT</span>
        <p className="art-title">Good things<br />start with<br /><i>a conversation.</i></p>
        <p className="art-text">Share an update, find your people, and keep up with the conversations you care about.</p>
      </div>
      <div className="orbit orbit-outer" aria-hidden="true" />
      <div className="orbit orbit-inner" aria-hidden="true" />
      <div className="art-symbol art-globe" aria-hidden="true"><Globe2 size={80} strokeWidth={1} /></div>
      <div className="art-symbol art-chat" aria-hidden="true"><MessageCircle size={31} strokeWidth={1.5} /></div>
      <span className="auth-art-footer">COMMONROOM SOCIAL</span>
    </aside>
    <section className="auth-main" aria-labelledby="auth-title">
      <div className="auth-top"><div className="mobile-brand"><Brand /></div><ThemeButton /></div>
      <div className="auth-form-wrap">
        <p className="eyebrow">{register ? 'Join the community' : 'Your social space'}</p>
        <h1 id="auth-title">{register ? 'Create an account' : 'Welcome back'}</h1>
        <p className="muted">{register ? 'Set up your profile to start sharing.' : 'Sign in to see what’s new in your feed.'}</p>
        <form onSubmit={submit} className="auth-form">
          <ErrorMessage message={error} />
          {register && <label className="field-label">Full name<input className="form-control" name="name" autoComplete="name" placeholder="Your name" minLength={3} maxLength={50} required /></label>}
          <label className="field-label">Email address<input className="form-control" name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>
          <label className="field-label">Password<input className="form-control" name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} placeholder={register ? 'At least 6 characters' : 'Your password'} minLength={6} required /></label>
          <button className="btn btn-brand auth-submit" disabled={status === 'loading'}>
            {status === 'loading' ? 'Please wait…' : register ? 'Create account' : 'Sign in'} <ArrowRight size={18} />
          </button>
        </form>
        <p className="auth-switch muted">{register ? 'Already have an account?' : 'New to Commonroom?'}{' '}
          <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link>
        </p>
      </div>
    </section>
  </main>;
}
