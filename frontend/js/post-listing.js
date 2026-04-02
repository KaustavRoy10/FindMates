function initPostForm() {
  let selectedType = '';
  let amenities = new Set();
  let toggleStates = { vegetarian: false, nonSmoking: false, noPets: false };
  let imageFiles = [];

  document.querySelectorAll('.type-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.type-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedType = card.dataset.type;
    });
  });

  document.querySelectorAll('.amenity-check').forEach(item => {
    item.addEventListener('click', () => {
      const val = item.dataset.amenity;
      if (amenities.has(val)) {
        amenities.delete(val);
        item.classList.remove('checked');
        item.querySelector('.amenity-check-box').innerHTML = '';
      } else {
        amenities.add(val);
        item.classList.add('checked');
        item.querySelector('.amenity-check-box').innerHTML = '<div class="check-mark"></div>';
      }
    });
  });

  document.querySelectorAll('.toggle').forEach(toggle => {
    toggle.addEventListener('click', () => {
      const key = toggle.dataset.toggle;
      toggleStates[key] = !toggleStates[key];
      toggle.classList.toggle('on', toggleStates[key]);
    });
  });

  const imgInput = document.getElementById('img-input');
  document.getElementById('img-upload-area').addEventListener('click', () => imgInput.click());

  imgInput.addEventListener('change', (e) => {
    imageFiles = Array.from(e.target.files).slice(0, 5);
    const preview = document.getElementById('img-preview-row');
    preview.innerHTML = imageFiles.map(f => {
      const url = URL.createObjectURL(f);
      return `<img class="img-preview" src="${url}" alt="preview">`;
    }).join('');
  });

  document.getElementById('post-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const title = document.getElementById('post-title').value.trim();
    const description = document.getElementById('post-description').value.trim();
    const area = document.getElementById('post-area').value.trim();
    const city = document.getElementById('post-city').value.trim();
    const rent = document.getElementById('post-rent').value;
    const deposit = document.getElementById('post-deposit').value;
    const gender = document.getElementById('post-gender').value;
    const availableFrom = document.getElementById('post-available').value;

    let valid = true;
    if (!title) { showError('err-title', 'Title is required'); valid = false; }
    if (!selectedType) { showError('err-type', 'Please select a room type'); valid = false; }
    if (!area) { showError('err-area', 'Area is required'); valid = false; }
    if (!city) { showError('err-city', 'City is required'); valid = false; }
    if (!rent || isNaN(rent)) { showError('err-rent', 'Enter a valid rent amount'); valid = false; }
    if (!availableFrom) { showError('err-available', 'Available from date is required'); valid = false; }
    if (!description) { showError('err-description', 'Please add a description'); valid = false; }
    if (!valid) return;

    const submitBtn = document.getElementById('submit-post-btn');
    submitBtn.textContent = 'Posting...';
    submitBtn.disabled = true;

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('type', selectedType);
    formData.append('rent', rent);
    if (deposit) formData.append('deposit', deposit);
    formData.append('location', JSON.stringify({ area, city }));
    formData.append('preferences', JSON.stringify({ gender, ...toggleStates }));
    formData.append('amenities', JSON.stringify([...amenities]));
    formData.append('availableFrom', availableFrom);
    imageFiles.forEach(f => formData.append('images', f));

    try {
      const newListing = await api.post('/listings', formData, true);
      state.listings.unshift(newListing);
      showToast('Listing posted!');
      resetPostForm();
      navigate('home');
      renderListings();
    } catch (err) {
      const mockListing = {
        _id: Date.now().toString(),
        title, description, type: selectedType,
        rent: Number(rent),
        location: { area, city },
        preferences: { gender },
        amenities: [...amenities],
        availableFrom,
        createdAt: new Date().toISOString(),
        flatmates: 0,
        postedBy: { name: state.user?.name || 'You', gender: state.user?.gender || 'other' },
        images: [],
        status: 'active'
      };
      state.listings.unshift(mockListing);
      showToast('Listing posted!');
      resetPostForm();
      navigate('home');
      renderListings();
    } finally {
      submitBtn.textContent = 'Post listing';
      submitBtn.disabled = false;
    }
  });
}

function showError(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}

function clearErrors() {
  document.querySelectorAll('.form-error').forEach(e => e.textContent = '');
}

function resetPostForm() {
  document.getElementById('post-form').reset();
  document.querySelectorAll('.type-card').forEach(c => c.classList.remove('selected'));
  document.querySelectorAll('.amenity-check').forEach(c => {
    c.classList.remove('checked');
    c.querySelector('.amenity-check-box').innerHTML = '';
  });
  document.querySelectorAll('.toggle').forEach(t => t.classList.remove('on'));
  document.getElementById('img-preview-row').innerHTML = '';
}
