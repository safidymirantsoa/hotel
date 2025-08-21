import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';

function Chatbox() {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  // Charger historique
  useEffect(() => {
    const saved = localStorage.getItem('chat_history');
    if (saved) {
      try { setMessages(JSON.parse(saved)); } catch {}
    }
  }, []);

  // Sauvegarder historique
  useEffect(() => {
    localStorage.setItem('chat_history', JSON.stringify(messages));
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function pushMessage(msg) {
    setMessages(prev => [...prev, msg]);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const msg = message.trim();
    if (!msg || loading) return;

    const hotelId = localStorage.getItem('hotelId');
    if (!hotelId) {
      pushMessage({ sender: 'bot', content: 'hotelId manquant dans localStorage', format: 'text', ts: Date.now() });
      return;
    }

    pushMessage({ sender: 'user', content: msg, format: 'text', ts: Date.now() });
    setMessage('');
    setLoading(true);

    try {
      const res = await fetch(`http://localhost:5000/hotels/${hotelId}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json, text/html;q=0.9, text/plain;q=0.8'
        },
        body: JSON.stringify({
          message: msg,
          history: messages.slice(-20).map(m => ({ role: m.sender, content: m.content }))
        })
      });

      const raw = await res.text();
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      let data;
      if (ct.includes('application/json') || raw.trim().startsWith('{')) {
        try { data = JSON.parse(raw); } catch { data = { answer: 'JSON invalide', format: 'text' }; }
      } else {
        data = {
          answer: raw,
          format: ct.includes('html') || /<\/?[a-z][\s\S]*>/i.test(raw) ? 'html' : 'text'
        };
      }

      if (!res.ok) {
        pushMessage({ sender: 'bot', content: data.answer || `Erreur HTTP ${res.status}`, format: data.format || 'text', ts: Date.now() });
        return;
      }

      pushMessage({
        sender: 'bot',
        content: data.answer || 'Aucune réponse.',
        format: data.format === 'html' ? 'html' : 'text',
        ts: Date.now()
      });
    } catch (err) {
      pushMessage({ sender: 'bot', content: 'Erreur réseau: ' + (err.message || ''), format: 'text', ts: Date.now() });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const clearHistory = () => {
    if (window.confirm('Effacer la conversation ?')) {
      setMessages([]);
      localStorage.removeItem('chat_history');
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(messages, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'conversation_chatbot.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-warm-25 via-white to-primary-25">
      <Navbar />
      
      {/* Container principal ultra-aéré */}
      <div className="flex-grow flex flex-col items-center px-6 py-8" 
           style={{paddingTop: '80px', paddingBottom: '120px'}}>
        
        {/* Conteneur principal avec zone de discussion allongée */}
        <div className="w-full max-w-5xl mx-auto flex flex-col" style={{height: 'calc(100vh - 180px)'}}>
          
          {/* Header flottant et minimaliste - VERSION AFFINÉE */}
          <div className="bg-white/90 backdrop-blur-xl border border-gray-100/40 rounded-t-xl shadow-sm">
            <div className="px-6 py-3">
              <div className="flex items-center justify-between">
                {/* Info Assistant épurée */}
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-warm-500 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-gray-900">Assistant Virtuel</h3>
                  </div>
                </div>
                
                {/* Actions minimalistes */}
                <div className="flex items-center space-x-1">
                  <button 
                    onClick={exportJson} 
                    className="p-2 hover:bg-gray-100/50 rounded-lg transition-all duration-200 group"
                    title="Exporter"
                  >
                    <svg className="w-4 h-4 text-gray-400 group-hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </button>
                  
                  <button 
                    onClick={clearHistory} 
                    className="p-2 hover:bg-gray-100/50 rounded-lg transition-all duration-200 group"
                    title="Effacer"
                  >
                    <svg className="w-4 h-4 text-gray-400 group-hover:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Zone de messages ultra-spacieuse - ALLONGÉE DE 10% */}
          <div className="flex-grow overflow-y-auto bg-white border-l border-r border-gray-100/40" style={{minHeight: 'calc(100vh - 240px)'}}>
            <div className="px-5 space-y-9" style={{paddingTop: '32px', paddingBottom: '32px'}}>
              
              {messages.length === 0 ? (
                /* État vide ultra-minimaliste - Plus d'espace */
                <div className="text-center py-20">
                  <div className="mb-10">
                    <div className="w-28 h-28 bg-gradient-to-br from-primary-100 to-warm-100 rounded-3xl flex items-center justify-center mx-auto mb-10">
                      <svg className="w-14 h-14 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                    <h1 className="text-4xl font-light text-gray-800 mb-6">
                      Assistant Virtuel
                    </h1>
                    <p className="text-warm-600 max-w-xl mx-auto text-xl leading-relaxed">
                      Posez-moi toutes vos questions concernant l'hôtel
                    </p>
                  </div>
                  
                  {/* Suggestions ultra-spacées - Plus larges */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
                    <button 
                      onClick={() => setMessage("Quelles sont les chambres disponibles ?")}
                      className="p-8 bg-white/60 hover:bg-white/80 backdrop-blur-sm rounded-2xl text-left transition-all duration-300 border border-gray-200/30 hover:border-primary-300/50 hover:shadow-md group"
                    >
                      <div className="text-3xl mb-3">🏨</div>
                      <div className="text-primary-700 font-medium text-lg">Chambres disponibles</div>
                    </button>
                    
                    <button 
                      onClick={() => setMessage("Où se trouve l'hôtel ?")}
                      className="p-8 bg-white/60 hover:bg-white/80 backdrop-blur-sm rounded-2xl text-left transition-all duration-300 border border-gray-200/30 hover:border-warm-300/50 hover:shadow-md group"
                    >
                      <div className="text-3xl mb-3">📍</div>
                      <div className="text-warm-700 font-medium text-lg">Localisation</div>
                    </button>
                    
                    <button 
                      onClick={() => setMessage("Quels sont les prix ?")}
                      className="p-8 bg-white/60 hover:bg-white/80 backdrop-blur-sm rounded-2xl text-left transition-all duration-300 border border-gray-200/30 hover:border-luxury-300/50 hover:shadow-md group"
                    >
                      <div className="text-3xl mb-3">💰</div>
                      <div className="text-luxury-700 font-medium text-lg">Tarifs</div>
                    </button>
                    
                    <button 
                      onClick={() => setMessage("Comment faire une réservation ?")}
                      className="p-8 bg-white/60 hover:bg-white/80 backdrop-blur-sm rounded-2xl text-left transition-all duration-300 border border-gray-200/30 hover:border-accent-300/50 hover:shadow-md group"
                    >
                      <div className="text-3xl mb-3">📅</div>
                      <div className="text-accent-700 font-medium text-lg">Réservation</div>
                    </button>
                  </div>
                </div>
              ) : (
                /* Messages ultra-aérés - Plus d'espace */
                <>
                  {messages.map((m, i) => {
                    const isUser = m.sender === 'user';
                    return (
                      <div key={i} className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-10`}>
                        <div className={`flex items-start space-x-5 max-w-[75%] ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
                          {/* Avatar espacé */}
                          {!isUser && (
                            <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-warm-400 rounded-xl flex items-center justify-center flex-shrink-0">
                              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03-8-9-8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                              </svg>
                            </div>
                          )}
                          
                          <div className="flex flex-col space-y-3">
                            {/* Bulle ultra-moderne - Plus large */}
                            <div className={`rounded-2xl px-8 py-5 ${
                              isUser
                                ? 'bg-white text-gray-800 shadow-md border border-gray-200/60'
                                : 'bg-white/80 backdrop-blur-sm text-gray-800 shadow-sm border border-gray-200/40'
                            }`}>
                              {m.format === 'html'
                                ? <div className={`prose prose-base max-w-none ${isUser ? '' : ''}`} dangerouslySetInnerHTML={{ __html: m.content }} />
                                : <div className="leading-relaxed text-base">{m.content}</div>}
                            </div>
                            
                            {/* Timestamp discret */}
                            <div className={`text-sm text-warm-400 px-3 ${isUser ? 'text-right' : 'text-left'}`}>
                              {new Date(m.ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  
                  {/* Indicateur de frappe aéré - Plus grand */}
                  {loading && (
                    <div className="flex justify-start mb-10">
                      <div className="flex items-start space-x-5">
                        <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-warm-400 rounded-xl flex items-center justify-center flex-shrink-0">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03-8-9-8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                        </div>
                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl px-8 py-5 shadow-sm border border-gray-200/40">
                          <div className="flex space-x-3">
                            <div className="w-3 h-3 bg-warm-400 rounded-full animate-bounce"></div>
                            <div className="w-3 h-3 bg-warm-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                            <div className="w-3 h-3 bg-warm-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </>
              )}
            </div>
          </div>

          {/* Formulaire d'entrée encastré - Plus large */}
          <div className="bg-white/90 backdrop-blur-xl border border-gray-100/40 rounded-b-xl shadow-lg">
            <div className="p-5">
              <form onSubmit={handleSubmit} className="flex items-end space-x-4">
                {/* Zone de texte moderne - Plus large */}
                <div className="flex-1 relative">
                  <textarea
                    className="w-full px-5 py-4 bg-gray-50/60 border-0 rounded-xl focus:ring-2 focus:ring-primary-400 focus:bg-white/80 transition-all duration-300 resize-none placeholder:text-gray-500 text-gray-800 text-base"
                    rows={1}
                    style={{minHeight: '56px', maxHeight: '140px'}}
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Écrivez votre message..."
                    disabled={loading}
                  />
                </div>
                
                {/* Bouton d'envoi moderne - Plus grand */}
                <button
                  type="submit"
                  disabled={loading || !message.trim()}
                  className="w-14 h-14 bg-white hover:bg-primary-50 disabled:bg-gray-300 hover:text-gray-700 disabled:text-gray-500 border border-gray-300 hover:border-primary-400 rounded-xl transition-all duration-300 flex items-center justify-center shadow-md hover:shadow-lg disabled:shadow-sm hover:scale-105 disabled:scale-100"
                >
                  {loading ? (
                    <svg className="w-6 h-6 animate-spin" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  ) : (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Chatbox;