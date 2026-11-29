import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import PetTracker from './pages/PetTracker';
import Login from './pages/Login';
import Register from './pages/Register';
import { fetchPets, createPet, deletePet } from './api/api';

function PlaceholderPage({ title, description }) {
  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
      <h1 className="text-xl font-bold text-gray-900 mb-2">{title}</h1>
      <p className="text-sm text-gray-500">{description}</p>
    </div>
  );
}

export default function App() {
  const [pets, setPets] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const loadPets = useCallback(async (search = '') => {
    setIsLoading(true);
    setApiError('');
    try {
      const data = await fetchPets(search);
      setPets(data || []);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPets(searchQuery);
  }, [searchQuery, loadPets]);

  const handleAddPet = async (petData) => {
    const created = await createPet(petData);
    setPets((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
    setIsAddModalOpen(false);
  };

  const handleDeletePet = async (id) => {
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
            path="/settings"
            element={
              <PlaceholderPage
                title="Налаштування"
                description="Налаштування сповіщень та параметрів облікового запису PetCare Tracker."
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