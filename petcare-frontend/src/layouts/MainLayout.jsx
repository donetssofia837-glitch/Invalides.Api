import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Plus,
  Trash2,
  LayoutDashboard,
  CalendarDays,
  Settings,
  User,
  PawPrint,
  LogOut,
} from 'lucide-react';
import { clearAuth } from '../api/api';

export default function MainLayout({
  searchQuery,
  onSearchChange,
  onOpenAddModal,
  isDeleteMode,
  onToggleDeleteMode,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const userEmail = localStorage.getItem('userEmail');

  const handleSearch = (e) => {
    const val = e.target.value;
    onSearchChange(val);
    if (location.pathname !== '/dashboard') {
      navigate('/dashboard');
    }
  };

  const handleAddClick = () => {
    if (location.pathname !== '/dashboard') {
      navigate('/dashboard');
    }
    onOpenAddModal();
  };

  const handleDeleteClick = () => {
    if (location.pathname !== '/dashboard') {
      navigate('/dashboard');
    }
    onToggleDeleteMode();
  };

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `btn-animate flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
      isActive
        ? 'bg-blue-50 text-blue-600 shadow-2xs translate-x-0.5'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      {/* Бічне меню (Sidebar) */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col shrink-0">
        <div className="h-16 flex items-center gap-2.5 px-6 border-b border-gray-100">
          <div className="bg-blue-600 text-white p-1.5 rounded-lg">
            <PawPrint size={20} />
          </div>
          <span className="text-lg font-bold text-gray-800">PetCare Tracker</span>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          <NavLink to="/dashboard" className={navLinkClass}>
            <LayoutDashboard size={19} />
            Дашборд
          </NavLink>

          <NavLink to="/tracker" className={navLinkClass}>
            <CalendarDays size={19} />
            Календар / Трекер
          </NavLink>

          <NavLink to="/settings" className={navLinkClass}>
            <Settings size={19} />
            Налаштування
          </NavLink>

          <NavLink to="/profile" className={navLinkClass}>
            <User size={19} />
            Профіль
          </NavLink>
        </nav>

        {/* Блок поточного користувача / виходу */}
        <div className="p-4 border-t border-gray-100">
          {userEmail ? (
            <div className="flex items-center justify-between gap-2 px-3 py-2 bg-gray-50 rounded-xl">
              <span className="text-xs font-medium text-gray-600 truncate" title={userEmail}>
                {userEmail}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                title="Вийти з акаунту"
                className="btn-animate p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <NavLink
              to="/login"
              className="btn-animate block text-center py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold rounded-xl"
            >
              Увійти в акаунт
            </NavLink>
          )}
        </div>
      </aside>

      {/* Права частина: Шапка + Контент */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 gap-4 shrink-0">
          {/* Поле пошуку */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Пошук за кличкою..."
              className="w-full pl-10 pr-4 py-2 bg-gray-100/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
          </div>

          {/* Кнопки швидких дій з анімацією */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={handleAddClick}
              className="btn-animate flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-xl text-sm font-medium shadow-2xs cursor-pointer"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">Додати тварину</span>
            </button>

            <button
              type="button"
              onClick={handleDeleteClick}
              className={`btn-animate flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium border cursor-pointer ${
                isDeleteMode
                  ? 'bg-red-600 text-white border-red-600 shadow-xs'
                  : 'bg-white hover:bg-red-50 text-red-600 border-gray-200'
              }`}
            >
              <Trash2 size={18} />
              <span className="hidden sm:inline">
                {isDeleteMode ? 'Готово' : 'Видалити тварину'}
              </span>
            </button>
          </div>
        </header>

        {/* Основна робоча область з плавною появою сторінок */}
        <main key={location.pathname} className="animate-modal flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}