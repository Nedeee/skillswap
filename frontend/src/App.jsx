import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MentorsList from './pages/MentorsList';
import PublicProfile from './pages/PublicProfile';

function App() {
    const token = localStorage.getItem('token');

    return (
        <Router>
            {/* Div-ul acesta genereaza animatia cu stele din fundal */}
            <div className="galaxy-bg"></div>

            <div className="min-h-screen font-sans text-gray-100 flex flex-col">
                <Navbar />

                <main className="container mx-auto px-4 py-8 flex-grow">
                    <Routes>
                        <Route path="/" element={token ? <Dashboard /> : <Navigate to="/login" />} />
                        <Route path="/mentors/:skillId" element={token ? <MentorsList /> : <Navigate to="/login" />} />

                        {/* NOU: Ruta pentru Profilul Public */}
                        <Route path="/profile/:userId" element={token ? <PublicProfile /> : <Navigate to="/login" />} />

                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

export default App;