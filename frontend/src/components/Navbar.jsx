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
        <nav className="bg-white shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">

                    {/* Logo-ul din stanga */}
                    <Link to="/" className="text-2xl font-extrabold text-blue-600 tracking-tight">
                        Skill<span className="text-gray-800">Swap</span>
                    </Link>

                    {/* Meniul din dreapta */}
                    <div className="flex items-center space-x-6">
                        {token ? (
                            // Sectiunea afisata cand utilizatorul ESTE logat
                            <>
                                {profile && (
                                    <>
                                        {/* Afisare SkillCoins */}
                                        <div className="flex items-center bg-yellow-50 text-yellow-600 px-3 py-1 rounded-full border border-yellow-200 font-bold shadow-sm">
                                            <Coins className="w-5 h-5 mr-1" />
                                            <span>{profile.skillCoins} SC</span>
                                        </div>

                                        {/* Afisare Nume Utilizator */}
                                        <div className="flex items-center text-gray-700 font-medium">
                                            <User className="w-5 h-5 mr-1 text-gray-500" />
                                            {profile.username}
                                        </div>
                                    </>
                                )}

                                {/* Buton de Logout */}
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center text-red-500 hover:text-red-700 font-medium transition duration-150"
                                >
                                    <LogOut className="w-5 h-5 mr-1" />
                                    Ieșire
                                </button>
                            </>
                        ) : (
                            // Sectiunea afisata cand utilizatorul NU ESTE logat
                            <>
                                <Link to="/login" className="text-gray-600 hover:text-blue-600 font-medium transition">
                                    Autentificare
                                </Link>
                                <Link to="/register" className="bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700 font-medium transition shadow-sm">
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