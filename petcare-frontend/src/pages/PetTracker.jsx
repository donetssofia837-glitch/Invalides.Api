//апгрейд
import { useLocation } from 'react-router-dom';

import { useState, useEffect } from 'react';
import {
  Calendar,
  BarChart2,
  CheckCircle2,
  MinusCircle,
  CheckSquare,
  Square,
  Save,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const MONTHS = [
  'Січень',
  'Лютий',
  'Березень',
  'Квітень',
  'Травень',
  'Червень',
  'Липень',
  'Серпень',
  'Вересень',
  'Жовтень',
  'Листопад',
  'Грудень',
];

const YEARS = [2024, 2025, 2026, 2027];

const DEFAULT_PETS = [
  { id: 'default-1', name: 'Барсик', category: 'Кіт' },
  { id: 'default-2', name: 'Драко', category: 'Ігуана' },
  { id: 'default-3', name: 'Немо', category: 'Риба' },
  { id: 'default-4', name: 'Пухнастик', category: 'Шиншила' },
  { id: 'default-5', name: 'Сільва', category: 'Папуга' },
  { id: 'demo-dog', name: 'Рекс', category: 'Пес' },
  { id: 'demo-fish', name: 'Немо', category: 'Риба' },
  { id: 'demo-fox', name: 'Аліса', category: 'Лисиця' },
];

// Початкові записи для поточного місяця (Листопад 2026)
const initialLogsByMonth = {
  '2026-10': {
    2: { feeding: true, exercise: true, hygiene: true, medicine: true, socialization: true, minutes: 45 },
    4: { feeding: true, exercise: false, hygiene: true, medicine: false, socialization: true, minutes: 20 },
    6: { feeding: true, exercise: true, hygiene: true, medicine: true, socialization: true, minutes: 50 },
    8: { feeding: true, exercise: true, hygiene: true, medicine: true, socialization: true, minutes: 40 },
    10: { feeding: true, exercise: true, hygiene: true, medicine: true, socialization: true, minutes: 55 },
    12: { feeding: true, exercise: true, hygiene: true, medicine: true, socialization: true, minutes: 35 },
    14: { feeding: true, exercise: true, hygiene: true, medicine: true, socialization: true, minutes: 60 },
    16: { feeding: true, exercise: true, hygiene: true, medicine: true, socialization: true, minutes: 45 },
    18: { feeding: true, exercise: true, hygiene: false, medicine: false, socialization: true, minutes: 25 },
    20: { feeding: true, exercise: true, hygiene: true, medicine: true, socialization: true, minutes: 50 },
    22: { feeding: true, exercise: true, hygiene: true, medicine: true, socialization: true, minutes: 40 },
    24: { feeding: true, exercise: true, hygiene: true, medicine: true, socialization: true, minutes: 45 },
    26: { feeding: true, exercise: true, hygiene: true, medicine: true, socialization: true, minutes: 50 },
    28: { feeding: true, exercise: true, hygiene: true, medicine: true, socialization: true, minutes: 35 },
    30: { feeding: true, exercise: true, hygiene: true, medicine: true, socialization: true, minutes: 55 },
  },
};

const emptyDay = {
  feeding: false,
  exercise: false,
  hygiene: false,
  medicine: false,
  socialization: false,
  minutes: 0,
};

function loadSavedTrackerLogs() {
  try {
    const raw = localStorage.getItem('petcare_tracker_logs');
    if (raw) return JSON.parse(raw);
  } catch {
    // ігноруємо помилку парсингу
  }
  return { Рекс: initialLogsByMonth };
}

export default function PetTracker({ pets = [] }) {
  //апгрейд
  const location = useLocation();
  const petOptions = pets.length > 0 ? pets : DEFAULT_PETS;

  const [selectedPetName, setSelectedPetName] = useState(
    location.state?.selectedPetName || petOptions[0]?.name || 'Рекс'
  );

  // Якщо перейшли з модального вікна за кнопкою "Відкрити трекер"
  useEffect(() => {
    if (location.state?.selectedPetName) {
      handlePetChange(location.state.selectedPetName);
    }
  }, [location.state?.selectedPetName]);
//канец апгрейда


  const [selectedYear, setSelectedYear] = useState(2026);
  const [selectedMonth, setSelectedMonth] = useState(10); // 10 = Листопад (індекс з 0)

  const [logsByPet, setLogsByPet] = useState(loadSavedTrackerLogs);
  const [selectedDay, setSelectedDay] = useState(2);
  const [draft, setDraft] = useState(() => {
    const initial = loadSavedTrackerLogs();
    return initial['Рекс']?.['2026-10']?.[2] || { ...emptyDay };
  });
  const [savedNotice, setSavedNotice] = useState(false);

  // Якщо завантажилися реальні тварини з бекенду, підставляємо першу зі списку
  useEffect(() => {
    if (pets.length > 0 && !pets.some((p) => p.name === selectedPetName)) {
      const firstName = pets[0].name;
      setSelectedPetName(firstName);
      const petMonthData = logsByPet[firstName]?.[`${selectedYear}-${selectedMonth}`] || {};
      setDraft(petMonthData[selectedDay] ? { ...petMonthData[selectedDay] } : { ...emptyDay });
    }
  }, [pets]);

  const monthKey = `${selectedYear}-${selectedMonth}`;
  const currentPetLogs = logsByPet[selectedPetName] || {};
  const currentMonthLogs = currentPetLogs[monthKey] || {};

  // Реальна кількість днів у вибраному місяці та році
  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const handlePetChange = (newPetName) => {
    setSelectedPetName(newPetName);
    const petMonthData = logsByPet[newPetName]?.[monthKey] || {};
    setDraft(petMonthData[selectedDay] ? { ...petMonthData[selectedDay] } : { ...emptyDay });
    setSavedNotice(false);
  };

  const handleMonthYearChange = (newYear, newMonth) => {
    setSelectedYear(newYear);
    setSelectedMonth(newMonth);
    const maxDays = new Date(newYear, newMonth + 1, 0).getDate();
    const validDay = selectedDay > maxDays ? 1 : selectedDay;
    setSelectedDay(validDay);

    const newKey = `${newYear}-${newMonth}`;
    const monthData = currentPetLogs[newKey] || {};
    setDraft(monthData[validDay] ? { ...monthData[validDay] } : { ...emptyDay });
    setSavedNotice(false);
  };

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      handleMonthYearChange(selectedYear - 1, 11);
    } else {
      handleMonthYearChange(selectedYear, selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      handleMonthYearChange(selectedYear + 1, 0);
    } else {
      handleMonthYearChange(selectedYear, selectedMonth + 1);
    }
  };

  const handleSelectDay = (day) => {
    setSelectedDay(day);
    setDraft(currentMonthLogs[day] ? { ...currentMonthLogs[day] } : { ...emptyDay });
    setSavedNotice(false);
  };

  const toggleTask = (field) => {
    setDraft((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSaveDay = (e) => {
    e.preventDefault();
    const hasAny =
      draft.feeding ||
      draft.exercise ||
      draft.hygiene ||
      draft.medicine ||
      draft.socialization ||
      Number(draft.minutes) > 0;

    setLogsByPet((prev) => {
      const petLogs = { ...(prev[selectedPetName] || {}) };
      const updatedMonth = { ...(petLogs[monthKey] || {}) };

      if (hasAny) {
        updatedMonth[selectedDay] = { ...draft, minutes: Number(draft.minutes) || 0 };
      } else {
        delete updatedMonth[selectedDay];
      }

      petLogs[monthKey] = updatedMonth;
      const nextState = { ...prev, [selectedPetName]: petLogs };
      localStorage.setItem('petcare_tracker_logs', JSON.stringify(nextState));
      return nextState;
    });

    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const getDayStatus = (day) => {
    const entry = currentMonthLogs[day];
    if (!entry) return 'empty';
    const completedCount = [
      entry.feeding,
      entry.exercise,
      entry.hygiene,
      entry.medicine,
      entry.socialization,
    ].filter(Boolean).length;

    if (completedCount >= 4) return 'green';
    if (completedCount >= 1) return 'yellow';
    return 'empty';
  };

  // Підрахунок статистики для радіальної діаграми
  const entries = Object.values(currentMonthLogs);
  const totalLogged = entries.length || 1;
  const calcRatio = (key) => {
    if (entries.length === 0) return 0.25;
    const count = entries.filter((item) => item[key]).length;
    return Math.min(1, Math.max(0.25, count / totalLogged));
  };

  const rFeed = calcRatio('feeding');
  const rEx = calcRatio('exercise');
  const rHyg = calcRatio('hygiene');
  const rMed = calcRatio('medicine');
  const rSoc = calcRatio('socialization');

  const p1 = `${110},${95 - 70 * rFeed}`;
  const p2 = `${110 + 65 * rEx},${95 - 23 * rEx}`;
  const p3 = `${110 + 40 * rHyg},${95 + 53 * rHyg}`;
  const p4 = `${110 - 40 * rMed},${95 + 53 * rMed}`;
  const p5 = `${110 - 65 * rSoc},${95 - 23 * rSoc}`;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200/80">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Ліва частина: Календар з вибором місяця та року */}
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="text-blue-600" size={18} />
                <h2 className="text-base font-bold text-gray-900">
                  Календар активності: {selectedPetName}
                </h2>
              </div>

              {/* Панель вибору тварини, місяця та року */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedPetName}
                  onChange={(e) => handlePetChange(e.target.value)}
                  className="text-xs font-medium bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-gray-700 focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  {petOptions.map((pet) => (
                    <option key={pet.id} value={pet.name}>
                      {pet.name} {pet.category ? `(${pet.category})` : ''}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    className="btn-animate p-1 text-gray-600 hover:bg-white rounded-lg cursor-pointer"
                    title="Попередній місяць"
                  >
                    <ChevronLeft size={15} />
                  </button>

                  <select
                    value={selectedMonth}
                    onChange={(e) => handleMonthYearChange(selectedYear, Number(e.target.value))}
                    className="text-xs font-semibold bg-transparent px-1.5 py-0.5 text-gray-800 focus:outline-none cursor-pointer"
                  >
                    {MONTHS.map((m, idx) => (
                      <option key={m} value={idx}>
                        {m}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedYear}
                    onChange={(e) => handleMonthYearChange(Number(e.target.value), selectedMonth)}
                    className="text-xs font-semibold bg-transparent px-1.5 py-0.5 text-gray-800 focus:outline-none cursor-pointer"
                  >
                    {YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="btn-animate p-1 text-gray-600 hover:bg-white rounded-lg cursor-pointer"
                    title="Наступний місяць"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-500 mb-3">
              Натисніть на будь-яку дату ({MONTHS[selectedMonth].toLowerCase()} {selectedYear}), щоб записати або змінити активність:
            </p>

            {/* Сітка днів місяця */}
            <div className="grid grid-cols-7 gap-2.5">
              {days.map((day) => {
                const status = getDayStatus(day);
                const isSelected = selectedDay === day;

                let cellStyle = 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50';
                if (status === 'green') cellStyle = 'bg-[#dcfce7] border-[#86efac] text-gray-800';
                if (status === 'yellow') cellStyle = 'bg-[#fef3c7] border-[#fcd34d] text-gray-800';

                return (
                  <button
                    type="button"
                    key={day}
                    onClick={() => handleSelectDay(day)}
                    className={`btn-animate border rounded-xl py-2 flex flex-col items-center justify-center gap-1 cursor-pointer ${cellStyle} ${
                      isSelected ? 'ring-2 ring-blue-500 scale-[1.03]' : ''
                    }`}
                  >
                    <span className="text-xs font-bold">{day}</span>
                    {status !== 'empty' ? (
                      <CheckCircle2
                        size={14}
                        className={status === 'green' ? 'text-emerald-600' : 'text-amber-600'}
                      />
                    ) : (
                      <MinusCircle size={14} className="text-gray-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Права частина: Огляд місяця */}
          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-gray-100 pt-6 lg:pt-0 lg:pl-6 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <BarChart2 className="text-blue-600" size={18} />
                <h2 className="text-base font-bold text-gray-900">Огляд місяця</h2>
              </div>
              <span className="text-[11px] font-medium text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
                Днів: {Object.keys(currentMonthLogs).length}/{daysInMonth}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-5 space-y-4">
                <div>
                  <p className="text-xs font-bold text-gray-800 mb-1">Харчування</p>
                  <svg viewBox="0 0 100 40" className="w-full h-11 overflow-visible">
                    <path
                      d="M0 38 Q 18 12, 35 25 T 65 15 T 100 5 L 100 40 L 0 40 Z"
                      fill="rgba(59, 130, 246, 0.15)"
                    />
                    <path
                      d="M0 38 Q 18 12, 35 25 T 65 15 T 100 5"
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="2"
                    />
                  </svg>
                  <div className="flex justify-between text-[9px] text-gray-400 mt-0.5">
                    <span>1 тиж</span>
                    <span>2 тиж</span>
                    <span>3 тиж</span>
                    <span>4 тиж</span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-gray-800 mb-1">Чистота</p>
                  <svg viewBox="0 0 100 40" className="w-full h-11 overflow-visible">
                    <path
                      d="M0 38 Q 18 10, 35 28 T 65 12 T 100 18 L 100 40 L 0 40 Z"
                      fill="rgba(245, 158, 11, 0.15)"
                    />
                    <path
                      d="M0 38 Q 18 10, 35 28 T 65 12 T 100 18"
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="2"
                    />
                  </svg>
                  <div className="flex justify-between text-[9px] text-gray-400 mt-0.5">
                    <span>1 тиж</span>
                    <span>2 тиж</span>
                    <span>3 тиж</span>
                    <span>4 тиж</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 flex justify-center">
                <svg viewBox="0 0 220 190" className="w-full max-w-[210px] h-auto">
                  <polygon points="110,25 175,72 150,148 70,148 45,72" fill="none" stroke="#e5e7eb" strokeWidth="1" />
                  <polygon points="110,45 158,80 140,135 80,135 62,80" fill="none" stroke="#e5e7eb" strokeWidth="1" />
                  <polygon points="110,65 142,88 130,122 90,122 78,88" fill="none" stroke="#e5e7eb" strokeWidth="1" />
                  <line x1="110" y1="95" x2="110" y2="25" stroke="#e5e7eb" strokeWidth="1" />
                  <line x1="110" y1="95" x2="175" y2="72" stroke="#e5e7eb" strokeWidth="1" />
                  <line x1="110" y1="95" x2="150" y2="148" stroke="#e5e7eb" strokeWidth="1" />
                  <line x1="110" y1="95" x2="70" y2="148" stroke="#e5e7eb" strokeWidth="1" />
                  <line x1="110" y1="95" x2="45" y2="72" stroke="#e5e7eb" strokeWidth="1" />

                  <polygon
                    points={`${p1} ${p2} ${p3} ${p4} ${p5}`}
                    fill="rgba(74, 222, 128, 0.35)"
                    stroke="#22c55e"
                    strokeWidth="2"
                  />

                  <text x="110" y="15" textAnchor="middle" className="text-[10px] fill-gray-600 font-medium">Харчування</text>
                  <text x="198" y="75" textAnchor="middle" className="text-[10px] fill-gray-600 font-medium">Вправи</text>
                  <text x="162" y="164" textAnchor="middle" className="text-[10px] fill-gray-600 font-medium">Чистота</text>
                  <text x="58" y="164" textAnchor="middle" className="text-[10px] fill-gray-600 font-medium">Медицина</text>
                  <text x="22" y="75" textAnchor="middle" className="text-[10px] fill-gray-600 font-medium">Соціалізація</text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* НИЖНЯ ПАНЕЛЬ ЗАПИСУ АКТИВНОСТІ ЗА ОБРАНИЙ ДЕНЬ */}
      <form
        onSubmit={handleSaveDay}
        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200/80 flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div>
          <h3 className="text-base font-bold text-gray-900">
            Журнал догляду за {selectedDay} {MONTHS[selectedMonth].toLowerCase()} {selectedYear} ({selectedPetName})
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Відмітьте виконані процедури за день, щоб оновити статус у календарі
          </p>

          <div className="flex flex-wrap gap-3 mt-4">
            {[
              { key: 'feeding', label: 'Годування за графіком' },
              { key: 'exercise', label: 'Прогулянка / активність' },
              { key: 'hygiene', label: 'Прибирання місця / лотка' },
              { key: 'medicine', label: 'Вітаміни / ліки' },
              { key: 'socialization', label: 'Ігри та увага' },
            ].map((task) => (
              <button
                type="button"
                key={task.key}
                onClick={() => toggleTask(task.key)}
                className={`btn-animate flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer ${
                  draft[task.key]
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {draft[task.key] ? (
                  <CheckSquare size={15} className="text-emerald-600" />
                ) : (
                  <Square size={15} className="text-gray-400" />
                )}
                {task.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-end gap-3 shrink-0">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Час активності (хв)
            </label>
            <input
              type="number"
              min="0"
              max="600"
              value={draft.minutes}
              onChange={(e) => setDraft((prev) => ({ ...prev, minutes: e.target.value }))}
              className="w-28 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            className="btn-animate flex items-center gap-2 px-5 py-2 bg-[#2563eb] hover:bg-blue-700 text-white text-sm font-medium rounded-xl cursor-pointer"
          >
            <Save size={16} />
            {savedNotice ? 'Збережено!' : 'Записати день'}
          </button>
        </div>
      </form>
    </div>
  );
}