import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckCircle2,
  Droplets,
  Pill,
  Footprints,
  Thermometer,
  Sparkles,
  HeartPulse,
  Loader2,
  AlertTriangle,
  Trash2,
} from 'lucide-react';
import { saveTrackerLog } from '../api/api';

const DEFAULT_PETS = [
  { id: 'demo-dog', name: 'Рекс', category: 'Домашні', healthStatus: 'Здоровий', diseases: '' },
  { id: 'demo-fish', name: 'Немо', category: 'Риби', healthStatus: 'Здоровий', diseases: '' },
  { id: 'demo-fox', name: 'Аліса', category: 'Екзотичні', healthStatus: 'Здоровий', diseases: '' },
];

const MONTHS_UA = [
  'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
  'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень',
];

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

const CATEGORY_TRACKER_CONFIG = {
  'Домашні': {
    defaultFeedings: [
      { label: 'Ранкове годування (08:30)', done: false },
      { label: 'Вечірнє годування (19:00)', done: false },
    ],
    feedPlaceholder: 'Додати прийом їжі (напр. Вечірній корм 19:30)',
    showWater: true,
    waterLabel: 'Випита вода (мл / день)',
    showWaterTemp: false,
    showActivity: true,
    activityLabel: 'Час прогулянки / ігор (хв)',
    activityPlaceholder: 'Наприклад: 45',
    showCleanliness: false,
  },
  'Риби': {
    defaultFeedings: [
      { label: 'Ранкове годування пластівцями (09:00)', done: false },
      { label: 'Вечірнє годування (18:30)', done: false },
    ],
    feedPlaceholder: 'Додати годування (напр. Живий корм)',
    showWater: false,
    showWaterTemp: true,
    waterTempLabel: 'Температура води в акваріумі (°C)',
    showActivity: false,
    showCleanliness: true,
    cleanlinessLabel: 'Чистота води / акваріума (%)',
  },
  'Екзотичні': {
    defaultFeedings: [
      { label: 'Ранковий раціон (09:00)', done: false },
      { label: 'Вечірній раціон (19:30)', done: false },
    ],
    feedPlaceholder: 'Додати прийом їжі (напр. Вітамінна суміш)',
    showWater: true,
    waterLabel: 'Випита вода (мл / день)',
    showWaterTemp: false,
    showActivity: true,
    activityLabel: 'Активність у вольєрі / прогулянка (хв)',
    activityPlaceholder: 'Наприклад: 60',
    showCleanliness: true,
    cleanlinessLabel: 'Чистота вольєру / тераріуму (%)',
  },
  'Гризуни': {
    defaultFeedings: [
      { label: 'Зернова суміш (08:30)', done: false },
      { label: 'Свіжі овочі / зелень (18:00)', done: false },
    ],
    feedPlaceholder: 'Додати прийом їжі',
    showWater: true,
    waterLabel: 'Випита вода в поїлці (мл / день)',
    showWaterTemp: false,
    showActivity: true,
    activityLabel: 'Активність / біг у колесі (хв)',
    activityPlaceholder: 'Наприклад: 50',
    showCleanliness: true,
    cleanlinessLabel: 'Чистота клітки (%)',
  },
  'Птахи': {
    defaultFeedings: [
      { label: 'Зерновий корм (08:00)', done: false },
      { label: 'Фрукти / мінеральна підкормка (16:00)', done: false },
    ],
    feedPlaceholder: 'Додати прийом їжі',
    showWater: true,
    waterLabel: 'Свіжа вода в поїлці (мл / день)',
    showWaterTemp: false,
    showActivity: true,
    activityLabel: 'Час польотів поза кліткою (хв)',
    activityPlaceholder: 'Наприклад: 40',
    showCleanliness: true,
    cleanlinessLabel: 'Чистота клітки (%)',
  },
};

const getCategoryConfig = (category) =>
  CATEGORY_TRACKER_CONFIG[category] || CATEGORY_TRACKER_CONFIG['Домашні'];

const createEmptyDay = (category = 'Домашні', pet = null) => {
  const cfg = getCategoryConfig(category);
  const initialMeds = pet?.diseases
    ? [{ label: `Лікування: ${pet.diseases}`, done: false }]
    : [{ label: 'Прийом призначених ліків', done: false }];

  return {
    feedings: cfg.defaultFeedings.map((f) => ({ ...f })),
    waterMl: 0,
    waterTemp: 26,
    meds: initialMeds,
    walkMinutes: '',
    cleanliness: 95,
    notes: '',
  };
};

function normalizeDayData(raw, category = 'Домашні', pet = null) {
  if (!raw || typeof raw !== 'object') return createEmptyDay(category, pet);
  const normalizeList = (arr) =>
    Array.isArray(arr)
      ? arr.map((item) =>
          typeof item === 'string'
            ? { label: item, done: false }
            : { label: item?.label || '', done: Boolean(item?.done) }
        )
      : [];

  return {
    feedings: normalizeList(raw.feedings),
    waterMl: Number(raw.waterMl) || 0,
    waterTemp: raw.waterTemp ?? 26,
    meds: normalizeList(raw.meds),
    walkMinutes: raw.walkMinutes ?? '',
    cleanliness: raw.cleanliness ?? 95,
    notes: raw.notes || '',
  };
}

// Визначення статусу виконання дій дня: 'completed' (зелений) або 'pending' (сірий)
function getDayExecutionStatus(dayRecord, isSick) {
  if (!dayRecord) return 'pending';
  const tasks = [
    ...(Array.isArray(dayRecord.feedings) ? dayRecord.feedings : []),
    ...(isSick && Array.isArray(dayRecord.meds) ? dayRecord.meds : []),
  ];
  const anyDone = tasks.some((t) => Boolean(t.done));
  return anyDone ? 'completed' : 'pending';
}

const STORAGE_KEY = 'petcare_tracker_logs_v3';

function loadSavedTrackerLogs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return {};
}

export default function PetTracker({ pets = [] }) {
  const location = useLocation();
  const petOptions = pets.length > 0 ? pets : DEFAULT_PETS;

  const [selectedPetName, setSelectedPetName] = useState(
    location.state?.selectedPetName || petOptions[0]?.name || 'Рекс'
  );

  const currentPet =
    petOptions.find((p) => p.name === selectedPetName) || petOptions[0] || DEFAULT_PETS[0];
  const currentCategory = currentPet?.category || 'Домашні';
  const categoryConfig = getCategoryConfig(currentCategory);
  const isSick = Boolean(currentPet?.diseases?.trim()) || currentPet?.healthStatus === 'Хворий';

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState(now.getDate());

  const [allPetLogs, setAllPetLogs] = useState(loadSavedTrackerLogs);
  const [formState, setFormState] = useState(() => {
    const initial = loadSavedTrackerLogs();
    const initialName = location.state?.selectedPetName || petOptions[0]?.name || 'Рекс';
    const initialPet = petOptions.find((p) => p.name === initialName) || petOptions[0];
    const mKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return normalizeDayData(
      initial[initialName]?.[mKey]?.[now.getDate()],
      initialPet?.category || 'Домашні',
      initialPet
    );
  });

  const [newFeed, setNewFeed] = useState('');
  const [newMed, setNewMed] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [trackerError, setTrackerError] = useState('');

  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
  const currentPetLogs = allPetLogs[selectedPetName] || {};
  const monthLogs = currentPetLogs[monthKey] || {};

  const syncForm = (petName, mKey, day, logsMap = allPetLogs) => {
    const targetPet = petOptions.find((p) => p.name === petName);
    const existing = logsMap[petName]?.[mKey]?.[day];
    setFormState(normalizeDayData(existing, targetPet?.category || 'Домашні', targetPet));
    setSavedNotice(false);
    setTrackerError('');
  };

  useEffect(() => {
    if (location.state?.selectedPetName) {
      const targetName = location.state.selectedPetName;
      setSelectedPetName(targetName);
      syncForm(targetName, monthKey, selectedDay);
    }
  }, [location.state?.selectedPetName]);

  const persistLogs = (updatedLogs) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLogs));
    } catch {
      // ignore
    }
  };

  const syncWithApi = async (petObj, mKey, day, stateToSend) => {
    const dateKey = `${mKey}-${String(day).padStart(2, '0')}`;
    if (petObj && !String(petObj.id).startsWith('demo-')) {
      setIsSaving(true);
      setTrackerError('');
      try {
        await saveTrackerLog(petObj.id, dateKey, stateToSend);
      } catch (err) {
        setTrackerError(err.message || 'Не вдалося синхронізувати зміни з сервером (збережено локально).');
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleToggleCheckbox = async (field, index) => {
    const updatedList = formState[field].map((item, i) =>
      i === index ? { ...item, done: !item.done } : item
    );
    const updatedState = { ...formState, [field]: updatedList };
    setFormState(updatedState);

    setAllPetLogs((prev) => {
      const updated = {
        ...prev,
        [selectedPetName]: {
          ...(prev[selectedPetName] || {}),
          [monthKey]: {
            ...((prev[selectedPetName] || {})[monthKey] || {}),
            [selectedDay]: updatedState,
          },
        },
      };
      persistLogs(updated);
      return updated;
    });

    await syncWithApi(currentPet, monthKey, selectedDay, updatedState);
  };

  const handlePetChange = (petName) => {
    setSelectedPetName(petName);
    syncForm(petName, monthKey, selectedDay);
  };

  const handleDayClick = (day) => {
    setSelectedDay(day);
    syncForm(selectedPetName, monthKey, day);
  };

  const handlePrevMonth = () => {
    const newMonth = month === 0 ? 11 : month - 1;
    const newYear = month === 0 ? year - 1 : year;
    setMonth(newMonth);
    setYear(newYear);
    setSelectedDay(1);
    syncForm(selectedPetName, `${newYear}-${String(newMonth + 1).padStart(2, '0')}`, 1);
  };

  const handleNextMonth = () => {
    const newMonth = month === 11 ? 0 : month + 1;
    const newYear = month === 11 ? year + 1 : year;
    setMonth(newMonth);
    setYear(newYear);
    setSelectedDay(1);
    syncForm(selectedPetName, `${newYear}-${String(newMonth + 1).padStart(2, '0')}`, 1);
  };

  const addCheckboxItem = (field, value, clearFn) => {
    if (!value.trim()) return;
    setFormState((prev) => ({
      ...prev,
      [field]: [...prev[field], { label: value.trim(), done: false }],
    }));
    clearFn('');
  };

  const removeCheckboxItem = (field, index) => {
    setFormState((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const handleSaveDay = async (e) => {
    e.preventDefault();
    setAllPetLogs((prev) => {
      const updated = {
        ...prev,
        [selectedPetName]: {
          ...(prev[selectedPetName] || {}),
          [monthKey]: {
            ...((prev[selectedPetName] || {})[monthKey] || {}),
            [selectedDay]: { ...formState },
          },
        },
      };
      persistLogs(updated);
      return updated;
    });

    await syncWithApi(currentPet, monthKey, selectedDay, formState);

    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayWeek = (new Date(year, month, 1).getDay() + 6) % 7;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-[22px] font-bold text-gray-900">
              Трекер догляду: <span className="text-blue-600">{selectedPetName}</span>
            </h1>
            {isSick && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                <HeartPulse size={13} />
                {currentPet.diseases ? `Лікування: ${currentPet.diseases}` : 'На лікуванні'}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Категорія: <span className="font-semibold text-gray-700">{currentCategory}</span> — індивідуальні показники догляду за обрану дату
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-2xs">
          <span className="text-xs font-medium text-gray-500">Тварина:</span>
          <select
            value={selectedPetName}
            onChange={(e) => handlePetChange(e.target.value)}
            className="text-sm font-semibold text-gray-800 bg-transparent focus:outline-none cursor-pointer"
          >
            {petOptions.map((pet) => (
              <option key={pet.id} value={pet.name}>
                {pet.name} ({pet.category || 'Домашні'})
              </option>
            ))}
          </select>
        </div>
      </div>

      {trackerError && (
        <div className="animate-modal mb-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2.5 text-xs text-amber-800">
          <AlertTriangle size={16} className="text-amber-600 shrink-0" />
          <span>{trackerError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Сітка місяця (1–31 число) зі статусами виконання дій (зелені / сірі позначки) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200/80 p-5 shadow-2xs self-start">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">
              {MONTHS_UA[month]} {year}
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="btn-animate p-1.5 rounded-lg hover:bg-gray-100 text-gray-600 cursor-pointer"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="btn-animate p-1.5 rounded-lg hover:bg-gray-100 text-gray-600 cursor-pointer"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-gray-400 mb-2">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1">{day}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-sm">
            {Array.from({ length: firstDayWeek }).map((_, idx) => (
              <div key={`empty-${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const isSelected = day === selectedDay;
              const status = getDayExecutionStatus(monthLogs[day], isSick);

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleDayClick(day)}
                  title={
                    status === 'completed'
                      ? 'Дії виконано'
                      : 'Дії ще не виконано'
                  }
                  className={`btn-animate relative h-10 rounded-xl font-medium flex flex-col items-center justify-center cursor-pointer ${
                    isSelected
                      ? 'bg-[#2563eb] text-white shadow-xs'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <span>{day}</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                      status === 'completed'
                        ? isSelected
                          ? 'bg-emerald-200'
                          : 'bg-emerald-500'
                        : isSelected
                        ? 'bg-blue-200'
                        : 'bg-gray-300'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Легенда статусів сітки місяця */}
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              Дії виконано
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-gray-300 inline-block" />
              Очікує виконання
            </span>
          </div>
        </div>

        {/* Форма трекера */}
        <form
          onSubmit={handleSaveDay}
          className="lg:col-span-7 bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs space-y-5"
        >
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Записи за {selectedDay} {MONTHS_UA[month].toLowerCase()} {year} • {selectedPetName}
              </h2>
              <p className="text-xs text-gray-400">Показники догляду за обрану добу</p>
            </div>
            <div className="flex items-center gap-2">
              {isSaving && (
                <span className="flex items-center gap-1.5 text-xs font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                  <Loader2 className="animate-spin" size={13} /> Синхронізація...
                </span>
              )}
              {savedNotice && !isSaving && (
                <span className="animate-modal flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg">
                  <CheckCircle2 size={14} /> Збережено
                </span>
              )}
            </div>
          </div>

          {/* 1. Годування */}
          <div>
            <label className="block text-xs font-bold text-gray-800 mb-2">
              Щоденні годування та раціон
            </label>
            <div className="space-y-2 mb-2.5">
              {formState.feedings.map((item, i) => (
                <div key={i} className="flex items-center justify-between gap-2 group">
                  <label className="flex items-center gap-2.5 text-xs text-gray-700 cursor-pointer flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={Boolean(item.done)}
                      onChange={() => handleToggleCheckbox('feedings', i)}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer shrink-0"
                    />
                    <span className={`truncate ${item.done ? 'line-through text-gray-400' : 'font-medium'}`}>
                      {item.label}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => removeCheckboxItem('feedings', i)}
                    title="Видалити пункт"
                    className="text-gray-300 hover:text-red-500 p-1 rounded transition-colors cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newFeed}
                onChange={(e) => setNewFeed(e.target.value)}
                placeholder={categoryConfig.feedPlaceholder}
                className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => addCheckboxItem('feedings', newFeed, setNewFeed)}
                className="btn-animate px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} /> Додати
              </button>
            </div>
          </div>

          {/* 2. Випита вода */}
          {categoryConfig.showWater && (
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-gray-800 mb-1.5">
                <Droplets size={15} className="text-cyan-500" />
                {categoryConfig.waterLabel}
              </label>
              <input
                type="number"
                min="0"
                step="10"
                value={formState.waterMl}
                onChange={(e) => setFormState({ ...formState, waterMl: Math.max(0, Number(e.target.value)) })}
                className="w-44 px-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          {/* 3. Температура води */}
          {categoryConfig.showWaterTemp && (
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-gray-800 mb-1.5">
                <Thermometer size={15} className="text-cyan-600" />
                {categoryConfig.waterTempLabel}
              </label>
              <input
                type="number"
                min="10"
                max="40"
                step="0.5"
                value={formState.waterTemp}
                onChange={(e) => setFormState({ ...formState, waterTemp: Math.max(0, Number(e.target.value)) })}
                className="w-44 px-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          {/* 4. Прийом ліків (тільки для хворих) */}
          {isSick && (
            <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/80">
              <label className="flex items-center gap-1.5 text-xs font-bold text-rose-800 mb-2">
                <Pill size={15} className="text-rose-600" />
                Прийом ліків та лікування
              </label>
              <div className="space-y-2 mb-2.5">
                {formState.meds.map((item, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 group">
                    <label className="flex items-center gap-2.5 text-xs text-gray-800 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={Boolean(item.done)}
                        onChange={() => handleToggleCheckbox('meds', i)}
                        className="w-4 h-4 rounded border-rose-300 text-rose-600 focus:ring-rose-500 cursor-pointer shrink-0"
                      />
                      <span className={`truncate ${item.done ? 'line-through text-gray-400' : 'font-medium'}`}>
                        {item.label}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => removeCheckboxItem('meds', i)}
                      title="Видалити пункт"
                      className="text-rose-300 hover:text-rose-600 p-1 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMed}
                  onChange={(e) => setNewMed(e.target.value)}
                  placeholder="Назва препарату та дозування"
                  className="flex-1 px-3 py-2 bg-white border border-rose-200 rounded-xl text-xs focus:outline-none focus:border-rose-500"
                />
                <button
                  type="button"
                  onClick={() => addCheckboxItem('meds', newMed, setNewMed)}
                  className="btn-animate px-3 py-2 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> Додати
                </button>
              </div>
            </div>
          )}

          {/* 5. Активність / прогулянки */}
          {categoryConfig.showActivity && (
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-gray-800 mb-1.5">
                <Footprints size={15} className="text-emerald-500" />
                {categoryConfig.activityLabel}
              </label>
              <input
                type="number"
                min="0"
                value={formState.walkMinutes}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    walkMinutes: e.target.value === '' ? '' : Math.max(0, Number(e.target.value)),
                  })
                }
                placeholder={categoryConfig.activityPlaceholder}
                className="w-44 px-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          {/* 6. Чистота середовища */}
          {categoryConfig.showCleanliness && (
            <div>
              <label className="flex items-center justify-between text-xs font-bold text-gray-800 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <Sparkles size={15} className="text-amber-500" />
                  {categoryConfig.cleanlinessLabel}
                </span>
                <span className="text-blue-600">{formState.cleanliness}%</span>
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={formState.cleanliness}
                onChange={(e) => setFormState({ ...formState, cleanliness: Number(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>
          )}

          {/* 7. Нотатки */}
          <div>
            <label className="block text-xs font-bold text-gray-800 mb-1.5">
              Нотатки про самопочуття
            </label>
            <textarea
              rows={2}
              value={formState.notes}
              onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
              placeholder="Додаткові спостереження..."
              className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={isSaving}
              className="btn-animate flex items-center gap-2 px-5 py-2.5 bg-[#2563eb] hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-xs cursor-pointer"
            >
              {isSaving && <Loader2 className="animate-spin" size={16} />}
              {isSaving ? 'Збереження...' : 'Зберегти записи дня'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}