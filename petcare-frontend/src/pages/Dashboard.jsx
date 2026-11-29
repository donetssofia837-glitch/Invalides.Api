import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  HeartPulse,
  Utensils,
  Calendar,
  AlertCircle,
  Info,
  Upload,
  CalendarDays,
  Image as ImageIcon,
  Loader2,
  AlertTriangle,
  SearchX,
} from 'lucide-react';
import PetCard from '../components/PetCard';
import { fetchPetById } from '../api/api';

const needsEnclosureCleanliness = (category) =>
  ['Екзотичні', 'Риби', 'Гризуни', 'Птахи'].includes(category);

const enclosureLabel = {
  'Екзотичні': 'Чистота тераріуму / вольєру (%)',
  'Риби': 'Чистота акваріума (%)',
  'Гризуни': 'Чистота клітки (%)',
  'Птахи': 'Чистота клітки (%)',
};

export default function Dashboard({
  pets,
  isLoading,
  error,
  isDeleteMode,
  onDeletePet,
  isAddModalOpen,
  onCloseAddModal,
  onAddPet,
}) {
  const navigate = useNavigate();
  const [selectedPet, setSelectedPet] = useState(null);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Домашні');
  const [healthStatus, setHealthStatus] = useState('Здоровий');
  const [breed, setBreed] = useState('');
  const [age, setAge] = useState('');
  const [diet, setDiet] = useState('Корм');
  const [allergies, setAllergies] = useState('');
  const [diseases, setDiseases] = useState('');
  const [generalInfo, setGeneralInfo] = useState('');
  const [cleanliness, setCleanliness] = useState(95);
  const [photoFile, setPhotoFile] = useState(null);
  const [image, setImage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleOpenPetModal = async (pet) => {
    setSelectedPet(pet);
    setModalError('');

    if (!String(pet.id).startsWith('demo-')) {
      setIsDetailsLoading(true);
      try {
        const freshPet = await fetchPetById(pet.id);
        if (freshPet) {
          setSelectedPet((prev) => (prev?.id === pet.id ? freshPet : prev));
        }
      } catch (err) {
        setModalError(err.message || 'Не вдалося завантажити актуальні дані тварини.');
      } finally {
        setIsDetailsLoading(false);
      }
    }
  };

  const handleOpenTracker = (pet) => {
    setSelectedPet(null);
    navigate('/tracker', { state: { selectedPetName: pet.name } });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setFormError('');
    setSubmitting(true);

    try {
      await onAddPet({
        name,
        category,
        healthStatus,
        breed,
        age,
        diet,
        allergies,
        diseases: healthStatus === 'Хворий' && !diseases.trim() ? 'Потребує лікування' : diseases,
        generalInfo,
        cleanliness,
        photoFile,
        image,
      });

      setName('');
      setCategory('Домашні');
      setHealthStatus('Здоровий');
      setBreed('');
      setAge('');
      setDiet('Корм');
      setAllergies('');
      setDiseases('');
      setGeneralInfo('');
      setCleanliness(95);
      setPhotoFile(null);
      setImage('');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-[22px] font-bold text-gray-900">Головний довідник тварин</h1>
        {isDeleteMode && (
          <span className="animate-modal text-xs font-medium text-red-600 bg-red-50 px-3 py-1.5 rounded-lg border border-red-200">
            Натисніть на іконку кошика на картці, щоб видалити тварину
          </span>
        )}
      </div>

      {/* Оформлений блок помилки API */}
      {error && (
        <div className="animate-modal mb-5 p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-800">
          <AlertTriangle className="text-red-600 shrink-0 mt-0.5" size={20} />
          <div>
            <p className="text-sm font-bold">Виникла помилка під час роботи з сервером</p>
            <p className="text-xs text-red-700 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Спінер під час завантаження даних з API */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-14 flex flex-col items-center justify-center text-center shadow-2xs">
          <Loader2 className="animate-spin text-blue-600 mb-3" size={34} />
          <p className="text-sm font-semibold text-gray-800">Завантаження профілів тварин...</p>
          <p className="text-xs text-gray-400 mt-1">Отримуємо актуальні дані з сервера</p>
        </div>
      ) : pets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {pets.map((pet) => (
            <PetCard
              key={pet.id}
              pet={pet}
              isDeleteMode={isDeleteMode}
              onDelete={onDeletePet}
              onOpenDetails={handleOpenPetModal}
            />
          ))}
        </div>
      ) : (
        /* Стан "Тварину не знайдено" */
        <div className="animate-modal bg-white rounded-2xl border border-gray-200 p-12 flex flex-col items-center justify-center text-center shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mb-3">
            <SearchX size={26} />
          </div>
          <h3 className="text-base font-bold text-gray-900">Тварину не знайдено</h3>
          <p className="text-xs text-gray-500 max-w-sm mt-1">
            За вашим запитом не знайдено жодної тварини. Перевірте правильність написання клички або додайте нову тварину.
          </p>
        </div>
      )}

      {/* Спливаюче модальне вікно (Pop-up) */}
      {selectedPet && (
        <div
          onClick={() => setSelectedPet(null)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-2xl overflow-hidden"
          >
            <div className={`${selectedPet.headerBg || 'bg-blue-50'} px-6 py-3.5 flex items-center justify-between border-b border-gray-100`}>
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Картка профілю тварини
                </span>
                {isDetailsLoading && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-blue-700 bg-white/90 px-2.5 py-0.5 rounded-full shadow-2xs">
                    <Loader2 className="animate-spin" size={12} />
                    Завантаження з API...
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedPet(null)}
                className="btn-animate text-gray-600 hover:text-gray-900 bg-white/80 hover:bg-white p-1.5 rounded-lg cursor-pointer"
                title="Закрити"
              >
                <X size={18} />
              </button>
            </div>

            {modalError && (
              <div className="mx-6 mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2 text-xs text-amber-800">
                <AlertTriangle size={15} className="text-amber-600 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Ліворуч: Фото */}
              <div className="md:col-span-5 flex flex-col items-center">
                <div className={`w-full aspect-square rounded-2xl ${selectedPet.headerBg || 'bg-gray-100'} p-2 shadow-inner overflow-hidden flex items-center justify-center`}>
                  {selectedPet.image ? (
                    <img
                      src={selectedPet.image}
                      alt={selectedPet.name}
                      className="w-full h-full object-cover rounded-xl"
                    />
                  ) : (
                    <ImageIcon className="text-gray-400" size={56} />
                  )}
                </div>

                <span
                  className={`mt-3 px-3 py-1 text-xs font-semibold rounded-full ${
                    !selectedPet.diseases && selectedPet.healthStatus !== 'Хворий'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-100 text-rose-800 border border-rose-200'
                  }`}
                >
                  {!selectedPet.diseases && selectedPet.healthStatus !== 'Хворий'
                    ? 'Стан: Здоровий'
                    : 'Потребує уваги'}
                </span>
              </div>

              {/* Праворуч: деталі */}
              <div className="md:col-span-7 flex flex-col justify-between space-y-3">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedPet.name}</h2>
                  {selectedPet.breed && (
                    <p className="text-xs text-gray-500 mt-0.5">{selectedPet.breed}</p>
                  )}
                </div>

                <div className="space-y-2.5 text-sm pt-1">
                  <div className="flex items-center justify-between py-1.5 border-b border-gray-100">
                    <span className="flex items-center gap-2 text-gray-500">
                      <Calendar size={16} className="text-indigo-500 shrink-0" /> Вік
                    </span>
                    <span className="font-semibold text-gray-900">
                      {selectedPet.ageDisplay || `${selectedPet.age} р.`}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-4 py-1.5 border-b border-gray-100">
                    <span className="flex items-center gap-2 text-gray-500 shrink-0">
                      <Utensils size={16} className="text-amber-500 shrink-0" /> Дієта
                    </span>
                    <span className="font-semibold text-gray-900 text-right">
                      {selectedPet.diet || 'Не вказано'}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-4 py-1.5 border-b border-gray-100">
                    <span className="flex items-center gap-2 text-gray-500 shrink-0">
                      <AlertCircle size={16} className="text-orange-500 shrink-0" /> Алергії
                    </span>
                    <span className="font-semibold text-gray-900 text-right">
                      {selectedPet.allergies || 'Немає'}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-4 py-1.5 border-b border-gray-100">
                    <span className="flex items-center gap-2 text-gray-500 shrink-0">
                      <HeartPulse size={16} className="text-rose-500 shrink-0" /> Хвороби
                    </span>
                    <span className="font-semibold text-gray-900 text-right">
                      {selectedPet.diseases || 'Немає'}
                    </span>
                  </div>

                  <div className="pt-1">
                    <span className="flex items-center gap-2 text-gray-500 mb-1.5">
                      <Info size={16} className="text-blue-500 shrink-0" /> Загальна інформація
                    </span>
                    <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-xs text-gray-700 leading-relaxed min-h-[56px]">
                      {selectedPet.generalInfo || 'Додатковий опис про характер та особливості догляду відсутній.'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => handleOpenTracker(selectedPet)}
                    className="btn-animate flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-xs cursor-pointer"
                  >
                    <CalendarDays size={17} />
                    Відкрити трекер
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedPet(null)}
                    className="btn-animate py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold rounded-xl cursor-pointer"
                  >
                    Закрити
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Модальне вікно додавання нової тварини */}
      {isAddModalOpen && (
        <div
          onClick={onCloseAddModal}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-md p-6 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Додати нову тварину</h2>
              <button
                type="button"
                onClick={onCloseAddModal}
                className="btn-animate text-gray-400 hover:text-gray-600 p-1 rounded-lg cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Кличка *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Наприклад: Мурчик"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Категорія</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="Домашні">Домашні (кіт, пес)</option>
                    <option value="Екзотичні">Екзотичні (лисиця, ігуана...)</option>
                    <option value="Риби">Риби</option>
                    <option value="Гризуни">Гризуни (щур, хом'як...)</option>
                    <option value="Птахи">Птахи (папуги...)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Стан здоров'я</label>
                  <select
                    value={healthStatus}
                    onChange={(e) => setHealthStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="Здоровий">Здоровий</option>
                    <option value="Хворий">Хворий</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Порода / вид</label>
                  <input
                    type="text"
                    value={breed}
                    onChange={(e) => setBreed(e.target.value)}
                    placeholder="Наприклад: Лабрадор"
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Вік (років, 0-60) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="60"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="Наприклад: 2"
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Дієта</label>
                  <input
                    type="text"
                    value={diet}
                    onChange={(e) => setDiet(e.target.value)}
                    placeholder="Сухий корм / натуралка"
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Алергії</label>
                  <input
                    type="text"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                    placeholder="Немає"
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Хвороби</label>
                <input
                  type="text"
                  value={diseases}
                  onChange={(e) => setDiseases(e.target.value)}
                  placeholder="Немає"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Загальна інформація</label>
                <textarea
                  rows={2}
                  value={generalInfo}
                  onChange={(e) => setGeneralInfo(e.target.value)}
                  placeholder="Характер, звички, особливості догляду..."
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              {needsEnclosureCleanliness(category) && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    {enclosureLabel[category]}: {cleanliness}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={cleanliness}
                    onChange={(e) => setCleanliness(e.target.value)}
                    className="w-full accent-emerald-600"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Фото з комп'ютера (JPG / PNG)
                </label>
                <label className="btn-animate flex items-center justify-center gap-2 w-full px-3.5 py-2 border border-dashed border-gray-300 rounded-xl text-xs text-gray-600 hover:bg-gray-50 cursor-pointer">
                  <Upload size={15} className="text-blue-500" />
                  <span>{photoFile ? photoFile.name : 'Обрати файл фото'}</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>

              {!photoFile && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Або посилання на фото (необов'язково)
                  </label>
                  <input
                    type="url"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={onCloseAddModal}
                  className="btn-animate px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
                >
                  Скасувати
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-animate flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#2563eb] hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl cursor-pointer"
                >
                  {submitting && <Loader2 className="animate-spin" size={15} />}
                  {submitting ? 'Збереження...' : 'Зберегти'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}