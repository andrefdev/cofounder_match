import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';

const SKILLS = ['Frontend', 'Backend', 'Mobile', 'DevOps', 'AI/ML', 'Design', 'Product', 'Marketing', 'Sales', 'Finance'];
const INDUSTRIES = ['SaaS', 'Fintech', 'Healthtech', 'Edtech', 'E-commerce', 'AI', 'Climate', 'Gaming', 'Social'];
const VALUES = ['Innovation', 'Impact', 'Growth', 'Balance', 'Excellence', 'Collaboration'];

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<'founder' | 'builder'>('founder');
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [values, setValues] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();

  // Si ya completo onboarding, ir directo al feed
  useEffect(() => {
    if (profile?.onboarding_completed) {
      navigate('/app/feed', { replace: true });
    }
  }, [profile, navigate]);

  const toggleItem = (arr: string[], setArr: (v: string[]) => void, item: string) => {
    if (arr.includes(item)) setArr(arr.filter(i => i !== item));
    else setArr([...arr, item]);
  };

  const handleComplete = async () => {
    if (!user) return;
    setLoading(true);

    const { error } = await supabase.from('profiles').upsert({
      user_id: user.id,
      email: user.email,
      role,
      full_name: fullName,
      bio,
      skills,
      industries,
      values,
      status: 'active',
      onboarding_completed: true,
    }, { onConflict: 'user_id' });

    if (!error) {
      await refreshProfile();
      navigate('/app/feed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-lg">
        <div className="mb-6">
          <div className="flex gap-1 mb-2">
            {[1, 2, 3, 4].map(s => (
              <div key={s} className={`h-1 flex-1 rounded ${s <= step ? 'bg-primary-500' : 'bg-neutral-200'}`} />
            ))}
          </div>
          <p className="text-sm text-neutral-500">Paso {step} de 4</p>
        </div>

        {step === 1 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Cual es tu rol?</h2>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setRole('founder')}
                className={`p-6 rounded-lg border-2 text-left transition ${role === 'founder' ? 'border-primary-500 bg-primary-50' : 'border-neutral-200'}`}
              >
                <div className="text-2xl mb-2">💡</div>
                <div className="font-semibold">Idea Founder</div>
                <div className="text-sm text-neutral-500">Tengo una idea que quiero construir</div>
              </button>
              <button
                onClick={() => setRole('builder')}
                className={`p-6 rounded-lg border-2 text-left transition ${role === 'builder' ? 'border-primary-500 bg-primary-50' : 'border-neutral-200'}`}
              >
                <div className="text-2xl mb-2">🛠️</div>
                <div className="font-semibold">Builder</div>
                <div className="text-sm text-neutral-500">Quiero unirme a un proyecto</div>
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Cuentanos sobre ti</h2>
            <div className="space-y-4">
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
                  placeholder="Describe tu experiencia y lo que buscas..."
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Tus habilidades e industrias</h2>
            <div className="mb-6">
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
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Tus valores</h2>
            <div className="flex flex-wrap gap-2">
              {VALUES.map(val => (
                <button
                  key={val}
                  onClick={() => toggleItem(values, setValues, val)}
                  className={`px-4 py-2 rounded-full text-sm transition ${values.includes(val) ? 'bg-primary-500 text-white' : 'bg-neutral-100 text-neutral-700'}`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-between mt-8">
          {step > 1 && (
            <button onClick={() => setStep(step - 1)} className="px-6 py-2 text-neutral-600">
              Atras
            </button>
          )}
          <button
            onClick={step < 4 ? () => setStep(step + 1) : handleComplete}
            disabled={loading}
            className="ml-auto bg-primary-500 text-white px-6 py-2 rounded-md font-medium hover:bg-primary-600 transition disabled:opacity-50"
          >
            {loading ? 'Guardando...' : step < 4 ? 'Siguiente' : 'Completar'}
          </button>
        </div>
      </div>
    </div>
  );
}
