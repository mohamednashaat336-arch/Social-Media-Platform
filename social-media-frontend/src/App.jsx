import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout, restoreSession } from './features/auth/authSlice';
import { ErrorMessage, Loading } from './components/Feedback';
import AppRoutes from './routes/AppRoutes';
import './App.css';

export default function App() {
  const dispatch = useDispatch();
  const { token, user, status, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token && !user && status === 'idle') dispatch(restoreSession());
  }, [dispatch, token, user, status]);

  return (
    <BrowserRouter>
      {token && !user ? (
        <main className="session-check">
          {status === 'failed' ? (
            <>
              <ErrorMessage message={error} onRetry={() => dispatch(restoreSession())} />
              <button type="button" className="btn btn-quiet" onClick={() => dispatch(logout())}>
                Back to sign in
              </button>
            </>
          ) : (
            <Loading>Restoring your session…</Loading>
          )}
        </main>
      ) : (
        <AppRoutes />
      )}
    </BrowserRouter>
  );
}
