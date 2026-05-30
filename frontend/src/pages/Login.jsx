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
            // Apelam endpoint-ul de login din Spring Boot
            const response = await api.post('/auth/login', { email, password });

            // Salvam token-ul JWT primit in memoria browser-ului
            localStorage.setItem('token', response.data.token);

            // Redirectionam utilizatorul pe pagina principala
            navigate('/');
        } catch (err) {
            setError('Date de conectare incorecte. Te rugam sa incerci din nou.');
        }
    };

    return (
        <div className="max-w-md mx-auto mt-16 bg-white p-8 border border-gray-200 rounded-lg shadow-sm">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Intră în cont</h2>

            {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm text-center">
                    {error}
                </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
                    <input
                        type="email"
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Parolă</label>
                    <input
                        type="password"
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                <button
                    type="submit"
                    className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded hover:bg-blue-700 transition duration-200"
                >
                    Autentificare
                </button>
            </form>

            <p className="mt-4 text-center text-sm text-gray-600">
                Nu ai cont? <Link to="/register" className="text-blue-600 hover:underline">Înregistrează-te aici</Link>
            </p>
        </div>
    );
}