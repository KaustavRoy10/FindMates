const API_BASE = 'http://localhost:5000/api';

const state = {
  currentScreen: 'home',
  listings: [],
  selectedListing: null,
  filters: {
    type: '',
    gender: '',
    minRent: '',
    maxRent: '',
    city: 'Bengaluru'
  },
  savedListings: new Set(),
  user: null,
  token: localStorage.getItem('fm_token') || null
};

const api = {
  async get(path) {
    const res = await fetch(API_BASE + path, {
      headers: state.token ? { Authorization: `Bearer ${state.token}` } : {}
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async post(path, body, isFormData = false) {
    const headers = {};
    if (state.token) headers.Authorization = `Bearer ${state.token}`;
    if (!isFormData) headers['Content-Type'] = 'application/json';

    const res = await fetch(API_BASE + path, {
      method: 'POST',
      headers,
      body: isFormData ? body : JSON.stringify(body)
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  }
};

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

function navigate(screen, data = null) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(`screen-${screen}`)?.classList.add('active');
  state.currentScreen = screen;
  if (data) state.selectedListing = data;

  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  const tabMap = { home: 'tab-home', post: 'tab-post', profile: 'tab-profile' };
  if (tabMap[screen]) document.getElementById(tabMap[screen])?.classList.add('active');

  if (screen === 'detail' && data) renderDetail(data);
  window.scrollTo(0, 0);
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr);
  const h = Math.floor(diff / 3600000);
  if (h < 1) return 'Just now';
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'Yesterday';
  if (d < 7) return `${d}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function initials(name) {
  return name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'FM';
}

const avatarColors = [
  { bg: '#EAF4EE', color: '#1A5C41' },
  { bg: '#F4EEF8', color: '#5C2A7A' },
  { bg: '#EEF3F8', color: '#1A3C5C' },
  { bg: '#F8F0EE', color: '#7A2A1A' },
  { bg: '#F8F8EE', color: '#5C5A1A' }
];

function avatarColor(name) {
  const idx = (name?.charCodeAt(0) || 0) % avatarColors.length;
  return avatarColors[idx];
}

function formatRent(rent) {
  return '₹' + rent?.toLocaleString('en-IN');
}

function typeLabel(type) {
  const map = {
    private_room: 'Private room',
    shared_room: 'Shared room',
    full_flat: 'Full flat',
    studio: 'Studio'
  };
  return map[type] || type;
}
