function renderDetail(listing) {
  const av = avatarColor(listing.postedBy?.name);

  document.getElementById('detail-img').innerHTML = `
    <div style="width:100%;height:100%;background:${{ private_room:'#EAE6DE', shared_room:'#E8EFF4', studio:'#E8F0EC', full_flat:'#F0EBE8' }[listing.type] || '#EAE6DE'};">
      ${roomSVG(listing.type)}
    </div>`;

  document.getElementById('detail-title').textContent = listing.title;
  document.getElementById('detail-price').innerHTML = `${formatRent(listing.rent)} <small>/mo</small>`;
  document.getElementById('detail-location').textContent = `${listing.location.area}, ${listing.location.city}`;

  const tags = document.getElementById('detail-tags');
  const tagData = [
    { label: typeLabel(listing.type), highlight: false },
    { label: listing.preferences?.gender === 'male' ? 'Male only' : listing.preferences?.gender === 'female' ? 'Female only' : 'Any gender', highlight: listing.preferences?.gender !== 'any' },
    { label: listing.flatmates > 0 ? `${listing.flatmates} existing flatmate${listing.flatmates > 1 ? 's' : ''}` : 'Solo flat', highlight: false },
    { label: 'Available now', highlight: false }
  ];
  tags.innerHTML = tagData.map(t => `<span class="detail-tag${t.highlight ? ' highlight' : ''}">${t.label}</span>`).join('');

  document.getElementById('detail-description').textContent = listing.description || 'No description provided.';

  const amenitiesEl = document.getElementById('detail-amenities');
  if (listing.amenities?.length) {
    amenitiesEl.innerHTML = listing.amenities.map(a => `
      <div class="amenity-item">
        <div class="amenity-dot"></div>
        ${amenityLabel(a)}
      </div>`).join('');
  } else {
    amenitiesEl.innerHTML = '<p style="font-size:13px;color:var(--text-muted);">Not specified</p>';
  }

  const posterEl = document.getElementById('detail-poster');
  const name = listing.postedBy?.name || 'FindMates User';
  posterEl.innerHTML = `
    <div class="poster-card-av" style="background:${av.bg};color:${av.color};">${initials(name)}</div>
    <div>
      <div class="poster-card-name">${name}</div>
      <div class="poster-card-meta">Posted ${timeAgo(listing.createdAt)}</div>
    </div>`;

  const saveBtn = document.getElementById('detail-save-btn');
  const saved = state.savedListings.has(listing._id);
  saveBtn.innerHTML = `<div class="heart${saved ? '' : ''}"></div>`;
  saveBtn.className = `btn-save-detail${saved ? ' saved' : ''}`;

  saveBtn.onclick = () => {
    toggleSave(listing._id, saveBtn);
    saveBtn.style.background = state.savedListings.has(listing._id) ? 'var(--accent-light)' : '';
    saveBtn.querySelector('.heart').style.background = state.savedListings.has(listing._id) ? 'var(--accent)' : 'var(--border-strong)';
  };

  document.getElementById('detail-contact-btn').onclick = () => {
    showToast(`Message sent to ${name.split(' ')[0]}!`);
  };
}
