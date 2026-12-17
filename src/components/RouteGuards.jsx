import { Navigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext.jsx';

/** Only signed-in users may see the children; everyone else is sent to /login. */
export function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="screen-msg muted">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

/** Login and signup pages: signed-in users are sent straight to the board. */
export function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="screen-msg muted">Loading...</p>;
  if (user) return <Navigate to="/" replace />;
  return children;
}
