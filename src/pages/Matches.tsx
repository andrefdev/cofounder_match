import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase, Match, Profile } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { MessageSquare } from 'lucide-react';

export default function Matches() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadMatches();
  }, [user]);

  const loadMatches = async () => {
    if (!user) return;

    const { data: matchData } = await supabase
      .from('matches')
      .select('*')
      .or(`user_a_id.eq.${user.id},user_b_id.eq.${user.id}`)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (matchData) {
      const otherUserIds = matchData.map(m => m.user_a_id === user.id ? m.user_b_id : m.user_a_id);
      
      const { data: profiles } = await supabase
        .from('profiles')
        .select('*')
        .in('user_id', otherUserIds);

      const enriched = matchData.map(match => {
        const otherId = match.user_a_id === user.id ? match.user_b_id : match.user_a_id;
        return {
          ...match,
          other_user: profiles?.find(p => p.user_id === otherId)
        };
      });

      setMatches(enriched);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full text-neutral-500">Cargando matches...</div>;
  }

  if (matches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6">
        <div className="text-6xl mb-4">💫</div>
        <h2 className="text-2xl font-bold mb-2">Sin matches todavia</h2>
        <p className="text-neutral-500">Sigue deslizando para encontrar tu match perfecto</p>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Tus Matches</h1>
      <div className="space-y-2">
        {matches.map(match => (
          <Link
            key={match.id}
            to={`/app/chat/${match.id}`}
            className="flex items-center gap-4 p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition"
          >
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-xl font-bold">
              {match.other_user?.full_name?.[0] || '?'}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-neutral-900 truncate">{match.other_user?.full_name || 'Usuario'}</h3>
              <p className="text-sm text-neutral-500 truncate">
                {match.other_user?.bio?.slice(0, 50) || 'Sin mensaje'}
              </p>
            </div>
            <MessageSquare className="w-5 h-5 text-neutral-400" />
          </Link>
        ))}
      </div>
    </div>
  );
}
