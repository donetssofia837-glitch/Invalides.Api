export const API_BASE_URL = '';

const CATEGORY_STYLES = {
  'Домашні': { headerBg: 'bg-[#dbeafe]', metric1: '1.8 км (ігри)', metric2: '15 год/добу' },
  'Екзотичні': { headerBg: 'bg-[#fef3c7]', metric1: '75% вологість', metric2: '' },
  'Риби': { headerBg: 'bg-[#cffafe]', metric1: '26 °C', metric2: '' },
  'Гризуни': { headerBg: 'bg-[#f3e8ff]', metric1: '3.2 км у колесі', metric2: '' },
  'Птахи': { headerBg: 'bg-[#dcfce7]', metric1: '56 хв', metric2: '' },
};

export function getToken() {
  return localStorage.getItem('token');
}

export function setAuth(token, email) {
  localStorage.setItem('token', token);
  localStorage.setItem('userEmail', email);
}

export function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('userEmail');
}

export function resolvePhotoUrl(photoUrl) {
  if (!photoUrl) return '';
  if (photoUrl.startsWith('http://') || photoUrl.startsWith('https://')) return photoUrl;
  return `${API_BASE_URL}${photoUrl.startsWith('/') ? '' : '/'}${photoUrl}`;
}

// Зберігаємо візуальні метадані картки, яких немає в таблиці Pets на беку
function getSavedMeta() {
  try {
    return JSON.parse(localStorage.getItem('pet_visual_meta') || '{}');
  } catch {
    return {};
  }
}

export function savePetVisualMeta(id, meta) {
  const all = getSavedMeta();
  all[id] = meta;
  localStorage.setItem('pet_visual_meta', JSON.stringify(all));
}

// Перетворює об'єкт Pet із бекенду у формат вашого дизайну 1-в-1
export function mapBackendPetToUi(pet) {
  const metaMap = getSavedMeta();
  const saved = metaMap[pet.id] || {};
  const category = saved.category || 'Домашні';
  const style = CATEGORY_STYLES[category] || CATEGORY_STYLES['Домашні'];

  return {
    ...pet,
    image: resolvePhotoUrl(pet.photoUrl),
    category,
    healthStatus: saved.healthStatus || (pet.diseases ? 'Хворий' : 'Здоровий'),
    breed: saved.breed || 'Домашній улюбленець',
    cleanliness: saved.cleanliness ?? 95,
    headerBg: saved.headerBg || style.headerBg,
    metric1: saved.metric1 || style.metric1,
    metric2: saved.metric2 || style.metric2,
    ageDisplay: typeof pet.age === 'number'
      ? `${pet.age} ${pet.age === 1 ? 'рік' : pet.age >= 2 && pet.age <= 4 ? 'роки' : 'років'}`
      : pet.age,
  };
}

async function parseResponse(response) {
  if (response.status === 204) return null;
  const rawText = await response.text();
  let data = null;
  try {
    data = rawText ? JSON.parse(rawText) : null;
  } catch {
    data = { message: rawText };
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Потрібна авторизація. Увійдіть в акаунт або натисніть «Увійти в акаунт» у меню зліва.');
    }
    if (response.status === 403) {
      throw new Error('Недостатньо прав для виконання цієї дії.');
    }
    if (response.status === 404) {
      throw new Error((typeof data === 'string' && data) || data?.message || data?.title || 'Ресурс не знайдено.');
    }
    const validationMsg = data?.errors ? Object.values(data.errors).flat().join(' ') : null;
    const message =
      (typeof data === 'string' && data) ||
      data?.message ||
      data?.title ||
      validationMsg ||
      `Помилка сервера (${response.status})`;
    throw new Error(message);
  }

  return data;
}

export async function registerUser(email, password, name = '') {
  const resolvedName = (name && name.trim()) || email.split('@')[0] || 'User';
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: resolvedName, email, password }),
  });
  return parseResponse(response);
}

export async function loginUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await parseResponse(response);
  if (data?.token) setAuth(data.token, data.email || email);
  return data;
}

export async function fetchPets(search = '') {
  const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  const response = await fetch(`${API_BASE_URL}/api/pets${query}`);
  const data = await parseResponse(response);

  // Извлекаем массив, даже если бэкенд вернул объект-обёртку
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.items)
    ? data.items
    : Array.isArray(data?.data)
    ? data.data
    : Array.isArray(data?.$values)
    ? data.$values
    : [];

  return list.map(mapBackendPetToUi);
}

export async function createPet(petData) {
  const token = getToken();
  if (!token) throw new Error('Для додавання тварини потрібно увійти в систему.');

  const age = Math.max(0, Math.min(60, parseInt(petData.age, 10) || 0));
  const infoParts = [];
  if (petData.breed?.trim()) infoParts.push(`Порода/вид: ${petData.breed.trim()}`);
  if (petData.generalInfo?.trim()) infoParts.push(petData.generalInfo.trim());

  const payload = {
    Name: petData.name.trim(),
    Age: age,
    Diet: petData.diet?.trim() || null,
    Allergies: petData.allergies?.trim() || null,
    Diseases: petData.diseases?.trim() || null,
    GeneralInfo: infoParts.length > 0 ? infoParts.join('. ') : null,
    PhotoUrl: !petData.photoFile && petData.image?.trim() ? petData.image.trim() : null,
  };

  const response = await fetch(`${API_BASE_URL}/api/pets`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  let created = await parseResponse(response);

  if (petData.photoFile && created?.id != null) {
    const photoForm = new FormData();
    photoForm.append('photo', petData.photoFile);
    const photoRes = await fetch(`${API_BASE_URL}/api/pets/${created.id}/photo`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: photoForm,
    });
    const photoData = await parseResponse(photoRes);
    if (photoData && typeof photoData === 'object') {
      created = { ...created, ...photoData };
    }
  }

  const style = CATEGORY_STYLES[petData.category] || CATEGORY_STYLES['Домашні'];
  savePetVisualMeta(created.id, {
    category: petData.category,
    healthStatus: petData.healthStatus,
    breed: petData.breed || 'Домашній улюбленець',
    headerBg: style.headerBg,
    metric1: style.metric1,
    metric2: style.metric2,
  });

  return mapBackendPetToUi(created);
}

export async function deletePet(id) {
  const token = getToken();
  if (!token) throw new Error('Для видалення тварини потрібно увійти в систему.');

  const response = await fetch(`${API_BASE_URL}/api/pets/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseResponse(response);
}


//апгрейд
export async function fetchPetById(id) {
  const response = await fetch(`${API_BASE_URL}/api/pets/${id}`);
  const data = await parseResponse(response);
  return data ? mapBackendPetToUi(data) : null;
}
//апгрейд
export async function saveTrackerLog(petId, dateKey, logData) {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}/api/pets/${petId}/tracker`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      petId,
      date: dateKey,
      ...logData,
    }),
  });

  if (!response.ok) {
    throw new Error('Помилка збереження даних трекера на сервері');
  }
  return response.json().catch(() => null);
}