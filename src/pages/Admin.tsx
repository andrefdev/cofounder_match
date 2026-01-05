import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, Profile } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { Users, Lightbulb, Flag, Ban, Check, ArrowLeft } from 'lucide-react';

type Report = {
  id: string;
  reporter_id: string;
  target_type: string;
  target_id: string;
  reason: string;
  details: string | null;
  status: string;
  created_at: string;
};

export default function Admin() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'users' | 'ideas' | 'reports'>('users');
  const [users, setUsers] = useState<Profile[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [stats, setStats] = useState({ users: 0, ideas: 0, matches: 0, reports: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile?.role !== 'admin') {
      navigate('/app/feed');
      return;
    }
    loadData();
  }, [profile]);

  const loadData = async () => {
    // Stats
    const [usersRes, ideasRes, matchesRes, reportsRes] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('ideas').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('matches').select('*', { count: 'exact', head: true }),
      supabase.from('reports').select('*', { count: 'exact', head: true }).eq('status', 'pending')
    ]);
    
    setStats({
      users: usersRes.count || 0,
      ideas: ideasRes.count || 0,
      matches: matchesRes.count || 0,
      reports: reportsRes.count || 0
    });

    // Users
    const { data: usersData } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    setUsers(usersData || []);

    // Reports
    const { data: reportsData } = await supabase.from('reports').select('*').order('created_at', { ascending: false });
    setReports(reportsData || []);

    setLoading(false);
  };

  const updateUserStatus = async (userId: string, status: 'active' | 'banned') => {
    await supabase.from('profiles').update({ status }).eq('user_id', userId);
    loadData();
  };

  const updateReportStatus = async (reportId: string, status: 'resolved' | 'dismissed') => {
    await supabase.from('reports').update({ status }).eq('id', reportId);
    loadData();
  };

  if (profile?.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="bg-white border-b border-neutral-200 p-4">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <button onClick={() => navigate('/app/feed')} className="text-neutral-600 hover:text-neutral-900">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold">Panel de Administracion</h1>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="text-3xl font-bold text-primary-500">{stats.users}</div>
            <div className="text-sm text-neutral-500">Usuarios</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="text-3xl font-bold text-primary-500">{stats.ideas}</div>
            <div className="text-sm text-neutral-500">Ideas activas</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="text-3xl font-bold text-primary-500">{stats.matches}</div>
            <div className="text-sm text-neutral-500">Matches</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="text-3xl font-bold text-error">{stats.reports}</div>
            <div className="text-sm text-neutral-500">Reportes pendientes</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-4 border-b border-neutral-200">
          <button
            onClick={() => setTab('users')}
            className={`pb-2 px-2 font-medium transition ${tab === 'users' ? 'text-primary-500 border-b-2 border-primary-500' : 'text-neutral-500'}`}
          >
            <Users size={18} className="inline mr-2" /> Usuarios
          </button>
          <button
            onClick={() => setTab('reports')}
            className={`pb-2 px-2 font-medium transition ${tab === 'reports' ? 'text-primary-500 border-b-2 border-primary-500' : 'text-neutral-500'}`}
          >
            <Flag size={18} className="inline mr-2" /> Reportes
          </button>
        </div>

        {loading ? (
          <div className="text-center py-8 text-neutral-500">Cargando...</div>
        ) : tab === 'users' ? (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-neutral-500">Usuario</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-neutral-500">Rol</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-neutral-500">Estado</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-neutral-500">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {users.map(u => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium">{u.full_name || 'Sin nombre'}</div>
                      <div className="text-sm text-neutral-500">{u.email}</div>
                    </td>
                    <td className="px-4 py-3 capitalize">{u.role}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${u.status === 'active' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {u.status === 'active' ? (
                        <button onClick={() => updateUserStatus(u.user_id, 'banned')} className="text-error hover:underline text-sm flex items-center gap-1">
                          <Ban size={14} /> Banear
                        </button>
                      ) : (
                        <button onClick={() => updateUserStatus(u.user_id, 'active')} className="text-success hover:underline text-sm flex items-center gap-1">
                          <Check size={14} /> Activar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.length === 0 ? (
              <div className="text-center py-8 text-neutral-500">No hay reportes pendientes</div>
            ) : (
              reports.map(report => (
                <div key={report.id} className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="px-2 py-1 bg-neutral-100 rounded text-sm">{report.target_type}</span>
                      <span className={`ml-2 px-2 py-1 rounded text-xs ${report.status === 'pending' ? 'bg-warning/10 text-warning' : 'bg-neutral-100'}`}>
                        {report.status}
                      </span>
                    </div>
                    <span className="text-sm text-neutral-400">{new Date(report.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="font-medium mb-1">{report.reason}</p>
                  {report.details && <p className="text-sm text-neutral-500 mb-3">{report.details}</p>}
                  {report.status === 'pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => updateReportStatus(report.id, 'resolved')} className="text-sm text-success hover:underline">
                        Resolver
                      </button>
                      <button onClick={() => updateReportStatus(report.id, 'dismissed')} className="text-sm text-neutral-500 hover:underline">
                        Descartar
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
