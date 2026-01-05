import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase, Message, Profile, Match } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { ArrowLeft, Send } from 'lucide-react';

export default function Chat() {
  const { matchId } = useParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [otherUser, setOtherUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (matchId) {
      loadChat();
      subscribeToMessages();
    }
  }, [matchId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadChat = async () => {
    if (!matchId || !user) return;

    // Get match and other user
    const { data: match } = await supabase
      .from('matches')
      .select('*')
      .eq('id', matchId)
      .maybeSingle();

    if (match) {
      const otherId = match.user_a_id === user.id ? match.user_b_id : match.user_a_id;
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', otherId)
        .maybeSingle();
      setOtherUser(profile);
    }

    // Load messages
    const { data: msgs } = await supabase
      .from('messages')
      .select('*')
      .eq('match_id', matchId)
      .order('created_at', { ascending: true });

    setMessages(msgs || []);
    setLoading(false);
  };

  const subscribeToMessages = () => {
    const channel = supabase
      .channel(`messages-${matchId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `match_id=eq.${matchId}`
      }, (payload) => {
        setMessages(prev => [...prev, payload.new as Message]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !matchId) return;

    const { error } = await supabase.from('messages').insert({
      match_id: matchId,
      sender_id: user.id,
      body: newMessage.trim()
    });

    if (!error) {
      setNewMessage('');
    }
  };

  return (
    <div className="flex flex-col h-full relative">
      {/* Header */}
      <div className="bg-white border-b border-neutral-200 p-4 flex items-center gap-4">
        <Link to="/app/matches" className="text-neutral-600 hover:text-neutral-900">
          <ArrowLeft size={24} />
        </Link>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white font-bold">
          {otherUser?.full_name?.[0] || '?'}
        </div>
        <div>
          <h2 className="font-semibold">{otherUser?.full_name || 'Usuario'}</h2>
          <p className="text-sm text-neutral-500">{otherUser?.role}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 pb-24 space-y-4 bg-neutral-50">
        {loading ? (
          <div className="text-center text-neutral-500">Cargando mensajes...</div>
        ) : messages.length === 0 ? (
          <div className="text-center text-neutral-500 mt-8">
            <p>Empieza la conversacion!</p>
          </div>
        ) : (
          messages.map(msg => {
            const isMine = msg.sender_id === user?.id;
            return (
              <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[70%] px-4 py-3 rounded-lg ${
                  isMine 
                    ? 'bg-primary-500 text-white rounded-br-none' 
                    : 'bg-white text-neutral-900 rounded-bl-none shadow-sm'
                }`}>
                  <p>{msg.body}</p>
                  <p className={`text-xs mt-1 ${isMine ? 'text-primary-100' : 'text-neutral-400'}`}>
                    {new Date(msg.created_at).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} className="fixed bottom-16 md:bottom-0 left-0 right-0 bg-white border-t border-neutral-200 p-4 flex gap-3 z-10">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Escribe un mensaje..."
          className="flex-1 px-4 py-3 border border-neutral-200 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        <button
          type="submit"
          disabled={!newMessage.trim()}
          className="w-12 h-12 bg-primary-500 text-white rounded-full flex items-center justify-center hover:bg-primary-600 transition disabled:opacity-50"
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}
