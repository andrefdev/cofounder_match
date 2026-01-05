import { useState, useEffect } from 'react';
import { supabase, Idea } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const SKILLS = ['Frontend', 'Backend', 'Mobile', 'DevOps', 'AI/ML', 'Design', 'Product', 'Marketing'];

export default function MyIdeas() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingIdea, setEditingIdea] = useState<Idea | null>(null);
  const [form, setForm] = useState({ title: '', problem: '', solution: '', stage: 'idea', looking_for: [] as string[], equity_range: '' });
  const { user, profile } = useAuth();

  useEffect(() => {
    loadIdeas();
  }, [user]);

  const loadIdeas = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('ideas')
      .select('*')
      .eq('founder_user_id', user.id)
      .neq('status', 'deleted')
      .order('created_at', { ascending: false });
    setIdeas(data || []);
    setLoading(false);
  };

  const openModal = (idea?: Idea) => {
    if (idea) {
      setEditingIdea(idea);
      setForm({ title: idea.title, problem: idea.problem || '', solution: idea.solution || '', stage: idea.stage, looking_for: idea.looking_for || [], equity_range: idea.equity_range || '' });
    } else {
      setEditingIdea(null);
      setForm({ title: '', problem: '', solution: '', stage: 'idea', looking_for: [], equity_range: '' });
    }
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!user || !form.title.trim()) return;

    if (editingIdea) {
      await supabase.from('ideas').update(form).eq('id', editingIdea.id);
    } else {
      await supabase.from('ideas').insert({ ...form, founder_user_id: user.id });
    }
    setShowModal(false);
    loadIdeas();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Eliminar esta idea?')) {
      await supabase.from('ideas').update({ status: 'deleted' }).eq('id', id);
      loadIdeas();
    }
  };

  const toggleSkill = (skill: string) => {
    setForm(f => ({
      ...f,
      looking_for: f.looking_for.includes(skill) ? f.looking_for.filter(s => s !== skill) : [...f.looking_for, skill]
    }));
  };

  if (profile?.role !== 'founder') {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6">
        <div className="text-6xl mb-4">🔒</div>
        <h2 className="text-2xl font-bold mb-2">Solo para Founders</h2>
        <p className="text-neutral-500">Esta seccion es exclusiva para quienes tienen ideas</p>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Mis Ideas</h1>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 bg-primary-500 text-white px-4 py-2 rounded-md hover:bg-primary-600 transition"
        >
          <Plus size={20} /> Nueva Idea
        </button>
      </div>

      {loading ? (
        <div className="text-center text-neutral-500">Cargando...</div>
      ) : ideas.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">💡</div>
          <h2 className="text-xl font-semibold mb-2">Sin ideas todavia</h2>
          <p className="text-neutral-500 mb-4">Crea tu primera idea para encontrar builders</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {ideas.map(idea => (
            <div key={idea.id} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-semibold">{idea.title}</h3>
                <div className="flex gap-2">
                  <button onClick={() => openModal(idea)} className="text-neutral-400 hover:text-primary-500">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDelete(idea.id)} className="text-neutral-400 hover:text-error">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <p className="text-neutral-600 text-sm mb-3 line-clamp-2">{idea.problem}</p>
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-sm">{idea.stage}</span>
                <span className={`text-sm ${idea.status === 'active' ? 'text-success' : 'text-neutral-400'}`}>
                  {idea.status === 'active' ? 'Activa' : 'Pausada'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-xl font-semibold">{editingIdea ? 'Editar Idea' : 'Nueva Idea'}</h2>
              <button onClick={() => setShowModal(false)} className="text-neutral-400 hover:text-neutral-600">
                <X size={24} />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Titulo</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Problema que resuelve</label>
                <textarea
                  value={form.problem}
                  onChange={(e) => setForm({ ...form, problem: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Solucion propuesta</label>
                <textarea
                  value={form.solution}
                  onChange={(e) => setForm({ ...form, solution: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Etapa</label>
                <select
                  value={form.stage}
                  onChange={(e) => setForm({ ...form, stage: e.target.value })}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="idea">Idea</option>
                  <option value="mvp">MVP</option>
                  <option value="growth">Crecimiento</option>
                  <option value="scale">Escala</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Busco perfiles con</label>
                <div className="flex flex-wrap gap-2">
                  {SKILLS.map(skill => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`px-3 py-1 rounded-full text-sm transition ${
                        form.looking_for.includes(skill) ? 'bg-primary-500 text-white' : 'bg-neutral-100 text-neutral-700'
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Rango de equity ofrecido</label>
                <input
                  type="text"
                  value={form.equity_range}
                  onChange={(e) => setForm({ ...form, equity_range: e.target.value })}
                  placeholder="ej: 5-15%"
                  className="w-full px-4 py-2 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            <div className="p-4 border-t flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-neutral-600">Cancelar</button>
              <button onClick={handleSave} className="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition">
                {editingIdea ? 'Guardar' : 'Crear'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
