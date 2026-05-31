import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Coins, LogOut, User } from 'lucide-react';
import api from '../api';

export default function Navbar() {
    const [profile, setProfile] = useState(null);
    const navigate = useNavigate();

    // Verificam daca exista token in localStorage pentru a stii daca e logat
    const token = localStorage.getItem('token');

    useEffect(() => {
        // Daca avem token, cerem profilul utilizatorului de la backend
        if (token) {
            api.get('/users/me')
                .then((response) => {
                    setProfile(response.data);
                })
                .catch((error) => {
                    console.error("Eroare la incarcarea profilului", error);
                });
        }
    }, [token]);

    const handleLogout = () => {
        // Stergem token-ul si datele, apoi il trimitem la login
        localStorage.removeItem('token');
        setProfile(null);
        navigate('/login');
    };

    return (
        <nav className="glass-card sticky top-0 z-50 border-b-0 border-purple-500/30">
            {/* Folosim clasa custom glass-card și o facem un pic mai transparentă (sticky top pentru fixare) */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">

                    {/* Logo-ul: Acum cu un gradient elegant Albastru -> Mov */}
                    <Link to="/" className="text-2xl font-extrabold tracking-tight">
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                            Skill
                        </span>
                        <span className="text-white">Swap</span>
                    </Link>

                    {/* Meniul din dreapta */}
                    <div className="flex items-center space-x-6">
                        {token ? (
                            // Sectiunea afisata cand utilizatorul ESTE logat
                            <>
                                {profile && (
                                    <>
                                        {/* Afisare SkillCoins */}
                                        <div className="flex items-center bg-blue-900/40 text-blue-300 px-3 py-1 rounded-full border border-blue-500/30 font-bold shadow-[0_0_10px_rgba(59,130,246,0.2)]">
                                            <Coins className="w-5 h-5 mr-1" />
                                            <span>{profile.skillCoins} SC</span>
                                        </div>

                                        {/* Afisare Nume Utilizator */}
                                        <div className="flex items-center text-gray-200 font-medium">
                                            <User className="w-5 h-5 mr-1 text-purple-400" />
                                            {profile.username}
                                        </div>
                                    </>
                                )}

                                {/* Buton de Logout */}
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center text-red-400 hover:text-red-300 font-medium transition duration-150"
                                >
                                    <LogOut className="w-5 h-5 mr-1" />
                                    Ieșire
                                </button>
                            </>
                        ) : (
                            // Sectiunea afisata cand utilizatorul NU ESTE logat
                            <>
                                <Link to="/login" className="text-gray-300 hover:text-purple-400 font-medium transition">
                                    Autentificare
                                </Link>
                                <Link to="/register" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-5 py-2 rounded-md hover:from-blue-500 hover:to-purple-500 font-medium transition shadow-[0_0_15px_rgba(139,92,246,0.4)]">
                                    Creează Cont
                                </Link>
                            </>
                        )}
                    </div>

                </div>
            </div>
        </nav>
    );
}