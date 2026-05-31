import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Star, CalendarCheck, X, MapPin } from 'lucide-react';
import api from '../api';

export default function PublicProfile() {
    const { userId } = useParams();
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    const [bookingModal, setBookingModal] = useState({ isOpen: false, skillId: null, skillName: '' });
    const [sessionData, setSessionData] = useState({ scheduledAt: '', type: 'ONLINE', locationOrLink: '' });

    useEffect(() => {
        const fetchProfileData = async () => {
            try {
                const profileRes = await api.get(`/users/${userId}`);
                setProfile(profileRes.data);

                const reviewsRes = await api.get(`/reviews/user/${userId}`);
                setReviews(reviewsRes.data);
            } catch (error) {
                console.error("Eroare la încărcare:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfileData();
    }, [userId]);

    const handleBookSession = async (e) => {
        e.preventDefault();
        try {
            await api.post('/sessions', {
                mentorId: profile.id,
                skillId: bookingModal.skillId,
                scheduledAt: sessionData.scheduledAt,
                type: sessionData.type,
                locationOrLink: sessionData.locationOrLink
            });
            alert('Cerere trimisă cu succes! 1 SC a fost reținut.');
            navigate('/');
        } catch (error) {
            alert(error.response?.data?.message || "Eroare! Verifică dacă ai monede suficiente.");
        }
    };

    if (loading) return <div className="text-center mt-20 text-purple-300 font-bold text-xl animate-pulse">Se preiau datele din galaxie...</div>;
    if (!profile) return <div className="text-center mt-20 text-red-400 font-bold">Profilul este privat sau nu există.</div>;

    const averageRating = reviews.length > 0
        ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1)
        : 'N/A';

    return (
        <div className="max-w-5xl mx-auto mt-8 relative z-10">
            <div className="mb-6">
                <Link to="/" className="text-blue-400 hover:text-blue-300 hover:underline flex items-center w-fit font-medium transition">
                    <ArrowLeft className="w-4 h-4 mr-1" /> Înapoi
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                {/* Partea Stângă: Info User */}
                <div className="md:col-span-1 space-y-6">
                    <div className="glass-card p-6 rounded-xl border-purple-500/30 text-center shadow-[0_4px_30px_rgba(139,92,246,0.1)]">
                        <div className="w-24 h-24 mx-auto bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-[0_0_15px_rgba(139,92,246,0.5)] mb-4">
                            {profile.username.charAt(0).toUpperCase()}
                        </div>
                        <h2 className="text-2xl font-bold text-gray-100">{profile.username}</h2>

                        <div className="flex justify-center items-center mt-2 text-sm text-gray-400">
                            <MapPin className="w-4 h-4 mr-1 text-purple-400" /> {profile.location || 'Locație necunoscută'}
                        </div>

                        <div className="flex items-center justify-center mt-3 text-yellow-400 font-bold text-lg">
                            <Star className="w-5 h-5 mr-1 fill-yellow-400" />
                            {averageRating} <span className="text-sm text-gray-400 ml-1">({reviews.length} recenzii)</span>
                        </div>
                        <p className="text-sm text-gray-400 mt-2">{profile.completedSessionsCount} sesiuni predate completate</p>
                    </div>

                    {/* Ce predă */}
                    <div className="glass-card p-6 rounded-xl border-purple-500/20 shadow-[0_4px_30px_rgba(139,92,246,0.1)]">
                        <h3 className="text-lg font-bold mb-4 text-blue-300 border-b border-blue-500/20 pb-2">Materii predate</h3>
                        {profile.skillsToTeach.length === 0 ? (
                            <p className="text-sm text-gray-400">Nu predă nicio materie momentan.</p>
                        ) : (
                            <div className="space-y-3">
                                {profile.skillsToTeach.map(skill => (
                                    <div key={skill.id} className="bg-gray-900/50 p-3 rounded-lg border border-purple-500/20">
                                        <p className="font-bold text-gray-200">{skill.name}</p>
                                        <button
                                            onClick={() => setBookingModal({ isOpen: true, skillId: skill.id, skillName: skill.name })}
                                            className="mt-2 w-full flex items-center justify-center bg-green-600/80 hover:bg-green-500 text-white py-1.5 rounded-md text-sm font-bold transition border border-green-400/50"
                                        >
                                            <CalendarCheck className="w-4 h-4 mr-1" /> Cere Sesiune
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Partea Dreaptă: Recenzii */}
                <div className="md:col-span-2">
                    <div className="glass-card p-6 rounded-xl border-purple-500/20 shadow-[0_4px_30px_rgba(139,92,246,0.1)] h-full">
                        <h3 className="text-xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-purple-300 border-b border-purple-500/20 pb-3">
                            Recenzii primite
                        </h3>

                        {reviews.length === 0 ? (
                            <div className="text-center py-10 text-gray-500 italic">
                                Acest mentor nu are recenzii încă. Fii primul care învață de la el!
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {reviews.map((review, idx) => (
                                    <div key={idx} className="bg-gray-900/40 p-5 rounded-xl border border-purple-500/20 shadow-sm">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <span className="font-bold text-gray-200">{review.reviewerName}</span>
                                                <span className="text-xs text-gray-400 ml-2">pentru {review.skillName}</span>
                                            </div>
                                            <div className="flex text-yellow-400">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-yellow-400' : 'text-gray-600'}`} />
                                                ))}
                                            </div>
                                        </div>
                                        {review.comment && (
                                            <p className="text-gray-300 text-sm mt-2 italic">"{review.comment}"</p>
                                        )}
                                        <div className="text-[10px] text-gray-500 mt-3 text-right">
                                            {new Date(review.createdAt).toLocaleDateString('ro-RO')}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modalul de Cerere Sesiune */}
            {bookingModal.isOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="glass-card rounded-2xl p-8 max-w-md w-full relative border-purple-500/40 shadow-[0_0_40px_rgba(139,92,246,0.3)]">
                        <button onClick={() => setBookingModal({ isOpen: false, skillId: null, skillName: '' })} className="absolute top-4 right-4 text-gray-400 hover:text-white transition">
                            <X className="w-6 h-6" />
                        </button>

                        <h3 className="text-xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                            Cerere {bookingModal.skillName} cu {profile.username}
                        </h3>

                        <form onSubmit={handleBookSession} className="space-y-5">
                            <div>
                                <label className="block text-sm font-bold text-gray-300 mb-2">Data și Ora</label>
                                <input type="datetime-local" required className="w-full px-4 py-3 bg-gray-900/60 border border-purple-500/30 text-white rounded-lg focus:outline-none focus:border-purple-400 transition [color-scheme:dark]" value={sessionData.scheduledAt} onChange={(e) => setSessionData({...sessionData, scheduledAt: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-300 mb-2">Tip Sesiune</label>
                                <select className="w-full px-4 py-3 bg-gray-900/60 border border-purple-500/30 text-white rounded-lg focus:outline-none focus:border-purple-400 transition" value={sessionData.type} onChange={(e) => setSessionData({...sessionData, type: e.target.value})}>
                                    <option value="ONLINE">Online</option>
                                    <option value="OFFLINE">Fizic (Offline)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-300 mb-2">Link sau Locație</label>
                                <input type="text" required placeholder="ex: Google Meet / Cafenea" className="w-full px-4 py-3 bg-gray-900/60 border border-purple-500/30 text-white placeholder-gray-500 rounded-lg focus:outline-none focus:border-purple-400 transition" value={sessionData.locationOrLink} onChange={(e) => setSessionData({...sessionData, locationOrLink: e.target.value})} />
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