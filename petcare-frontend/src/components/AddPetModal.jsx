import { useState } from 'react';
import { X, Upload, Loader2 } from 'lucide-react';

const needsEnclosureCleanliness = (category) =>
  ['Екзотичні', 'Риби', 'Гризуни', 'Птахи'].includes(category);

const enclosureLabel = {
  'Екзотичні': 'Чистота тераріуму / вольєру (%)',
  'Риби': 'Чистота акваріума (%)',
  'Гризуни': 'Чистота клітки (%)',
  'Птахи': 'Чистота клітки (%)',
};

export default function AddPetModal({ isOpen, onClose, onAddPet }) {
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

  if (!isOpen) return null;

  const resetForm = () => {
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
    setFormError('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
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
      resetForm();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-md p-5 sm:p-6 max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Додати нову тварину</h2>
          <button
            type="button"
            onClick={handleClose}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              <span className="truncate">{photoFile ? photoFile.name : 'Обрати файл фото'}</span>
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
              onClick={handleClose}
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
  );
}