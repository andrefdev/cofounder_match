import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { Mail } from 'lucide-react';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showEmailSent, setShowEmailSent] = useState(false);
  const { user, loading: authLoading, signIn, signUp } = useAuth();
  const navigate = useNavigate();

  // Redirigir si ya hay sesión activa
  useEffect(() => {
    if (!authLoading && user) {
      navigate('/app/feed', { replace: true });
    }
  }, [user, authLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (isLogin) {
      const result = await signIn(email, password);
      if (result.error) {
        setError(result.error.message);
      } else {
        navigate('/app/feed');
      }
    } else {
      const result = await signUp(email, password);
      if (result.error) {
        setError(result.error.message);
      } else {
        setShowEmailSent(true);
      }
    }
    setLoading(false);
  };

  if (authLoading) {
    return <div className="min-h-screen bg-neutral-50 flex items-center justify-center">Cargando...</div>;
  }

  if (showEmailSent) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
        <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md text-center">
          <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Mail className="w-8 h-8 text-primary-500" />
          </div>
          <h1 className="text-2xl font-bold text-neutral-900 mb-4">Revisa tu correo</h1>
          <p className="text-neutral-600 mb-6">
            Te hemos enviado un enlace de verificación a <strong>{email}</strong>. 
            Haz clic en el enlace para activar tu cuenta y comenzar.
          </p>
          <button
            onClick={() => { setShowEmailSent(false); setIsLogin(true); }}
            className="text-primary-500 font-medium hover:underline"
          >
            Volver a iniciar sesión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-2 text-neutral-900">
          {isLogin ? 'Iniciar sesion' : 'Crear cuenta'}
        </h1>
        <p className="text-neutral-500 text-center mb-8">
          {isLogin ? 'Bienvenido de vuelta' : 'Unete a la comunidad'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Contrasena</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
              minLength={6}
            />
          </div>

          {error && <p className="text-error text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-500 text-white py-3 rounded-md font-medium hover:bg-primary-600 transition disabled:opacity-50"
          >
            {loading ? 'Cargando...' : isLogin ? 'Entrar' : 'Registrarse'}
          </button>
        </form>

        <p className="text-center mt-6 text-neutral-600">
          {isLogin ? 'No tienes cuenta?' : 'Ya tienes cuenta?'}{' '}
          <button onClick={() => setIsLogin(!isLogin)} className="text-primary-500 font-medium">
            {isLogin ? 'Registrate' : 'Inicia sesion'}
          </button>
        </p>
      </div>
    </div>
  );
}
