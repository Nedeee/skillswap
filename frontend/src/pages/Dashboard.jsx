import { useState, useEffect, useMemo, useRef } from 'react';
import { Search, MessageCircle, X, Send } from 'lucide-react';
import api from '../api';

export default function Dashboard() {
    const [profile, setProfile] = useState(null);
    const [allSkills, setAllSkills] = useState([]);
    const [mySessions, setMySessions] = useState([]);

    const [isCreating, setIsCreating] = useState(false);
    const [newSkillName, setNewSkillName] = useState('');
    const [newSkillCategory, setNewSkillCategory] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    const [reviewModal, setReviewModal] = useState({ isOpen: false, sessionId: null });
    const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });

    const [chatModal, setChatModal] = useState({ isOpen: false, sessionId: null, otherUser: '' });
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef(null);

    const loadData = async () => {
        try {
            const profileRes = await api.get('/users/me');
            setProfile(profileRes.data);
            const skillsRes = await api.get('/skills');
            setAllSkills(skillsRes.data);
            const sessionsRes = await api.get('/sessions');
            setMySessions(sessionsRes.data);
        } catch (error) {
            console.error("Eroare:", error);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadData();
    }, []);


    const loadMessages = async (sessionId) => {
        try {
            const res = await api.get(`/chat/${sessionId}`);
            setMessages(res.data);
        } catch (error) {
            console.error("Eroare la încărcarea mesajelor", error);
        }
    };

    const openChat = (session) => {
        const isMentor = session.mentorName === profile.username;
        const other = isMentor ? session.initiatorName : session.mentorName;
        setChatModal({ isOpen: true, sessionId: session.id, otherUser: other });
        loadMessages(session.id);
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;
        try {
            await api.post(`/chat/${chatModal.sessionId}`, { message: newMessage });
            setNewMessage('');
            loadMessages(chatModal.sessionId); // Reîncărcăm imediat după trimitere
        } catch (error) {
            console.error("Eroare la trimitere", error);
        }
    };

    // Auto-scroll la ultimul mesaj
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Polling (Actualizare live a chat-ului la fiecare 3 secunde cât e deschis)
    useEffect(() => {
        let interval;
        if (chatModal.isOpen && chatModal.sessionId) {
            interval = setInterval(() => {
                loadMessages(chatModal.sessionId);
            }, 3000);
        }
        return () => clearInterval(interval);
    }, [chatModal.isOpen, chatModal.sessionId]);


    // Funcții Sesiuni & Skill-uri
    const handleAddTeach = async (skillId) => { await api.post(`/users/me/teach/${skillId}`); loadData(); };
    const handleAddLearn = async (skillId) => { await api.post(`/users/me/learn/${skillId}`); loadData(); };

    const handleCreateNewSkill = async (e) => {
        e.preventDefault();
        await api.post('/skills', { name: newSkillName, category: newSkillCategory });
        setNewSkillName(''); setNewSkillCategory(''); setIsCreating(false); loadData();
    };

    const handleSessionAction = async (sessionId, action) => {
        try {
            await api.put(`/sessions/${sessionId}/${action}`);
            loadData();
        } catch (error) {
            console.error("Eroare:", error);
            alert("A apărut o eroare la procesarea sesiunii.");
        }
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        try {
            await api.post('/reviews', {
                sessionId: reviewModal.sessionId,
                rating: parseInt(reviewData.rating),
                comment: reviewData.comment
            });
            alert('Recenzie trimisă cu succes!');
            setReviewModal({ isOpen: false, sessionId: null });
            setReviewData({ rating: 5, comment: '' });
            loadData();
        } catch (error) {
            alert(error.response?.data || "Eroare la trimiterea recenziei.");
        }
    };

    const displayedSkills = useMemo(() => {
        const sorted = [...allSkills].reverse();
        if (!searchQuery.trim()) return sorted.slice(0, 6);
        return sorted.filter(skill =>
            skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            skill.category.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [allSkills, searchQuery]);


    if (!profile) return <div className="text-center mt-20 text-purple-300 font-bold text-xl animate-pulse">Se încarcă Universul...</div>;

    return (
        <div className="max-w-6xl mx-auto mt-8 grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">

            {/* Coloana Stanga */}
            <div className="md:col-span-1 space-y-6">

                {/* Profil Card */}
                {/* Secțiunea Ce Predau */}
                <h3 className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">Ce Predau</h3>
                <ul className="space-y-2">
                    {profile.skillsToTeach.map(s => (
                        <li key={s.id} className="bg-green-900/20 border border-green-500/30 text-green-300 px-3 py-2 rounded-lg text-sm flex justify-between items-center">
                            {s.name}
                            <button onClick={() => api.delete(`/users/me/teach/${s.id}`).then(loadData)} className="text-red-400 hover:text-red-200">✕</button>
                        </li>
                    ))}
                </ul>

                {/* Secțiunea Ce vreau să Învăț */}
                <h3 className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">Ce vreau să Învăț</h3>
                <ul className="space-y-2">
                    {profile.skillsToLearn.map(s => (
                        <li key={s.id} className="bg-blue-900/20 border border-blue-500/30 text-blue-300 px-3 py-3 rounded-lg text-sm flex justify-between items-center">
                            <span className="font-bold">{s.name}</span>
                            <div className="flex items-center gap-2">
                                <button onClick={() => window.location.href = `/mentors/${s.id}`} className="bg-blue-600 text-white px-2 py-1 rounded text-xs">Mentor</button>
                                <button onClick={() => api.delete(`/users/me/learn/${s.id}`).then(loadData)} className="text-red-400 hover:text-red-200">✕</button>
                            </div>
                        </li>
                    ))}
                </ul>

                {/* Sesiuni Card */}
                <div className="glass-card p-6 rounded-xl border-purple-500/20 shadow-[0_4px_30px_rgba(139,92,246,0.1)]">
                    <h2 className="text-xl font-bold mb-4 text-purple-300">Sesiunile Mele</h2>
                    {mySessions.length === 0 ? <p className="text-sm text-gray-400">Nu ai sesiuni active în galaxie.</p> : (
                        <div className="space-y-4">
                            {mySessions.map(session => {
                                const isMentor = session.mentorName === profile.username;
                                return (
                                    <div key={session.id} className="bg-gray-900/50 border border-purple-500/20 p-4 rounded-xl text-sm shadow-md backdrop-blur-md">
                                        <div className="flex justify-between mb-3">
                                            <span className="font-bold text-blue-300 text-base">{session.skillName}</span>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                                session.status === 'PENDING' ? 'bg-yellow-900/40 text-yellow-300 border-yellow-500/30' :
                                                    session.status === 'ACCEPTED' ? 'bg-green-900/40 text-green-300 border-green-500/30' : 'bg-gray-800 text-gray-400 border-gray-600'
                                            }`}>{session.status}</span>
                                        </div>

                                        <div className="space-y-1.5 text-gray-300 mb-4">
                                            <p>👤 {isMentor ? `Elev: ${session.initiatorName}` : `Mentor: ${session.mentorName}`}</p>
                                            <p>📅 {new Date(session.scheduledAt).toLocaleString('ro-RO', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                                            <p className="flex items-center">
                                                📍 {session.locationOrLink.startsWith('http') ? (
                                                <a href={session.locationOrLink} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 underline drop-shadow-[0_0_5px_rgba(96,165,250,0.5)]">Deschide Link Sesiune</a>
                                            ) : session.locationOrLink}
                                            </p>
                                        </div>


                                        <button
                                            onClick={() => openChat(session)}
                                            className="w-full flex justify-center items-center bg-blue-900/30 hover:bg-blue-800/50 text-blue-300 py-1.5 rounded-lg border border-blue-500/30 font-bold transition mb-3"
                                        >
                                            <MessageCircle className="w-4 h-4 mr-2" /> Comunicații
                                        </button>

                                        <div className="flex gap-2 border-t border-purple-500/20 pt-3 mt-2">
                                            {isMentor && session.status === 'PENDING' && (
                                                <>
                                                    <button onClick={() => handleSessionAction(session.id, 'accept')} className="flex-1 bg-green-600/80 hover:bg-green-500 text-white py-1.5 rounded-lg font-bold border border-green-400/50 transition">Acceptă</button>
                                                    <button onClick={() => handleSessionAction(session.id, 'reject')} className="flex-1 bg-red-600/80 hover:bg-red-500 text-white py-1.5 rounded-lg font-bold border border-red-400/50 transition">Respinge</button>
                                                </>
                                            )}
                                            {isMentor && session.status === 'ACCEPTED' && (
                                                <button onClick={() => handleSessionAction(session.id, 'complete')} className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-1.5 rounded-lg font-bold shadow-[0_0_10px_rgba(139,92,246,0.3)] hover:shadow-[0_0_15px_rgba(139,92,246,0.6)] border border-purple-400/50 transition">Marchează Completă</button>
                                            )}
                                        </div>

                                        {!isMentor && session.status === 'COMPLETED' && (
                                            <button
                                                onClick={() => setReviewModal({ isOpen: true, sessionId: session.id })}
                                                className="mt-3 w-full bg-gradient-to-r from-yellow-600 to-orange-600 text-white py-1.5 rounded-lg font-bold shadow-[0_0_10px_rgba(234,179,8,0.3)] hover:scale-[1.02] transition border border-yellow-500/50"
                                            >
                                                ⭐ Evaluează Mentorul
                                            </button>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Coloana Dreapta: Skill-uri & Search (Păstrată perfect cum era) */}
            <div className="md:col-span-2">
                <div className="glass-card p-6 rounded-xl border-purple-500/20 mb-6 flex justify-between items-center shadow-[0_4px_30px_rgba(139,92,246,0.1)]">
                    <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-purple-300">Explorează Skill-uri</h2>
                    <button onClick={() => setIsCreating(!isCreating)} className="bg-purple-600/80 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-bold border border-purple-400/50 shadow-[0_0_10px_rgba(168,85,247,0.4)] transition">
                        {isCreating ? "Anulează" : "+ Adaugă Materie Nouă"}
                    </button>
                </div>

                {isCreating && (
                    <form onSubmit={handleCreateNewSkill} className="glass-card p-6 rounded-xl border-purple-500/40 mb-6 bg-purple-900/10">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                            <input type="text" required placeholder="Nume Skill" className="p-3 bg-gray-900/60 border border-purple-500/30 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition" value={newSkillName} onChange={e => setNewSkillName(e.target.value)} />
                            <input type="text" required placeholder="Categorie (ex: IT, Artă)" className="p-3 bg-gray-900/60 border border-purple-500/30 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition" value={newSkillCategory} onChange={e => setNewSkillCategory(e.target.value)} />
                        </div>
                        <button type="submit" className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-2.5 rounded-lg shadow-[0_0_15px_rgba(139,92,246,0.5)] font-bold hover:scale-105 transition-transform">Salvează Materia</button>
                    </form>
                )}

                <div className="relative mb-6">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-purple-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Caută o materie sau o categorie (ex: Java, Design)..."
                        className="w-full pl-12 pr-4 py-3 bg-gray-900/60 border border-purple-500/30 text-white placeholder-gray-400 rounded-xl focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition shadow-[0_0_15px_rgba(139,92,246,0.1)] backdrop-blur-md"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="glass-card p-6 rounded-xl border-purple-500/20 shadow-[0_4px_30px_rgba(139,92,246,0.1)]">
                    {displayedSkills.length === 0 ? (
                        <p className="text-gray-400 text-center py-4">Nu am găsit nicio materie pentru "{searchQuery}". O poți adăuga tu!</p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            {displayedSkills.map(skill => (
                                <div key={skill.id} className="bg-gray-900/40 border border-purple-500/20 p-5 rounded-xl hover:bg-gray-800/60 hover:border-purple-500/40 transition duration-300 group">
                                    <h4 className="font-bold text-lg text-gray-100 group-hover:text-blue-300 transition-colors">{skill.name}</h4>
                                    <p className="text-xs text-purple-400 mb-5 uppercase tracking-wider">{skill.category}</p>
                                    <div className="flex space-x-3">
                                        <button onClick={() => handleAddLearn(skill.id)} className="flex-1 bg-blue-900/30 hover:bg-blue-800/60 text-blue-300 border border-blue-500/40 py-2.5 rounded-lg text-sm font-bold transition shadow-[0_0_8px_rgba(59,130,246,0.15)] hover:shadow-[0_0_12px_rgba(59,130,246,0.3)]">Vreau să Învăț</button>
                                        <button onClick={() => handleAddTeach(skill.id)} className="flex-1 bg-green-900/30 hover:bg-green-800/60 text-green-300 border border-green-500/40 py-2.5 rounded-lg text-sm font-bold transition shadow-[0_0_8px_rgba(34,197,94,0.15)] hover:shadow-[0_0_12px_rgba(34,197,94,0.3)]">Pot Preda</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Review */}
            {reviewModal.isOpen && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50">
                    <div className="glass-card rounded-2xl p-8 max-w-md w-full relative border-yellow-500/40 shadow-[0_0_40px_rgba(234,179,8,0.2)]">
                        <button onClick={() => setReviewModal({ isOpen: false, sessionId: null })} className="absolute top-4 right-4 text-gray-400 hover:text-white transition">
                            <X className="w-6 h-6" />
                        </button>
                        <h3 className="text-2xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">
                            Cum a fost sesiunea?
                        </h3>
                        <form onSubmit={handleSubmitReview} className="space-y-5">
                            <div>
                                <label className="block text-sm font-bold text-gray-300 mb-2">Nota (1 - 5 stele) ⭐</label>
                                <input type="number" min="1" max="5" required className="w-full px-4 py-3 bg-gray-900/60 border border-yellow-500/30 text-white rounded-lg focus:outline-none focus:border-yellow-400 transition" value={reviewData.rating} onChange={e => setReviewData({...reviewData, rating: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-300 mb-2">Comentariu (opțional)</label>
                                <textarea rows="3" placeholder="Scrie câteva cuvinte despre experiență..." className="w-full px-4 py-3 bg-gray-900/60 border border-yellow-500/30 text-white rounded-lg focus:outline-none focus:border-yellow-400 transition" value={reviewData.comment} onChange={e => setReviewData({...reviewData, comment: e.target.value})}></textarea>
                            </div>
                            <button type="submit" className="w-full bg-gradient-to-r from-yellow-500 to-orange-600 text-white font-bold py-3 rounded-lg mt-6 shadow-[0_0_15px_rgba(234,179,8,0.4)] hover:scale-[1.02] transition">
                                Trimite Recenzia
                            </button>
                        </form>
                    </div>
                </div>
            )}


            {chatModal.isOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="glass-card rounded-2xl flex flex-col max-w-lg w-full h-[600px] border-blue-500/40 shadow-[0_0_40px_rgba(59,130,246,0.2)] overflow-hidden">

                        {/* Chat Header */}
                        <div className="bg-gray-900/80 border-b border-blue-500/30 p-4 flex justify-between items-center backdrop-blur-md z-10">
                            <div className="flex items-center">
                                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse mr-3 shadow-[0_0_8px_rgba(74,222,128,0.8)]"></div>
                                <h3 className="text-lg font-bold text-blue-100">Transmisie securizată cu <span className="text-blue-400">{chatModal.otherUser}</span></h3>
                            </div>
                            <button onClick={() => setChatModal({ isOpen: false, sessionId: null, otherUser: '' })} className="text-gray-400 hover:text-white transition">
                                <X className="w-6 h-6" />
                            </button>
                        </div>


                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20">
                            {messages.length === 0 ? (
                                <div className="h-full flex items-center justify-center text-gray-500 italic text-sm">
                                    Niciun mesaj. Începe conversația!
                                </div>
                            ) : (
                                messages.map(msg => {
                                    const isMe = msg.senderName === profile.username;
                                    return (
                                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`max-w-[75%] p-3 rounded-2xl text-sm shadow-md backdrop-blur-sm ${
                                                isMe
                                                    ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white rounded-tr-sm border border-blue-400/30'
                                                    : 'bg-gray-800/80 text-gray-200 rounded-tl-sm border border-gray-600/50'
                                            }`}>
                                                <p>{msg.message}</p>
                                                <span className={`text-[10px] block mt-1 ${isMe ? 'text-blue-200 text-right' : 'text-gray-400 text-left'}`}>
                                                    {new Date(msg.sentAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                                </span>
                                            </div>
                                        </div>
                                    )
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>


                        <div className="p-4 bg-gray-900/80 border-t border-blue-500/30 backdrop-blur-md">
                            <form onSubmit={handleSendMessage} className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Scrie un mesaj..."
                                    className="flex-1 bg-black/50 border border-blue-500/30 text-white placeholder-gray-500 px-4 py-2.5 rounded-full focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                />
                                <button type="submit" disabled={!newMessage.trim()} className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-3 rounded-full hover:scale-105 transition disabled:opacity-50 disabled:hover:scale-100 shadow-[0_0_10px_rgba(59,130,246,0.3)]">
                                    <Send className="w-5 h-5 ml-0.5" />
                                </button>
                            </form>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
}