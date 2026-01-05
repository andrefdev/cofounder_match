import { Link, Navigate } from 'react-router-dom';
import { Zap, Users, MessageSquare, ArrowRight } from 'lucide-react';
import { useAuth } from '../lib/auth';

export default function Landing() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen bg-neutral-50 flex items-center justify-center">Cargando...</div>;
  }

  if (user) {
    return <Navigate to="/app/feed" replace />;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-primary-500">CoFounder Match</h1>
          <Link to="/auth" className="bg-primary-500 text-white px-6 py-2 rounded-md font-medium hover:bg-primary-600 transition">
            Comenzar
          </Link>
        </div>
      </header>

      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-neutral-900 mb-6 leading-tight">
            Conecta con tu cofundador ideal
          </h2>
          <p className="text-xl text-neutral-700 mb-10 max-w-2xl mx-auto">
            La plataforma donde emprendedores con ideas encuentran a los builders que las haran realidad
          </p>
          <Link to="/auth" className="inline-flex items-center gap-2 bg-primary-500 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary-600 transition shadow-md">
            Empezar ahora <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <h3 className="text-3xl font-bold text-center text-neutral-900 mb-16">Como funciona</h3>
          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-primary-500" />
              </div>
              <h4 className="text-xl font-semibold mb-3">Crea tu perfil</h4>
              <p className="text-neutral-600">Define tu rol, habilidades e industrias de interes</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap className="w-8 h-8 text-primary-500" />
              </div>
              <h4 className="text-xl font-semibold mb-3">Desliza y conecta</h4>
              <p className="text-neutral-600">Explora ideas o builders con score de compatibilidad</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <MessageSquare className="w-8 h-8 text-primary-500" />
              </div>
              <h4 className="text-xl font-semibold mb-3">Chatea y construye</h4>
              <p className="text-neutral-600">Al hacer match, desbloqueas el chat para colaborar</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-8 border-t border-neutral-200">
        <div className="max-w-6xl mx-auto px-6 text-center text-neutral-500">
          2025 CoFounder Match. Todos los derechos reservados.
        </div>
      </footer>
    </div>
  );
}
