import { useState, useEffect } from 'react';
import api from '../api';

export default function Dashboard() {
    const [profile, setProfile] = useState(null);
    const [allSkills, setAllSkills] = useState([]);

    // Stari noi pentru formularul de creare skill
    const [isCreating, setIsCreating] = useState(false);
    const [newSkillName, setNewSkillName] = useState('');
    const [newSkillCategory, setNewSkillCategory] = useState('');

    const loadData = async () => {
        try {
            const profileRes = await api.get('/users/me');
            setProfile(profileRes.data);

            const skillsRes = await api.get('/skills');
            setAllSkills(skillsRes.data);
        } catch (error) {
            console.error("Eroare la incarcarea datelor:", error);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleAddTeach = async (skillId) => {
        try {
            await api.post(`/users/me/teach/${skillId}`);
            loadData();
        } catch (error) {
            console.error("Eroare la adaugare skill de predat", error);
        }
    };

    const handleAddLearn = async (skillId) => {
        try {
            await api.post(`/users/me/learn/${skillId}`);
            loadData();
        } catch (error) {
            console.error("Eroare la adaugare skill de invatat", error);
        }
    };

    // Functia NOUA pentru a crea un skill in baza de date globala
    const handleCreateNewSkill = async (e) => {
        e.preventDefault();
        try {
            // Apelam backend-ul pentru a crea skill-ul
            await api.post('/skills', {
                name: newSkillName,
                category: newSkillCategory
            });

            // Resetam formularul si il ascundem
            setNewSkillName('');
            setNewSkillCategory('');
            setIsCreating(false);

            // Reincarcam datele pentru a vedea noul skill in lista din dreapta
            loadData();
        } catch (error) {
            console.error("Eroare la crearea unui skill nou", error);
            alert("A aparut o eroare la crearea skill-ului. Poate exista deja?");
        }
    };

    if (!profile) {
        return <div className="text-center mt-20 text-xl text-gray-600">Se încarcă datele...</div>;
    }

    return (
        <div className="max-w-6xl mx-auto mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">

            {/* Coloana din Stanga: Profilul Meu */}
            <div className="md:col-span-1 bg-white p-6 rounded-lg shadow-sm border border-gray-200 h-fit">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Profilul Meu</h2>

                <div className="mb-6">
                    <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Skill-uri pe care le Predau</h3>
                    {profile.skillsToTeach.length === 0 ? (
                        <p className="text-gray-400 text-sm italic">Nu ai adăugat nimic încă.</p>
                    ) : (
                        <ul className="space-y-2">
                            {profile.skillsToTeach.map(skill => (
                                <li key={skill.id} className="bg-green-50 text-green-700 px-3 py-2 rounded border border-green-100 text-sm font-medium">
                                    {skill.name} <span className="text-xs text-green-500 float-right">{skill.category}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div>
                    <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Skill-uri pe care vreau să le Învăț</h3>
                    {profile.skillsToLearn.length === 0 ? (
                        <p className="text-gray-400 text-sm italic">Nu ai adăugat nimic încă.</p>
                    ) : (
                        <ul className="space-y-2">
                            {profile.skillsToLearn.map(skill => (
                                <li key={skill.id} className="bg-blue-50 text-blue-700 px-3 py-2 rounded border border-blue-100 text-sm font-medium">
                                    {skill.name} <span className="text-xs text-blue-400 float-right">{skill.category}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            {/* Coloana din Dreapta: Toate Skill-urile */}
            <div className="md:col-span-2">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-6 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-800">Explorează Skill-uri</h2>

                    {/* Butonul de adaugare skill nou */}
                    <button
                        onClick={() => setIsCreating(!isCreating)}
                        className="bg-gray-800 text-white px-4 py-2 rounded text-sm font-bold hover:bg-gray-700 transition"
                    >
                        {isCreating ? "Anulează" : "+ Adaugă Materie Nouă"}
                    </button>
                </div>

                {/* Formularul care apare doar cand dam click pe buton */}
                {isCreating && (
                    <form onSubmit={handleCreateNewSkill} className="bg-blue-50 p-6 rounded-lg border border-blue-100 mb-6 shadow-sm">
                        <h3 className="font-bold text-blue-800 mb-4">Propune un skill nou în platformă</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-sm font-bold text-blue-700 mb-1">Nume Skill</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="ex: Chitara Acustica"
                                    className="w-full px-3 py-2 border border-blue-200 rounded focus:outline-none focus:border-blue-500"
                                    value={newSkillName}
                                    onChange={(e) => setNewSkillName(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-blue-700 mb-1">Categorie</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="ex: Muzica"
                                    className="w-full px-3 py-2 border border-blue-200 rounded focus:outline-none focus:border-blue-500"
                                    value={newSkillCategory}
                                    onChange={(e) => setNewSkillCategory(e.target.value)}
                                />
                            </div>
                        </div>
                        <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded font-bold hover:bg-blue-700 transition">
                            Salvează Skill
                        </button>
                    </form>
                )}

                {/* Lista propriu-zisa de skill-uri */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    {allSkills.length === 0 ? (
                        <p className="text-gray-500">Nu există skill-uri adăugate în platformă momentan.</p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {allSkills.map(skill => (
                                <div key={skill.id} className="border border-gray-200 p-4 rounded-lg hover:shadow-md transition">
                                    <h4 className="font-bold text-gray-800">{skill.name}</h4>
                                    <p className="text-xs text-gray-500 mb-4">{skill.category}</p>

                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => handleAddLearn(skill.id)}
                                            className="flex-1 bg-blue-100 text-blue-700 py-1.5 rounded text-sm font-bold hover:bg-blue-200 transition"
                                        >
                                            Vreau să Învăț
                                        </button>
                                        <button
                                            onClick={() => handleAddTeach(skill.id)}
                                            className="flex-1 bg-green-100 text-green-700 py-1.5 rounded text-sm font-bold hover:bg-green-200 transition"
                                        >
                                            Pot Preda
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
}