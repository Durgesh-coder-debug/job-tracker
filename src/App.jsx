import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './lib/AuthContext.jsx';
import { isConfigured } from './lib/supabase.js';
import { Protected, PublicOnly } from './components/RouteGuards.jsx';
import AuthForm from './components/AuthForm.jsx';
import Tracker from './pages/Tracker.jsx';

function SetupNotice() {
  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h1>Almost there</h1>
        <p>This app needs a Supabase project for login and data storage, but no keys were found.</p>
        <ol>
          <li>Create a free project at supabase.com and run <code>supabase/schema.sql</code> in its SQL editor.</li>
          <li>Copy <code>.env.example</code> to <code>.env.local</code> and fill in <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>.</li>
          <li>Restart <code>npm run dev</code>. On Vercel or Netlify, add the same two variables and redeploy.</li>
        </ol>
        <p className="muted">Full steps are in the README.</p>
      </div>
    </div>
  );
}

export default function App() {
  if (!isConfigured) return <SetupNotice />;

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Protected><Tracker /></Protected>} />
          <Route path="/login" element={<PublicOnly><AuthForm mode="login" /></PublicOnly>} />
          <Route path="/signup" element={<PublicOnly><AuthForm mode="signup" /></PublicOnly>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
