import { useState, useEffect } from 'react';
import { supabase, Idea, Profile } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { X, Heart, Star, Sparkles } from 'lucide-react';

type FeedItem = (Idea & { type: 'idea'; founder?: Profile; compatibilityScore: number }) | (Profile & { type: 'profile'; compatibilityScore: number });

function calculateScore(userProfile: Profile, other: Profile | null, idea?: Idea): number {
  if (!other) return 50;
  let score = 50;
  const userSkills = userProfile.skills || [];
  const userIndustries = userProfile.industries || [];
  const userValues = userProfile.values || [];
  const otherSkills = other.skills || [];
  const otherIndustries = other.industries || [];
  const otherValues = other.values || [];

  const skillMatch = userSkills.filter(s => otherSkills.includes(s)).length;
  score += Math.min(skillMatch * 5, 20);
  const industryMatch = userIndustries.filter(i => otherIndustries.includes(i)).length;
  score += Math.min(industryMatch * 5, 15);
  const valueMatch = userValues.filter(v => otherValues.includes(v)).length;
  score += Math.min(valueMatch * 5, 15);

  if (idea?.looking_for) {
    const skillsNeeded = userSkills.filter(s => idea.looking_for!.includes(s)).length;
    score += Math.min(skillsNeeded * 5, 10);
  }
  return Math.min(score, 100);
}

export default function Feed() {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);
  const [showMatch, setShowMatch] = useState(false);
  const [matchedUser, setMatchedUser] = useState<string>('');
  const { user, profile } = useAuth();

  useEffect(() => {
    if (profile) loadFeed();
  }, [profile]);

  // Realtime listener for new matches
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('matches-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'matches',
          filter: `user_a_id=eq.${user.id}`,
        },
        async (payload) => {
          const matchedUserId = payload.new.user_b_id;
          const { data: matchedProfile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('user_id', matchedUserId)
            .single();
          setMatchedUser(matchedProfile?.full_name || 'alguien');
          setShowMatch(true);
          setTimeout(() => setShowMatch(false), 3000);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'matches',
          filter: `user_b_id=eq.${user.id}`,
        },
        async (payload) => {
          const matchedUserId = payload.new.user_a_id;
          const { data: matchedProfile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('user_id', matchedUserId)
            .single();
          setMatchedUser(matchedProfile?.full_name || 'alguien');
          setShowMatch(true);
          setTimeout(() => setShowMatch(false), 3000);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const loadFeed = async () => {
    if (!user || !profile) return;

    const { data: swiped } = await supabase
      .from('swipes')
      .select('target_id')
      .eq('from_user_id', user.id);
    const swipedIds = (swiped || []).map(s => s.target_id);

    let feedItems: FeedItem[] = [];

    if (profile.role === 'builder') {
      const { data: ideas } = await supabase
        .from('ideas')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(20);

      if (ideas && ideas.length > 0) {
        const founderIds = [...new Set(ideas.map(i => i.founder_user_id))];
        const { data: founders } = await supabase
          .from('profiles')
          .select('*')
          .in('user_id', founderIds);

        feedItems = ideas
          .filter(idea => !swipedIds.includes(idea.id) && idea.founder_user_id !== user.id)
          .map(idea => {
            const founder = founders?.find(f => f.user_id === idea.founder_user_id);
            return {
              type: 'idea' as const,
              ...idea,
              founder,
              compatibilityScore: calculateScore(profile, founder || null, idea)
            };
          });
      }
    } else {
      const { data: builders } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'builder')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(20);

      if (builders) {
        feedItems = builders
          .filter(b => !swipedIds.includes(b.user_id) && b.user_id !== user.id)
          .map(builder => ({
            type: 'profile' as const,
            ...builder,
            compatibilityScore: calculateScore(profile, builder, undefined)
          }));
      }
    }

    feedItems.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
    setItems(feedItems);
    setLoading(false);
  };

  const handleSwipe = async (action: 'pass' | 'like' | 'superlike') => {
    const item = items[currentIndex];
    if (!item || !user || !profile) return;

    setSwipeDirection(action === 'pass' ? 'left' : 'right');

    const targetId = item.type === 'idea' ? item.id : item.user_id;

    // Insert swipe - the database trigger handles match creation
    await supabase.from('swipes').insert({
      from_user_id: user.id,
      target_type: item.type,
      target_id: targetId,
      action
    });

    setTimeout(() => {
      setSwipeDirection(null);
      setCurrentIndex(prev => prev + 1);
    }, 400);
  };

  const currentItem = items[currentIndex];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!currentItem) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6">
        <div className="w-24 h-24 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center mb-6">
          <Sparkles className="w-12 h-12 text-primary-500" />
        </div>
        <h2 className="text-2xl font-bold mb-2 text-neutral-900">No hay mas perfiles</h2>
        <p className="text-neutral-500 max-w-xs">Vuelve mas tarde para descubrir nuevas conexiones increibles</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden">
      {/* Match overlay */}
      {showMatch && (
        <div className="fixed inset-0 bg-gradient-to-b from-primary-500 via-primary-600 to-primary-700 flex items-center justify-center z-50 animate-pulse">
          <div className="text-white text-center">
            <Heart className="w-24 h-24 mx-auto mb-6 animate-bounce" fill="white" />
            <h2 className="text-5xl font-bold mb-3">Es un Match!</h2>
            <p className="text-xl opacity-90">Tu y {matchedUser} quieren conectar</p>
          </div>
        </div>
      )}

      {/* Card */}
      <div className="relative w-full max-w-sm flex-1 flex items-center justify-center">

        {/* Main card */}
        <div
          className={`w-full bg-white rounded-2xl overflow-hidden transition-all duration-500 ease-out ${
            swipeDirection === 'left' ? '-translate-x-[150%] -rotate-12 opacity-0' :
            swipeDirection === 'right' ? 'translate-x-[150%] rotate-12 opacity-0' : ''
          }`}
          style={{ 
            boxShadow: '0 10px 40px -10px rgba(0,0,0,0.2), 0 4px 20px -5px rgba(0,0,0,0.1)',
            minHeight: '420px'
          }}
        >
          <div className="relative h-28 bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700 p-5">
            <div className="absolute -bottom-10 left-5">
              <div className="w-20 h-20 rounded-2xl bg-white shadow-lg flex items-center justify-center text-3xl font-bold text-primary-600 border-4 border-white">
                {(currentItem.type === 'idea' ? currentItem.founder?.full_name?.[0] : currentItem.full_name?.[0]) || '?'}
              </div>
            </div>
            <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1">
              <span className="text-white font-bold text-lg">{currentItem.compatibilityScore}%</span>
              <span className="text-white/80 text-xs">match</span>
            </div>
          </div>

          <div className="pt-14 px-5 pb-5">
            <h3 className="text-2xl font-bold text-neutral-900 mb-1">
              {currentItem.type === 'idea' ? currentItem.title : currentItem.full_name}
            </h3>
            <p className="text-sm text-neutral-500 mb-4">
              {currentItem.type === 'idea' ? `Por ${currentItem.founder?.full_name || 'Anonimo'}` : currentItem.role}
            </p>

            {currentItem.type === 'idea' ? (
              <div className="space-y-4">
                <div className="bg-neutral-50 rounded-xl p-4">
                  <h4 className="font-semibold text-xs text-neutral-400 uppercase tracking-wider mb-2">Problema</h4>
                  <p className="text-neutral-700 text-sm line-clamp-2">{currentItem.problem || 'Sin descripcion'}</p>
                </div>
                <div className="bg-neutral-50 rounded-xl p-4">
                  <h4 className="font-semibold text-xs text-neutral-400 uppercase tracking-wider mb-2">Solucion</h4>
                  <p className="text-neutral-700 text-sm line-clamp-2">{currentItem.solution || 'Sin descripcion'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-4 py-2 bg-primary-50 text-primary-600 rounded-full text-sm font-medium">{currentItem.stage}</span>
                  {currentItem.equity_range && (
                    <span className="px-4 py-2 bg-success/10 text-success rounded-full text-sm font-medium">{currentItem.equity_range}</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-neutral-600 line-clamp-3">{currentItem.bio || 'Sin bio disponible'}</p>
                <div>
                  <h4 className="font-semibold text-xs text-neutral-400 uppercase tracking-wider mb-2">Habilidades</h4>
                  <div className="flex flex-wrap gap-2">
                    {(currentItem.skills || []).slice(0, 5).map(skill => (
                      <span key={skill} className="px-3 py-1.5 bg-neutral-100 text-neutral-700 rounded-full text-sm font-medium">{skill}</span>
                    ))}
                  </div>
                </div>
                {currentItem.industries && currentItem.industries.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-xs text-neutral-400 uppercase tracking-wider mb-2">Industrias</h4>
                    <div className="flex flex-wrap gap-2">
                      {currentItem.industries.slice(0, 3).map(ind => (
                        <span key={ind} className="px-3 py-1.5 bg-primary-50 text-primary-600 rounded-full text-sm font-medium">{ind}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-center gap-5 mt-8">
        <button
          onClick={() => handleSwipe('pass')}
          className="w-16 h-16 rounded-full bg-white flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 group"
          style={{ boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)' }}
        >
          <X className="w-8 h-8 text-error group-hover:scale-110 transition-transform" strokeWidth={3} />
        </button>
        <button
          onClick={() => handleSwipe('superlike')}
          className="w-12 h-12 rounded-full bg-white flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 group"
          style={{ boxShadow: '0 4px 15px rgba(245, 158, 11, 0.3)' }}
        >
          <Star className="w-6 h-6 text-warning group-hover:scale-110 transition-transform" fill="currentColor" />
        </button>
        <button
          onClick={() => handleSwipe('like')}
          className="w-16 h-16 rounded-full bg-gradient-to-r from-success to-emerald-400 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 group"
          style={{ boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)' }}
        >
          <Heart className="w-8 h-8 text-white group-hover:scale-110 transition-transform" fill="white" strokeWidth={0} />
        </button>
      </div>

      <div className="mt-4 flex items-center gap-1">
        {items.slice(currentIndex, currentIndex + 5).map((_, i) => (
          <div key={i} className={`h-1 rounded-full transition-all ${i === 0 ? 'w-6 bg-primary-500' : 'w-2 bg-neutral-200'}`} />
        ))}
      </div>
    </div>
  );
}
