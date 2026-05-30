import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

function App() {
    // Declaram variabila token citind-o din memoria browserului
    const token = localStorage.getItem('token');

    return (
        <Router>
            <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">

                {/* Navbar-ul va fi vizibil pe orice pagina */}
                <Navbar />

                <main className="container mx-auto px-4 py-8">
                    <Routes>
                        {/* Daca avem token aratam Dashboard, daca nu, trimitem la Login */}
                        <Route path="/" element={token ? <Dashboard /> : <Navigate to="/login" />} />

                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        {/* Orice alta ruta invalida te intoarce pe pagina principala */}
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </main>

            </div>
        </Router>
    );
}

export default App;