const MOCK_LISTINGS = [
  {
    _id: '1',
    title: 'Private room in 3BHK',
    type: 'private_room',
    rent: 12000,
    location: { area: 'Koramangala', city: 'Bengaluru' },
    preferences: { gender: 'male' },
    amenities: ['wifi', 'furnished'],
    availableFrom: new Date().toISOString(),
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    flatmates: 2,
    postedBy: { name: 'Arjun Sharma', gender: 'male' },
    images: [],
    description: 'Spacious private room in a well-maintained 3BHK flat with two working professionals. The apartment is fully furnished with all modern amenities. Great location, walkable to metro.',
    status: 'active'
  },
  {
    _id: '2',
    title: 'Shared flat, 1 room open',
    type: 'shared_room',
    rent: 8500,
    location: { area: 'Indiranagar', city: 'Bengaluru' },
    preferences: { gender: 'any' },
    amenities: ['wifi', 'semi_furnished'],
    availableFrom: new Date().toISOString(),
    createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    flatmates: 2,
    postedBy: { name: 'Priya Menon', gender: 'female' },
    images: [],
    description: 'Looking for a third flatmate in our lovely 3BHK. We are two working women, very clean and respectful. Semi-furnished room available immediately.',
    status: 'active'
  },
  {
    _id: '3',
    title: 'Studio flat, move-in ready',
    type: 'studio',
    rent: 18000,
    location: { area: 'HSR Layout', city: 'Bengaluru' },
    preferences: { gender: 'any' },
    amenities: ['wifi', 'ac', 'furnished', 'parking'],
    availableFrom: new Date().toISOString(),
    createdAt: new Date(Date.now() - 26 * 3600000).toISOString(),
    flatmates: 0,
    postedBy: { name: 'Neha Kapoor', gender: 'female' },
    images: [],
    description: 'Fully furnished studio apartment on 3rd floor with parking. Ideal for a solo professional. Pets welcome. 1 year lease preferred.',
    status: 'active'
  },
  {
    _id: '4',
    title: 'Single room in 2BHK',
    type: 'private_room',
    rent: 10500,
    location: { area: 'Whitefield', city: 'Bengaluru' },
    preferences: { gender: 'male' },
    amenities: ['wifi', 'ac', 'cooking'],
    availableFrom: new Date().toISOString(),
    createdAt: new Date(Date.now() - 3 * 3600000).toISOString(),
    flatmates: 1,
    postedBy: { name: 'Vikram Nair', gender: 'male' },
    images: [],
    description: 'Neat and clean room available in a 2BHK. I am a software engineer looking for a like-minded flatmate. Kitchen access available.',
    status: 'active'
  }
];

async function loadListings() {
  try {
    const params = new URLSearchParams();
    if (state.filters.city) params.set('city', state.filters.city);
    if (state.filters.type) params.set('type', state.filters.type);
    if (state.filters.gender) params.set('gender', state.filters.gender);
    if (state.filters.minRent) params.set('minRent', state.filters.minRent);
    if (state.filters.maxRent) params.set('maxRent', state.filters.maxRent);

    const data = await api.get('/listings?' + params.toString());
    state.listings = data.listings;
    document.getElementById('listing-count').textContent = `${data.total} listings near you`;
  } catch (err) {
    state.listings = MOCK_LISTINGS;
    document.getElementById('listing-count').textContent = `${MOCK_LISTINGS.length} listings near you`;
  }
  renderListings();
}

function renderListings() {
  const feed = document.getElementById('listings-feed');
  const filtered = filterListings(state.listings);

  if (filtered.length === 0) {
    feed.innerHTML = `<div style="text-align:center;padding:40px 0;color:var(--text-muted);font-size:14px;">No listings match your filters.<br><span style="font-size:12px;">Try adjusting your search.</span></div>`;
    return;
  }

  feed.innerHTML = filtered.map(l => cardHTML(l)).join('');

  feed.querySelectorAll('.card').forEach((el, i) => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('.save-btn')) return;
      navigate('detail', filtered[i]);
    });

    el.querySelector('.save-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSave(filtered[i]._id, el.querySelector('.save-btn'));
    });
  });
}

function filterListings(listings) {
  return listings.filter(l => {
    const activeChip = document.querySelector('.chip.active')?.dataset.type;
    if (activeChip && activeChip !== 'all' && l.type !== activeChip) return false;
    return true;
  });
}

function cardHTML(listing) {
  const av = avatarColor(listing.postedBy?.name);
  const saved = state.savedListings.has(listing._id);
  const bgColor = { private_room: '#EAE6DE', shared_room: '#E8EFF4', studio: '#E8F0EC', full_flat: '#F0EBE8' };

  return `
  <div class="card" data-id="${listing._id}">
    <div class="card-img">
      <div class="card-img-placeholder" style="background:${bgColor[listing.type] || '#EAE6DE'};">
        ${roomSVG(listing.type)}
      </div>
      <span class="badge badge-left badge-dark">${typeLabel(listing.type)}</span>
      ${listing.preferences?.gender !== 'any' ? `<span class="badge badge-right badge-green">${listing.preferences.gender === 'male' ? 'Male only' : 'Female only'}</span>` : ''}
    </div>
    <div class="card-body">
      <div class="card-top">
        <div class="card-title">${listing.title}</div>
        <div class="card-price">${formatRent(listing.rent)} <small>/mo</small></div>
      </div>
      <div class="card-location">
        ${listing.location.area}, ${listing.location.city}
        <div class="dot"></div>
        ${listing.flatmates > 0 ? `${listing.flatmates} flatmate${listing.flatmates > 1 ? 's' : ''}` : 'Solo'}
      </div>
      <div class="card-tags">
        ${listing.amenities?.slice(0, 3).map(a => `<span class="ctag">${amenityLabel(a)}</span>`).join('')}
        <span class="ctag">Available now</span>
      </div>
    </div>
    <div class="card-footer">
      <div class="poster">
        <div class="poster-av" style="background:${av.bg};color:${av.color};">${initials(listing.postedBy?.name)}</div>
        <span class="poster-name">${listing.postedBy?.name?.split(' ')[0] || 'User'}</span>
      </div>
      <div class="card-meta">
        <span class="time">${timeAgo(listing.createdAt)}</span>
        <button class="save-btn ${saved ? 'saved' : ''}">
          <div class="heart"></div>
        </button>
      </div>
    </div>
  </div>`;
}

function amenityLabel(a) {
  const map = { wifi: 'WiFi', ac: 'AC', furnished: 'Furnished', semi_furnished: 'Semi-furnished', parking: 'Parking', gym: 'Gym', laundry: 'Laundry', cooking: 'Kitchen access' };
  return map[a] || a;
}

function roomSVG(type) {
  const svgs = {
    private_room: `<svg width="100%" height="100%" viewBox="0 0 375 160" xmlns="http://www.w3.org/2000/svg"><rect x="40" y="55" width="90" height="105" fill="#C8C2B8" rx="2"/><rect x="45" y="60" width="80" height="60" fill="#B8B0A4" rx="1"/><rect x="240" y="30" width="100" height="130" fill="#D0CAC0" rx="2"/><rect x="245" y="35" width="90" height="80" fill="#B8B3A8" rx="1"/></svg>`,
    shared_room: `<svg width="100%" height="100%" viewBox="0 0 375 160" xmlns="http://www.w3.org/2000/svg"><rect x="20" y="50" width="140" height="110" fill="#C5D4DE" rx="3"/><rect x="25" y="55" width="130" height="80" fill="#B0C3CE" rx="2"/><rect x="270" y="60" width="90" height="100" fill="#CADAE3" rx="2"/></svg>`,
    studio: `<svg width="100%" height="100%" viewBox="0 0 375 160" xmlns="http://www.w3.org/2000/svg"><rect x="30" y="45" width="110" height="115" fill="#C2D8CA" rx="3"/><rect x="35" y="50" width="100" height="70" fill="#AECAB8" rx="2"/><rect x="160" y="30" width="130" height="130" fill="#C8D8CE" rx="3"/></svg>`,
    full_flat: `<svg width="100%" height="100%" viewBox="0 0 375 160" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="40" width="160" height="120" fill="#D8CECC" rx="3"/><rect x="15" y="45" width="150" height="90" fill="#C8BCBA" rx="2"/><rect x="185" y="55" width="180" height="105" fill="#DACCCA" rx="2"/></svg>`
  };
  return svgs[type] || svgs.private_room;
}

function toggleSave(id, btn) {
  if (state.savedListings.has(id)) {
    state.savedListings.delete(id);
    btn.classList.remove('saved');
    showToast('Removed from saved');
  } else {
    state.savedListings.add(id);
    btn.classList.add('saved');
    showToast('Saved listing');
  }
}

function initChips() {
  document.querySelectorAll('.chip[data-type]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip[data-type]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      renderListings();
    });
  });
}

function initFilterDrawer() {
  const drawer = document.getElementById('filter-drawer');
  const overlay = document.getElementById('overlay');

  document.getElementById('filter-btn').addEventListener('click', () => {
    drawer.classList.add('open');
    overlay.classList.add('show');
  });

  const closeDrawer = () => {
    drawer.classList.remove('open');
    overlay.classList.remove('show');
  };

  overlay.addEventListener('click', closeDrawer);
  document.getElementById('filter-apply').addEventListener('click', () => {
    state.filters.minRent = document.getElementById('filter-min-rent').value;
    state.filters.maxRent = document.getElementById('filter-max-rent').value;
    const genderChip = document.querySelector('.filter-chip[data-filter="gender"].selected');
    state.filters.gender = genderChip?.dataset.value || '';
    const typeChip = document.querySelector('.filter-chip[data-filter="type"].selected');
    state.filters.type = typeChip?.dataset.value || '';
    closeDrawer();
    renderListings();
    showToast('Filters applied');
  });

  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const group = chip.dataset.filter;
      document.querySelectorAll(`.filter-chip[data-filter="${group}"]`).forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
    });
  });

  document.getElementById('filter-clear').addEventListener('click', () => {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('selected'));
    document.getElementById('filter-min-rent').value = '';
    document.getElementById('filter-max-rent').value = '';
    state.filters = { ...state.filters, type: '', gender: '', minRent: '', maxRent: '' };
    closeDrawer();
    renderListings();
    showToast('Filters cleared');
  });
}
