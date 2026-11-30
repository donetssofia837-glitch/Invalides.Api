import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import PetTracker from './pages/PetTracker';
import Login from './pages/Login';
import Register from './pages/Register';
import { fetchPets, createPet, deletePet } from './api/api';

const INITIAL_DEMO_PETS = [
  {
    id: 'demo-dog',
    name: 'Рекс',
    category: 'Домашні',
    healthStatus: 'Здоровий',
    breed: 'Лабрадор-ретривер',
    age: 3,
    ageDisplay: '3 роки',
    diet: 'Сухий корм преміум класу',
    allergies: 'Немає',
    diseases: '',
    generalInfo: 'Активний та дружелюбний пес, любить тривалі прогулянки на свіжому повітрі та плавання. Вакцинація проведена за графіком.',
    cleanliness: 96,
    headerBg: 'bg-[#dbeafe]',
    metric1: '3.5 км (прогулянки)',
    metric2: '12 год/добу',
    image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'demo-fish',
    name: 'Немо',
    category: 'Риби',
    healthStatus: 'Здоровий',
    breed: 'Риба-клоун',
    age: 1,
    ageDisplay: '1 рік',
    diet: 'Спеціальний пластівчастий корм',
    allergies: 'Немає',
    diseases: '',
    generalInfo: 'Утримується в морському акваріумі об’ємом 120 л при стабільній температурі 26 °C. Регулярна заміна 20% води раз на тиждень.',
    cleanliness: 98,
    headerBg: 'bg-[#cffafe]',
    metric1: '26 °C',
    metric2: '',
    image: 'https://images.unsplash.com/photo-1524704654690-b56c05c78a00?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'demo-fox',
    name: 'Аліса',
    category: 'Екзотичні',
    healthStatus: 'Здоровий',
    breed: 'Руда лисиця (домашня)',
    age: 2,
    ageDisplay: '2 роки',
    diet: 'Натуральне харчування',
    allergies: 'Курка',
    diseases: '',
    generalInfo: 'Домашня лисиця з грайливим характером, мешкає у просторому вольєрі з укриттям. Потребує щоденної активності та розумових іграшок.',
    cleanliness: 94,
    headerBg: 'bg-[#fef3c7]',
    metric1: '2.4 км (прогулянки)',
    metric2: '',
    image: 'https://images.unsplash.com/photo-1516934024742-b461fba47600?auto=format&fit=crop&w=300&q=80',
  },
];

function PlaceholderPage({ title, description }) {
  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
      <h1 className="text-xl font-bold text-gray-900 mb-2">{title}</h1>
      <p className="text-sm text-gray-500">{description}</p>
    </div>
  );
}

export default function App() {
  const [pets, setPets] = useState(INITIAL_DEMO_PETS);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const loadPets = useCallback(async (search = '') => {
    setIsLoading(true);
    setApiError('');
    try {
      const data = await fetchPets(search);
      const q = search.trim().toLowerCase();
      const filteredDemo = q
        ? INITIAL_DEMO_PETS.filter((p) => p.name.toLowerCase().includes(q))
        : INITIAL_DEMO_PETS;

      setPets([...filteredDemo, ...(data || [])]);
    } catch {
      const q = search.trim().toLowerCase();
      setPets(
        q
          ? INITIAL_DEMO_PETS.filter((p) => p.name.toLowerCase().includes(q))
          : INITIAL_DEMO_PETS
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPets(searchQuery);
  }, [searchQuery, loadPets]);

  const handleAddPet = async (petData) => {
    const created = await createPet(petData);
    setPets((prev) => [...prev, created]);
    setIsAddModalOpen(false);
  };

  const handleDeletePet = async (id) => {
    // Якщо видаляється демо-картка — прибираємо її зі списку на екрані
    if (String(id).startsWith('demo-')) {
      setPets((prev) => prev.filter((p) => p.id !== id));
      return;
    }

    try {
      setApiError('');
      await deletePet(id);
      setPets((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setApiError(err.message);
    }
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          element={
            <MainLayout
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onOpenAddModal={() => {
                setIsDeleteMode(false);
                setIsAddModalOpen(true);
              }}
              isDeleteMode={isDeleteMode}
              onToggleDeleteMode={() => setIsDeleteMode((prev) => !prev)}
            />
          }
        >
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/dashboard"
            element={
              <Dashboard
                pets={pets}
                isLoading={isLoading}
                error={apiError}
                isDeleteMode={isDeleteMode}
                onDeletePet={handleDeletePet}
                isAddModalOpen={isAddModalOpen}
                onCloseAddModal={() => setIsAddModalOpen(false)}
                onAddPet={handleAddPet}
              />
            }
          />
<Route path="/tracker" element={<PetTracker pets={pets} />} />
          <Route
            path="/profile"
            element={
              <PlaceholderPage
                title="Профіль користувача"
                description={`Активний акаунт: ${localStorage.getItem('userEmail') || 'Гість (увійдіть для додавання та видалення тварин)'}`}
              />
            }
          />
          <Route
            path="/profile"
            element={
              <PlaceholderPage
                title="Профіль користувача"
                description={`Активний акаунт: ${localStorage.getItem('userEmail') || 'Гість (увійдіть для додавання та видалення тварин)'}`}
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}