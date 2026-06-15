import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLocation } from 'react-router-dom';
import { Send, MessageSquare, ChevronRight } from 'lucide-react';

export default function MessagesPage() {
  const { user } = useAuth();
  const { conversations, messages, addMessage, getProfile, ensureConversation } = useData();
  const location = useLocation();
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const myConversations = conversations.filter(c => user && c.participants.includes(user.id));

  // Auto-open conversation when navigated from ProposalsPage
  useEffect(() => {
    if (!user) return;
    const state = location.state as { conversationId?: string; freelancerId?: string; jobId?: string } | null;
    if (!state) return;

    const openConv = async () => {
      if (state.conversationId) {
        setSelectedConvId(state.conversationId);
        return;
      }
      if (state.freelancerId && state.jobId) {
        setIsCreating(true);
        const conv = await ensureConversation(state.freelancerId, state.jobId);
        if (conv) setSelectedConvId(conv.id);
        setIsCreating(false);
      }
    };
    openConv();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state, user]);

  // Auto-select first conversation if none is selected and no nav state
  useEffect(() => {
    if (!selectedConvId && myConversations.length > 0 && !location.state) {
      setSelectedConvId(myConversations[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myConversations.length]);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedConvId]);

  if (!user) return null;

  const selectedConversation = myConversations.find(c => c.id === selectedConvId);
  const chatMessages = selectedConversation
    ? messages.filter(
        m =>
          m.jobId === selectedConversation.jobId &&
          selectedConversation.participants.includes(m.senderId) &&
          selectedConversation.participants.includes(m.receiverId)
      )
    : [];

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedConversation) return;
    const receiverId = selectedConversation.participants.find(p => p !== user.id) || '';
    await addMessage({
      id: `m${Date.now()}`,
      senderId: user.id,
      receiverId,
      jobId: selectedConversation.jobId,
      content: newMessage,
      timestamp: new Date().toISOString(),
      isRead: false,
    });
    setNewMessage('');
  };

  const otherParticipantOf = (conv: typeof myConversations[0]) =>
    getProfile(conv.participants.find(p => p !== user.id) || '');

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-4">
      {/* Conversation List */}
      <div className="w-80 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
          <MessageSquare size={18} className="text-blue-600" />
          <h2 className="text-lg font-bold text-gray-800">Chat</h2>
          <span className="ml-auto text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
            {myConversations.length}
          </span>
        </div>
        <div className="flex-1 overflow-y-auto">
          {isCreating && (
            <div className="p-4 text-center text-sm text-gray-400 animate-pulse">
              Membuka percakapan...
            </div>
          )}
          {myConversations.length === 0 && !isCreating ? (
            <div className="p-6 text-center text-gray-400 text-sm">
              <MessageSquare size={32} className="mx-auto mb-2 opacity-30" />
              Belum ada percakapan
            </div>
          ) : (
            myConversations.map(conv => {
              const other = otherParticipantOf(conv);
              const isSelected = selectedConvId === conv.id;
              return (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConvId(conv.id)}
                  className={`w-full text-left p-4 border-b border-gray-50 hover:bg-blue-50/50 transition-all flex items-center gap-3 ${
                    isSelected ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={other?.avatar}
                      alt=""
                      className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
                    />
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-white rounded-full" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold truncate ${isSelected ? 'text-blue-700' : 'text-gray-800'}`}>
                      {other?.fullName || 'Unknown'}
                    </p>
                    <p className="text-xs text-gray-400 truncate mt-0.5">{conv.lastMessage || 'Mulai percakapan...'}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    {conv.unreadCount > 0 && (
                      <span className="w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                        {conv.unreadCount}
                      </span>
                    )}
                    <ChevronRight size={14} className={isSelected ? 'text-blue-400' : 'text-gray-300'} />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
        {selectedConversation ? (
          <>
            {/* Header */}
            <div className="p-4 border-b border-gray-100 flex items-center gap-3 bg-gradient-to-r from-blue-50 to-indigo-50">
              {(() => {
                const other = otherParticipantOf(selectedConversation);
                return (
                  <>
                    <div className="relative">
                      <img src={other?.avatar} alt="" className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" />
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-white rounded-full" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-800">{other?.fullName}</p>
                      <p className="text-xs text-green-600 font-medium">Online</p>
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/30">
              {chatMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-2">
                  <MessageSquare size={40} className="opacity-20" />
                  <p className="text-sm">Belum ada pesan. Mulai percakapan!</p>
                </div>
              ) : (
                chatMessages.map(msg => {
                  const isMine = msg.senderId === user.id;
                  return (
                    <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[70%] px-4 py-2.5 rounded-2xl shadow-sm ${
                          isMine
                            ? 'bg-blue-600 text-white rounded-br-sm'
                            : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm'
                        }`}
                      >
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                        <p className={`text-xs mt-1 ${isMine ? 'text-blue-200' : 'text-gray-400'}`}>
                          {new Date(msg.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-gray-100 bg-white">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                  placeholder="Ketik pesan..."
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent bg-gray-50"
                />
                <button
                  onClick={handleSend}
                  disabled={!newMessage.trim()}
                  className="px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-1.5 font-medium text-sm"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-3">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center">
              <MessageSquare size={32} className="text-blue-300" />
            </div>
            <p className="text-sm font-medium">Pilih percakapan untuk mulai chat</p>
            <p className="text-xs text-gray-300">atau klik tombol Chat di halaman Proposals</p>
          </div>
        )}
      </div>
    </div>
  );
}
