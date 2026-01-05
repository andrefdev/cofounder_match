import { useState } from 'react';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { Save } from 'lucide-react';

const SKILLS = ['Frontend', 'Backend', 'Mobile', 'DevOps', 'AI/ML', 'Design', 'Product', 'Marketing', 'Sales', 'Finance'];
const INDUSTRIES = ['SaaS', 'Fintech', 'Healthtech', 'Edtech', 'E-commerce', 'AI', 'Climate', 'Gaming', 'Social'];

export default function Profile() {
  const { profile, user, refreshProfile, signOut } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [skills, setSkills] = useState<string[]>(profile?.skills || []);
  const [industries, setIndustries] = useState<string[]>(profile?.industries || []);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggleItem = (arr: string[], setArr: (v: string[]) => void, item: string) => {
    if (arr.includes(item)) setArr(arr.filter(i => i !== item));
    else setArr([...arr, item]);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    
    await supabase.from('profiles').update({
      full_name: fullName,
      bio,
      skills,
      industries,
      updated_at: new Date().toISOString()
    }).eq('user_id', user.id);
    
    await refreshProfile();
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Mi Perfil</h1>
      
      <div className="bg-white rounded-lg shadow-sm p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-3xl font-bold">
            {fullName?.[0] || user?.email?.[0] || '?'}
          </div>
          <div>
            <h2 className="text-xl font-semibold">{fullName || 'Sin nombre'}</h2>
            <p className="text-neutral-500">{user?.email}</p>
            <span className="inline-block mt-1 px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-sm capitalize">
              {profile?.role}
            </span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Nombre completo</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-4 py-3 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={4}
            className="w-full px-4 py-3 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Habilidades</label>
          <div className="flex flex-wrap gap-2">
            {SKILLS.map(skill => (
              <button
                key={skill}
                onClick={() => toggleItem(skills, setSkills, skill)}
                className={`px-3 py-1.5 rounded-full text-sm transition ${skills.includes(skill) ? 'bg-primary-500 text-white' : 'bg-neutral-100 text-neutral-700'}`}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Industrias de interes</label>
          <div className="flex flex-wrap gap-2">
            {INDUSTRIES.map(ind => (
              <button
                key={ind}
                onClick={() => toggleItem(industries, setIndustries, ind)}
                className={`px-3 py-1.5 rounded-full text-sm transition ${industries.includes(ind) ? 'bg-primary-500 text-white' : 'bg-neutral-100 text-neutral-700'}`}
              >
                {ind}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t">
          <button
            onClick={signOut}
            className="text-error hover:underline"
          >
            Cerrar sesion
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-primary-500 text-white px-6 py-2 rounded-md hover:bg-primary-600 transition disabled:opacity-50"
          >
            <Save size={18} />
            {saving ? 'Guardando...' : saved ? 'Guardado!' : 'Guardar cambios'}
          </button>
        </div>
      </div>
    </div>
  );
}
