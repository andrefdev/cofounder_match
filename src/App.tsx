import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Onboarding from './pages/Onboarding';
import Feed from './pages/Feed';
import Matches from './pages/Matches';
import Chat from './pages/Chat';
import MyIdeas from './pages/MyIdeas';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import AppLayout from './components/AppLayout';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen">Cargando...</div>;
  if (!user) return <Navigate to="/auth" />;
  return <>{children}</>;
}

function OnboardingCheck({ children }: { children: React.ReactNode }) {
  const { profile, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen">Cargando...</div>;
  if (!profile || !profile.onboarding_completed) return <Navigate to="/onboarding" />;
  return <>{children}</>;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/onboarding" element={
            <ProtectedRoute><Onboarding /></ProtectedRoute>
          } />
          <Route path="/app" element={
            <ProtectedRoute><OnboardingCheck><AppLayout /></OnboardingCheck></ProtectedRoute>
          }>
            <Route index element={<Navigate to="feed" />} />
            <Route path="feed" element={<Feed />} />
            <Route path="matches" element={<Matches />} />
            <Route path="chat/:matchId" element={<Chat />} />
            <Route path="ideas" element={<MyIdeas />} />
            <Route path="profile" element={<Profile />} />
          </Route>
          <Route path="/admin" element={
            <ProtectedRoute><Admin /></ProtectedRoute>
          } />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
