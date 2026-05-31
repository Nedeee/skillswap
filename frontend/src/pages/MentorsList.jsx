import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { User, ArrowLeft, CalendarCheck, X, MapPin } from 'lucide-react';
import api from '../api';

export default function MentorsList() {
    const { skillId } = useParams();
    const navigate = useNavigate();
    const [mentors, setMentors] = useState([]);
    const [loading, setLoading] = useState(true);

    const [selectedMentor, setSelectedMentor] = useState(null);
    const [sessionData, setSessionData] = useState({
        scheduledAt: '',
        type: 'ONLINE',
        locationOrLink: ''
    });

    useEffect(() => {
        const fetchMentors = async () => {
            try {
                const response = await api.get(`/users/mentors/${skillId}`);
                setMentors(response.data);
            } catch (error) {
                console.error("Eroare", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMentors();
    }, [skillId]);

    const handleSubmitRequest = async (e) => {
        e.preventDefault();
        try {
            await api.post('/sessions', {
                mentorId: selectedMentor.id,
                skillId: skillId,
                scheduledAt: sessionData.scheduledAt,
                type: sessionData.type,
                locationOrLink: sessionData.locationOrLink
            });
            alert(`Cerere trimisă! 1 SkillCoin a fost reținut temporar.`);
            navigate('/');
        } catch (error) {
            alert(error.response?.data?.message || "Eroare! Verifică dacă ai suficiente monede.");
        }
    };

    return (
        <div className="max-w-4xl mx-auto mt-8 relative z-10">
            <div className="mb-6">
                <Link to="/" className="text-blue-400 hover:text-blue-300 hover:underline flex items-center w-fit font-medium transition">
                    <ArrowLeft className="w-4 h-4 mr-1" /> Înapoi la Dashboard
                </Link>
            </div>

            <h2 className="text-3xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Găsește un Mentor</h2>

            {loading ? (
                <div className="text-center py-10 text-purple-300 animate-pulse font-bold">Se scanează galaxia...</div>
            ) : mentors.length === 0 ? (
                <div className="bg-yellow-900/30 border border-yellow-500/30 text-yellow-300 p-6 rounded-xl text-center backdrop-blur-md">
                    Niciun mentor disponibil pentru această materie momentan.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {mentors.map(mentor => (
                        <div key={mentor.id} className="glass-card p-6 rounded-xl border-purple-500/30 flex flex-col md:flex-row items-center justify-between shadow-[0_4px_30px_rgba(139,92,246,0.1)] hover:border-purple-500/60 transition duration-300 group overflow-hidden">

                            <div className="flex items-center mb-4 md:mb-0 w-full">
                                <div className="bg-blue-900/40 p-3 rounded-full mr-4 border border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)] shrink-0">
                                    <User className="w-6 h-6 text-blue-300 group-hover:text-purple-300 transition" />
                                </div>
                                <div className="min-w-0">
                                    {/* Username-ul făcut clar apăsabil (albastru, subliniat) */}
                                    <Link to={`/profile/${mentor.id}`} className="font-bold text-xl text-blue-400 hover:text-blue-300 underline decoration-blue-500/50 hover:decoration-blue-300 underline-offset-4 transition cursor-pointer truncate block">
                                        {mentor.username}
                                    </Link>
                                    <div className="flex items-center text-sm text-gray-400 mt-1.5 truncate">
                                        <MapPin className="w-3.5 h-3.5 mr-1 text-purple-400 shrink-0" />
                                        <span className="truncate">{mentor.location || 'Locație necunoscută'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Butoanele cu shrink-0 și flex-wrap pentru a nu mai ieși din cadru */}
                            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0 mt-2 md:mt-0">
                                <Link to={`/profile/${mentor.id}`} className="flex-1 sm:flex-none text-center bg-gray-800/80 hover:bg-gray-700 text-gray-300 px-5 py-2.5 rounded-lg font-bold border border-gray-600 transition">
                                    Vezi Profil
                                </Link>
                                <button
                                    onClick={() => setSelectedMentor(mentor)}
                                    className="flex-1 sm:flex-none flex items-center justify-center bg-gradient-to-r from-blue-600 to-purple-600 text-white px-5 py-2.5 rounded-lg font-bold hover:scale-105 transition-transform shadow-[0_0_10px_rgba(139,92,246,0.4)]"
                                >
                                    <CalendarCheck className="w-4 h-4 mr-2" /> Cere Sesiune
                                </button>
                            </div>

                        </div>
                    ))}
                </div>
            )}


            {selectedMentor && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="glass-card rounded-2xl p-8 max-w-md w-full relative border-purple-500/40 shadow-[0_0_40px_rgba(139,92,246,0.3)]">
                        <button onClick={() => setSelectedMentor(null)} className="absolute top-4 right-4 text-gray-400 hover:text-white transition">
                            <X className="w-6 h-6" />
                        </button>

                        <h3 className="text-xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                            Programează cu {selectedMentor.username}
                        </h3>

                        <form onSubmit={handleSubmitRequest} className="space-y-5">
                            <div>
                                <label className="block text-sm font-bold text-gray-300 mb-2">Data și Ora</label>
                                <input type="datetime-local" required className="w-full px-4 py-3 bg-gray-900/60 border border-purple-500/30 text-white rounded-lg focus:outline-none focus:border-purple-400 transition [color-scheme:dark]" value={sessionData.scheduledAt} onChange={(e) => setSessionData({...sessionData, scheduledAt: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-300 mb-2">Tip Sesiune</label>
                                <select className="w-full px-4 py-3 bg-gray-900/60 border border-purple-500/30 text-white rounded-lg focus:outline-none focus:border-purple-400 transition" value={sessionData.type} onChange={(e) => setSessionData({...sessionData, type: e.target.value})}>
                                    <option value="ONLINE">Online</option>
                                    <option value="PHYSICAL">Fizic (Offline)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-300 mb-2">Link sau Locație</label>
                                <input type="text" required placeholder="ex: Google Meet / Cafenea X" className="w-full px-4 py-3 bg-gray-900/60 border border-purple-500/30 text-white placeholder-gray-500 rounded-lg focus:outline-none focus:border-purple-400 transition" value={sessionData.locationOrLink} onChange={(e) => setSessionData({...sessionData, locationOrLink: e.target.value})} />
                            </div>
                            <button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-3 rounded-lg mt-6 shadow-[0_0_15px_rgba(139,92,246,0.4)] hover:scale-[1.02] transition-transform">
                                Confirmă (-1 SC)
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}