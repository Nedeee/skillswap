import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const response = await api.post('/auth/login', { email, password });
            localStorage.setItem('token', response.data.token);
            navigate('/');
        } catch (err) {
            console.error(err);
            setError('Date de conectare incorecte. Te rugăm să încerci din nou.');
        }
    };

    return (
        <div className="max-w-md mx-auto mt-16 glass-card p-8 rounded-xl border-purple-500/30 shadow-[0_4px_30px_rgba(139,92,246,0.2)] relative z-10">
            <h2 className="text-3xl font-bold text-center mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Intră în cont</h2>

            {error && (
                <div className="bg-red-900/40 border border-red-500/50 text-red-300 p-3 rounded-lg mb-6 text-sm text-center backdrop-blur-sm">
                    {error}
                </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
                <div>
                    <label className="block text-gray-300 text-sm font-bold mb-2">Email</label>
                    <input
                        type="email"
                        className="w-full px-4 py-3 bg-gray-900/60 border border-purple-500/30 text-white placeholder-gray-500 rounded-lg focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
                <div>
                    <label className="block text-gray-300 text-sm font-bold mb-2">Parolă</label>
                    <input
                        type="password"
                        className="w-full px-4 py-3 bg-gray-900/60 border border-purple-500/30 text-white placeholder-gray-500 rounded-lg focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-3 px-4 rounded-lg hover:from-blue-500 hover:to-purple-500 transition duration-300 shadow-[0_0_15px_rgba(139,92,246,0.4)]"
                >
                    Autentificare
                </button>
            </form>
            <p className="mt-6 text-center text-sm text-gray-400">
                Nu ai cont? <Link to="/register" className="text-blue-400 hover:text-blue-300 hover:underline transition">Înregistrează-te aici</Link>
            </p>
        </div>
    );
}