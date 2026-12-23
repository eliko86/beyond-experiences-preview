const app = document.querySelector('#app');
const announcement = document.querySelector('#announcement');
const storageKey = 'beyond-app-demo-v1';
const images = {
  skyline: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1600&q=85',
  yacht: 'https://images.pexels.com/videos/14037398/4-k-footage-aerial-drone-aerial-footage-aerial-view-14037398.jpeg?auto=compress&w=1600',
  desert: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1200&q=80',
  music: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
  stay: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
  jet: 'https://images.pexels.com/videos/40434665/pexels-photo-40434665.jpeg?auto=compress&w=1600'
};
const films = {
  skyline: 'https://videos.pexels.com/video-files/14980079/14980079-hd_1920_1080_24fps.mp4',
  yacht: 'https://videos.pexels.com/video-files/15398522/15398522-hd_1920_1080_30fps.mp4',
  music: 'https://videos.pexels.com/video-files/30334313/13003409_1920_1080_30fps.mp4',
  jet: 'https://videos.pexels.com/video-files/40434665/17277139_2560_1440_30fps.mp4'
};
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const types = ['All', 'Celebrations', 'Yachts', 'Adventure', 'Live', 'Escapes'];
const initialNotifications = [
  { id: 'welcome', title: 'Welcome to Dubai', text: 'Explore experiences in your city.', read: false },
  { id: 'yacht', title: 'A sunset worth sharing', text: 'Discover Golden hour on the water in Dubai Marina.', experienceId: 'yacht', read: false },
  { id: 'gala', title: 'An iconic night awaits', text: 'Explore A night above the city in Downtown Dubai.', experienceId: 'skyline', read: false }
];

function futureDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const examples = [
  { id: 'skyline', title: 'A night above the city', city: 'Dubai', category: 'Celebrations', date: futureDate(21), location: 'Downtown Dubai', group: 12, joinFee: 350, host: 'Maya', image: images.skyline, audience: 'Open to people who love an unforgettable celebration', description: 'Dress up for a skyline dinner, live music and a spectacular celebration above the city. One unforgettable night, shared with people who love to celebrate.', includes: 'Skyline dining · Entertainment · Shared celebration' },
  { id: 'yacht', title: 'Golden hour on the water', city: 'Dubai', category: 'Yachts', date: futureDate(8), location: 'Dubai Marina', group: 8, joinFee: 0, host: 'Alex', image: images.yacht, audience: 'A relaxed group of travelers and friends', description: 'Set sail with a small group for golden hour, good music and the Dubai skyline. A creator brings the idea and invites others to share the experience.', includes: 'Yacht outing · Sunset views · Small group' },
  { id: 'desert', title: 'Under the desert stars', city: 'Dubai', category: 'Adventure', date: futureDate(15), location: 'Dubai desert', group: 10, joinFee: 0, host: 'Layla', image: images.desert, audience: 'Open to curious travelers and locals', description: 'Leave the city lights behind for a desert escape with a beautiful dinner and a night under the stars.', includes: 'Desert journey · Dinner · Stargazing' },
  { id: 'music', title: 'The night we came alive', city: 'Dubai', category: 'Live', date: futureDate(28), location: 'Dubai', group: 6, joinFee: 450, host: 'Sam', image: images.music, audience: 'For people who love live music', description: 'A night built around the energy of live performance, great company and the kind of music you feel long after it ends.', includes: 'Live performance · Evening out · Group experience' },
  { id: 'stay', title: 'A weekend, beautifully spent', city: 'Dubai', category: 'Escapes', date: futureDate(35), location: 'Palm Jumeirah', group: 4, joinFee: 0, host: 'Nina', image: images.stay, audience: 'For couples or friends seeking a relaxed escape', description: 'Imagine a beautiful hotel stay, a long lunch and time by the water. A little escape from the everyday, without leaving the city.', includes: 'Hotel stay · Dining · Poolside time' },
  { id: 'jet', title: 'Above the ordinary', city: 'Dubai', category: 'Escapes', date: futureDate(45), location: 'Dubai departure', group: 6, joinFee: 0, host: 'Rami', image: images.jet, audience: 'A small group of travel lovers', description: 'Imagine a private aviation experience paired with an exceptional stay. A shared idea for people who believe the journey should be as memorable as the destination.', includes: 'Private aviation concept · Hotel stay · Shared escape' }
];

let state = { name: '', created: [], requests: [], notifications: initialNotifications.map(item => ({ ...item })) };
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved && typeof saved.name === 'string' && Array.isArray(saved.created) && Array.isArray(saved.requests) && Array.isArray(saved.notifications)) {
    state = saved;
  }
} catch {
  // The demo remains usable if browser storage is unavailable.
}
state.created = state.created.map(item => item.category === 'Yachts' && item.image?.includes('photo-1544551763-46a013bb70d5') ? { ...item, image: images.yacht } : item);
let view = state.name ? 'discover' : 'login';
let selectedId = '';
let returnView = 'discover';
let category = 'All';
let search = '';
let draft = null;
let createStep = 1;
let confirmation = null;
let guestPreview = false;

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* Session-only when storage is unavailable. */ }
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function dateLabel(value) {
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? 'Date to be decided' : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function money(value) {
  return `AED ${Number(value).toLocaleString('en-AE', { maximumFractionDigits: 2 })}`;
}

function joiningFee(item) {
  const fee = Number(item.joinFee);
  return Number.isFinite(fee) && fee > 0 ? fee : 0;
}

function joiningLabel(item) {
  return joiningFee(item) ? `${money(joiningFee(item))} / guest` : 'No joining fee';
}

function experience(id) {
  return [...state.created, ...examples].find(item => item.id === id);
}

function notify(title, text, experienceId) {
  state.notifications.unshift({ id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title, text, experienceId, read: false });
  save();
}

function motionMedia(poster, video) {
  return `<img class="cinematic-still" src="${escapeHtml(poster)}" alt="">${video && !motionPreference.matches ? `<video class="cinematic-video" src="${escapeHtml(video)}" muted autoplay loop playsinline preload="metadata" aria-hidden="true"></video>` : ''}`;
}

function motionControl(video) {
  return video && !motionPreference.matches ? '<button class="motion-control" type="button" data-action="toggle-motion" aria-label="Pause background video">Ⅱ</button>' : '';
}

function go(next, message = '') {
  if (next === 'create' && view !== 'create') createStep = 1;
  view = next;
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.querySelector('#main')?.focus({ preventScroll: true });
  announcement.textContent = message;
}

function login() {
  return `<div class="login">
    <div class="login-image">
      ${motionMedia(images.music, films.music)}
      <a class="brand" href="index.html">BEY<span>O</span>ND<small>EXPERIENCE MORE</small></a>
      <div class="login-image-copy"><h1>Experience<br><em>more.</em></h1></div>
      ${motionControl(films.music)}
    </div>
    <main class="login-main" id="main" tabindex="-1"><div class="login-form-wrap">
      <h2>Welcome to BEYOND</h2>
      <p class="muted">Find your next experience. Make it yours.</p>
      <form id="login-form">
        <label class="field"><span>What should we call you?</span><input name="name" maxlength="32" placeholder="Your first name or a nickname" autocomplete="off"><small>Optional. Please don’t enter sensitive information.</small></label>
        <button class="primary wide" type="submit">Continue <span aria-hidden="true">↗</span></button>
      </form>
      <p class="login-note">Demo access. No account is created. Sample listings and activity stay in this browser; nothing is booked or charged.</p>
      <a class="login-back" href="index.html">← Back to BEYOND</a>
    </div></main>
  </div>`;
}

const icons = {
  discover: '<circle cx="12" cy="12" r="8.5"/><path d="m15.4 8.6-2 4.8-4.8 2 2-4.8z"/>',
  create: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>',
  plans: '<path d="M20 5.5v15l-8-4-8 4v-15A2 2 0 0 1 6 3.5h12a2 2 0 0 1 2 2z"/>',
  notifications: '<path d="M18 8.5a6 6 0 0 0-12 0c0 6-2.5 6-2.5 7.5h17C20.5 14.5 18 14.5 18 8.5ZM10 19a2 2 0 0 0 4 0"/>'
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

function navButton(target, label) {
  const active = view === target || (target === 'discover' && view === 'detail') || (target === 'create' && view === 'review');
  return `<button type="button" class="nav-button${active ? ' active' : ''}" data-go="${target}"${active ? ' aria-current="page"' : ''}>${icon(target)} <span>${label}</span></button>`;
}

function shell(content) {
  const unread = state.notifications.filter(item => !item.read).length;
  return `<header class="topbar">
      <button type="button" data-go="discover" class="brand brand-home" aria-label="BEYOND home">BEY<span>O</span>ND</button>
      <nav aria-label="Main navigation">${navButton('discover', 'Discover')}${navButton('create', 'Create')}${navButton('plans', 'My plans')}</nav>
      <div class="top-actions"><span class="city">DUBAI, UAE</span><button class="icon-button" type="button" data-go="notifications" aria-label="Notifications${unread ? `, ${unread} unread` : ''}">${icon('notifications')}${unread ? `<span class="badge">${unread}</span>` : ''}</button><span class="avatar" aria-label="Demo profile">${escapeHtml(state.name.charAt(0).toUpperCase())}</span></div>
    </header>
    <main class="app-main" id="main" tabindex="-1">${content}</main>
    <footer class="footer-note"><details class="demo-info"><summary>About this demo</summary><p>Sample listings, hosts, prices and in-app alerts. Activity is saved on this device, without account security. No requests or invitations are sent, no availability is held, and no bookings or payments are processed. Identity checks, reporting and concierge support are not active. Videos and images are inspirational.</p></details><button class="ghost" type="button" data-action="signout">Change name</button></footer>
    <nav class="mobile-nav" aria-label="Mobile navigation">${navButton('discover', 'Discover')}${navButton('create', 'Create')}${navButton('plans', 'My plans')}${navButton('notifications', 'Alerts')}</nav>`;
}

function card(item) {
  const requested = state.requests.includes(item.id);
  return `<article class="card">
    <button class="card-image" type="button" data-detail="${escapeHtml(item.id)}" aria-label="Explore ${escapeHtml(item.title)}"><img src="${escapeHtml(item.image)}" alt="" loading="lazy"><span class="image-tag">${escapeHtml(item.category)}</span><span class="card-image-action" aria-hidden="true">↗</span></button>
    <div class="card-body"><div class="card-meta">${escapeHtml(item.city)} <span>✳</span> ${escapeHtml(dateLabel(item.date))}</div>
      <h3>${escapeHtml(item.title)}</h3><div class="card-description">${escapeHtml(item.location)} · Up to ${escapeHtml(item.group)} people</div>
      <div class="card-bottom"><div class="card-price"><strong>${escapeHtml(joiningLabel(item))}</strong>${joiningFee(item) ? '<span>Set by the creator</span>' : ''}</div><button class="card-link" type="button" data-detail="${escapeHtml(item.id)}">${requested ? 'View request' : 'View experience'} ↗</button></div>
    </div></article>`;
}

function cardsMarkup() {
  const term = search.trim().toLowerCase();
  const items = [...state.created, ...examples].filter(item => (category === 'All' || item.category === category) && [item.title, item.city, item.category, item.location].some(value => String(value).toLowerCase().includes(term)));
  return items.length ? items.map(card).join('') : '<div class="empty">No experiences match your search. Try another category or search term.</div>';
}

function discover() {
  return `<div class="discovery-greeting"><h1>Discover Dubai</h1><span>Welcome back, ${escapeHtml(state.name)}</span></div>
    <div class="welcome">${motionMedia(images.skyline, films.skyline)}<div class="welcome-copy"><span class="eyebrow">Downtown Dubai</span><h2>A night above<br><em>the city.</em></h2><button class="primary" type="button" data-detail="skyline">View experience <span aria-hidden="true">↗</span></button></div>${motionControl(films.skyline)}</div>
    <div class="discover-head"><h2>Explore experiences</h2><label><span class="sr-only">Search experiences</span><input class="search-input" type="search" id="search" placeholder="Search experiences" value="${escapeHtml(search)}"></label></div>
    <div class="filters" aria-label="Filter by category">${types.map(type => `<button type="button" class="filter${category === type ? ' active' : ''}" data-category="${type}" aria-pressed="${category === type}">${type}</button>`).join('')}</div>
    <div class="cards" id="cards">${cardsMarkup()}</div>`;
}

function detail(item) {
  if (!item) return '<div class="empty">This sample experience is no longer available. <button class="card-link" data-go="discover">Return to discover →</button></div>';
  const requested = state.requests.includes(item.id);
  const own = state.created.some(created => created.id === item.id);
  const film = films[item.id];
  return `<div class="screen-wrap detail-wrap"><button class="back" type="button" data-go="${escapeHtml(returnView)}">← Back to ${returnView === 'plans' ? 'your plans' : returnView === 'notifications' ? 'notifications' : 'discover'}</button>
    ${own ? `<div class="preview-toggle"><span>${guestPreview ? 'Guest preview' : 'Your experience'}</span><button type="button" class="card-link" data-action="toggle-guest">${guestPreview ? 'Back to managing' : 'Preview as guest'} ↗</button></div>` : ''}
    <div class="detail-hero">${motionMedia(item.image, film)}<div class="detail-hero-copy"><span class="eyebrow">${escapeHtml(item.city)} · ${escapeHtml(item.category)}</span><h1 class="detail-title">${escapeHtml(item.title)}</h1><span class="detail-hero-meta">${escapeHtml(dateLabel(item.date))} <span>✳</span> ${escapeHtml(item.location)}</span></div>${motionControl(film)}</div>
    <div class="detail-grid"><div class="detail-main">
      <div class="detail-facts"><div class="fact"><span>HOSTED BY</span><strong>${escapeHtml(item.host)}${own ? ' (you)' : ''}</strong></div><div class="fact"><span>THE GROUP</span><strong>Up to ${escapeHtml(item.group)} people</strong></div><div class="fact"><span>JOINING</span><strong>${escapeHtml(joiningLabel(item))}</strong></div></div>
      <h2>About this experience</h2><p class="detail-story">${escapeHtml(item.description)}</p><h3>What’s included</h3><div class="moment-tags">${item.includes.split(' · ').map(part => `<span>${escapeHtml(part)}</span>`).join('')}</div><h3>Who’s joining</h3><p>${escapeHtml(item.audience)}</p>
      ${own && !guestPreview ? `<div class="funding-summary"><h3>Your funding</h3><p>Budget: ${Number(item.target) > 0 ? escapeHtml(money(item.target)) : 'Not specified'}. ${item.funding === 'friend' || item.funding === 'shared' ? 'Plan with a friend.' : 'Fund it yourself.'}${item.funding === 'friend' && item.friendName ? ` Friend: ${escapeHtml(item.friendName)}${Number(item.friendAmount) > 0 ? ` · planned request ${escapeHtml(money(item.friendAmount))}` : ''}.` : ''}</p><p>Not shown to guests. Stored on this device only.</p></div>` : ''}
    </div><aside class="detail-box"><h3>${escapeHtml(joiningLabel(item))}</h3>${joiningFee(item) ? '<p class="muted">Set and managed by the creator.</p>' : ''}<p class="muted">${escapeHtml(dateLabel(item.date))} · ${escapeHtml(item.location)}<br>Hosted by ${escapeHtml(item.host)}</p>
      ${own ? `<p class="muted">${guestPreview ? 'The join button is illustrative in guest preview.' : 'You created this demo experience on this device.'}</p>${guestPreview ? '<button class="primary wide" type="button" disabled>Request to join ↗</button>' : ''}` : `<button class="primary wide" type="button" data-join="${escapeHtml(item.id)}">${requested ? 'View your request' : 'Request to join'} <span aria-hidden="true">↗</span></button>`}
      <p class="muted">Demo only. No request is sent, no availability is held, and no payment is collected.</p></aside></div></div>`;
}

function create() {
  const values = draft || { title: '', city: 'Dubai', category: 'Yachts', date: futureDate(14), location: '', group: 8, funding: 'self', target: '', audience: '', description: '', joinMode: 'free', joinFee: '', friendName: '', friendAmount: '' };
  const storyFields = `<label class="field"><span>Give your experience a name</span><input name="title" maxlength="70" required placeholder="e.g. A sunset yacht celebration" value="${escapeHtml(values.title)}"></label>
      <div class="form-grid"><label class="field"><span>City</span><input name="city" maxlength="50" required value="${escapeHtml(values.city)}"></label>
      <label class="field"><span>Experience type</span><select name="category">${types.slice(1).map(type => `<option${values.category === type ? ' selected' : ''}>${type}</option>`).join('')}</select></label>
      <label class="field"><span>When</span><input type="date" name="date" min="${futureDate(0)}" required value="${escapeHtml(values.date)}"></label>
      <label class="field"><span>Meeting area</span><input name="location" maxlength="60" required placeholder="e.g. Dubai Marina" value="${escapeHtml(values.location)}"></label></div>
      <label class="field"><span>Set the scene</span><textarea name="description" maxlength="400" required placeholder="What makes this moment unforgettable?">${escapeHtml(values.description)}</textarea></label>`;
  const groupFields = `<label class="field"><span>Group size</span><input type="number" name="group" min="1" max="100" step="1" required value="${escapeHtml(values.group)}"><small>Maximum number of people, including you.</small></label>
      <label class="field"><span>Who would enjoy this?</span><input name="audience" maxlength="100" placeholder="e.g. friends and music lovers" value="${escapeHtml(values.audience)}"><small>Optional. Group preferences would be subject to safety policies and local law.</small></label>
      <div class="funding-choice"><h3>Your funding</h3><p class="funding-note">Your budget and friend’s details are not shown to guests. Use a nickname only; this demo has no account security.</p>
        <label class="field"><span>Plan your funding</span><select name="funding"><option value="self"${values.funding !== 'friend' ? ' selected' : ''}>I’ll fund it myself</option><option value="friend"${values.funding === 'friend' ? ' selected' : ''}>Ask a friend to co-fund</option></select></label>
        <label class="field"><span>Estimated total budget (AED)</span><input type="number" name="target" min="1" max="10000000" step="1" required placeholder="e.g. 8000" value="${escapeHtml(values.target)}"><small>For your planning only in this demo.</small></label>
        <div id="friend-fields" ${values.funding === 'friend' ? '' : 'hidden'}><label class="field"><span>Friend’s nickname</span><input name="friendName" maxlength="40" placeholder="e.g. Sam" value="${escapeHtml(values.friendName || '')}"><small>Use a nickname only. No invitation will be sent.</small></label><label class="field"><span>Proposed contribution (AED) · optional</span><input type="number" name="friendAmount" min="1" max="10000000" step="1" placeholder="e.g. 2000" value="${escapeHtml(values.friendAmount || '')}"><small>An example request, not a payment or obligation.</small></label></div>
      </div>
      <div class="funding-choice guest-fee"><h3>Joining terms</h3><p class="funding-note">Invite guests with no fee, or set a fee you manage.</p>
        <label class="field"><span>Joining fee</span><select name="joinMode"><option value="free"${values.joinMode !== 'paid' ? ' selected' : ''}>No joining fee</option><option value="paid"${values.joinMode === 'paid' ? ' selected' : ''}>Set a fee per guest</option></select></label>
        <label class="field" id="join-fee-field" ${values.joinMode === 'paid' ? '' : 'hidden'}><span>Creator-set joining fee per guest (AED)</span><input type="number" name="joinFee" min="1" max="10000000" step="1" placeholder="e.g. 250" value="${escapeHtml(values.joinFee || '')}"><small>Shown to guests as an example. No payment is collected in the demo.</small></label>
      </div>`;
  return `<div class="screen-wrap task-wrap"><div class="screen-heading"><h1 class="create-title">Create an experience</h1></div>
    <div class="create-progress" aria-label="Creation progress"><span class="${createStep === 1 ? 'current' : 'complete'}"${createStep === 1 ? ' aria-current="step"' : ''}>Details</span><span class="${createStep === 2 ? 'current' : ''}"${createStep === 2 ? ' aria-current="step"' : ''}>People &amp; funding</span><span>Review</span></div>
    <div class="create-layout"><form class="form-panel" id="create-form"><h2 class="form-title">${createStep === 1 ? 'Experience details' : 'People & funding'}</h2>
      ${createStep === 1 ? storyFields : groupFields}
      <p class="field-error" id="create-error" role="alert"></p><div class="actions-row">${createStep === 2 ? '<button class="secondary" type="button" data-action="create-back">← Back</button>' : ''}<button class="primary" type="submit">${createStep === 1 ? 'Continue to the people' : 'Review your experience'} <span aria-hidden="true">↗</span></button></div>
    </form></div></div>`;
}

function review() {
  if (!draft) return create();
  const rows = [
    ['Experience', draft.title], ['Location', `${draft.location}, ${draft.city}`], ['Date', dateLabel(draft.date)],
    ['Group size', `Up to ${draft.group} people, including you`],
    ['Joining terms', joiningLabel(draft)],
    ['Who it’s for', draft.audience || 'Open to everyone'], ['Your idea', draft.description]
  ];
  const planning = [
    ['Funding', draft.funding === 'friend' ? 'Plan with a friend' : 'Fund it myself'],
    ['Budget', money(draft.target)],
    ...(draft.funding === 'friend' ? [['Friend’s nickname', draft.friendName], ['Proposed contribution', draft.friendAmount ? money(draft.friendAmount) : 'Not specified']] : [])
  ];
  return `<div class="screen-wrap task-wrap"><button class="back" type="button" data-go="create">← Edit details</button><div class="screen-heading"><h1 class="screen-title">Review experience</h1></div><div class="create-layout"><div class="form-panel"><h2 class="form-title">Visible to guests</h2><dl class="review-list">${rows.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl><div class="funding-summary"><h2 class="form-title">Your funding</h2><dl class="review-list">${planning.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl><p>Not shown to guests. Stored in this browser, without account security.</p></div><p class="transaction-note">Demo: publishing saves to this device only. No invitations, provider requests or payments are sent.</p><div class="actions-row"><button type="button" class="primary" data-action="publish">Publish experience <span aria-hidden="true">↗</span></button><button type="button" class="secondary" data-go="create">Edit details</button></div></div></div></div>`;
}

function join(item) {
  if (!item) return detail(item);
  const requested = state.requests.includes(item.id);
  return `<div class="screen-wrap task-wrap"><button class="back" type="button" data-detail="${escapeHtml(item.id)}">← Back to experience</button><div class="screen-heading"><h1 class="screen-title">${requested ? 'Your request' : 'Request to join'}</h1></div><div class="create-layout"><div class="form-panel"><div class="request-memory"><img src="${escapeHtml(item.image)}" alt=""><div><span class="eyebrow">${escapeHtml(item.city)}</span><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(dateLabel(item.date))} · ${escapeHtml(item.location)}</small></div></div><dl class="review-list"><div><dt>Guest</dt><dd>${escapeHtml(state.name)} · 1 person</dd></div><div><dt>Host</dt><dd>${escapeHtml(item.host)}</dd></div><div><dt>Joining terms</dt><dd>${escapeHtml(joiningLabel(item))}${joiningFee(item) ? ' · set and managed by the creator' : ''}</dd></div><div><dt>Status</dt><dd>${requested ? 'Saved on this device' : 'Ready to request'}</dd></div></dl><p class="transaction-note">Demo only. No request is sent, and nothing is booked or charged.</p><div class="actions-row">${requested ? '<button class="secondary" data-go="plans" type="button">View my plans</button>' : `<button class="primary" type="button" data-confirm-join="${escapeHtml(item.id)}">Confirm request <span aria-hidden="true">↗</span></button>`}</div></div></div></div>`;
}

function plans() {
  const requested = state.requests.map(experience).filter(Boolean);
  return `<div class="screen-wrap"><div class="screen-heading"><h1 class="screen-title">My plans</h1></div>
    <h2 class="subhead">Created by you</h2><div class="cards plan-cards">${state.created.length ? state.created.map(card).join('') : '<div class="empty">Your ideas belong here. <button class="card-link" type="button" data-go="create">Create an experience ↗</button></div>'}</div>
    <h2 class="subhead plan-heading">Join requests</h2><div class="cards plan-cards">${requested.length ? requested.map(card).join('') : '<div class="empty">No requests yet. <button class="card-link" type="button" data-go="discover">Explore Dubai ↗</button></div>'}</div></div>`;
}

function notifications() {
  return `<div class="screen-wrap"><div class="screen-heading"><h1 class="screen-title">Notifications</h1></div>${state.notifications.length ? state.notifications.map(item => `<div class="notification${item.read ? ' read' : ''}"><span class="notification-dot" aria-hidden="true"></span><div class="notification-body"><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p></div>${item.experienceId ? `<button type="button" class="card-link" data-notification="${escapeHtml(item.id)}">View ↗</button>` : `<button type="button" class="card-link" data-read="${escapeHtml(item.id)}">${item.read ? 'Read' : 'Mark read'}</button>`}</div>`).join('') : '<div class="empty">You’re all caught up.</div>'}</div>`;
}

function confirmed() {
  if (!confirmation) return plans();
  return `<div class="confirmation"><div class="confirmation-mark" aria-hidden="true">✓</div><h1>${escapeHtml(confirmation.title)}</h1><p>${escapeHtml(confirmation.text)}</p><div class="actions-row centered"><button class="primary" type="button" data-go="plans">View my plans ↗</button><button class="secondary" type="button" data-go="discover">Explore more</button></div></div>`;
}

function render() {
  if (view === 'login') app.innerHTML = login();
  else {
    const screens = { discover, detail: () => detail(experience(selectedId)), create, review, join: () => join(experience(selectedId)), plans, notifications, confirmed };
    app.innerHTML = shell((screens[view] || discover)());
  }
  const form = document.querySelector('#create-form');
  if (form && createStep === 2) updateFundingFields(form);
  document.querySelectorAll('.cinematic-video').forEach(video => {
    const button = video.parentElement.querySelector('.motion-control');
    const update = () => {
      button.textContent = video.paused ? '▶' : 'Ⅱ';
      button.setAttribute('aria-label', video.paused ? 'Play background video' : 'Pause background video');
    };
    video.addEventListener('play', update);
    video.addEventListener('pause', update);
    video.addEventListener('error', () => { video.hidden = true; button.hidden = true; });
    update();
  });
}

function updateFundingFields(form) {
  const friendFields = form.querySelector('#friend-fields');
  const hasFriend = form.elements.funding.value === 'friend';
  friendFields.hidden = !hasFriend;
  friendFields.querySelectorAll('input').forEach(input => { input.disabled = !hasFriend; });
  form.elements.friendName.required = hasFriend;
  const feeField = form.querySelector('#join-fee-field');
  const hasFee = form.elements.joinMode.value === 'paid';
  feeField.hidden = !hasFee;
  form.elements.joinFee.disabled = !hasFee;
  form.elements.joinFee.required = hasFee;
}

app.addEventListener('submit', event => {
  event.preventDefault();
  if (event.target.id === 'login-form') {
    state.name = new FormData(event.target).get('name').trim() || 'Explorer';
    save();
    go('discover', 'Welcome to the BEYOND demo.');
  } else if (event.target.id === 'create-form') {
    const data = Object.fromEntries(new FormData(event.target));
    draft = { group: 8, funding: 'self', joinMode: 'free', target: '', audience: '', ...draft, ...data };
    if (createStep === 1) {
      if (['title', 'city', 'location', 'description'].some(field => !data[field].trim())) {
        document.querySelector('#create-error').textContent = 'Please complete each required field.';
        return;
      }
      createStep = 2;
      render();
      document.querySelector('#main').focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
      announcement.textContent = 'Now choose your group and funding.';
      return;
    }
    if (draft.funding === 'friend' && !data.friendName.trim()) {
      document.querySelector('#create-error').textContent = 'Enter a nickname for your friend.';
      return;
    }
    draft = { ...draft, title: draft.title.trim(), city: draft.city.trim(), location: draft.location.trim(), audience: draft.audience.trim(), description: draft.description.trim(), group: Number(draft.group), target: Number(draft.target), friendName: draft.funding === 'friend' ? data.friendName.trim() : '', friendAmount: draft.funding === 'friend' && data.friendAmount ? Number(data.friendAmount) : 0, joinFee: draft.joinMode === 'paid' ? Number(data.joinFee) : 0 };
    go('review');
  }
});

app.addEventListener('input', event => {
  if (event.target.id === 'search') {
    search = event.target.value;
    document.querySelector('#cards').innerHTML = cardsMarkup();
  } else if (event.target.form?.id === 'create-form') {
    const form = event.target.form;
    if (createStep === 2) updateFundingFields(form);
    draft = { group: 8, funding: 'self', joinMode: 'free', target: '', audience: '', ...draft, ...Object.fromEntries(new FormData(form)) };
  }
});

app.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.go) {
    if (button.dataset.go === 'discover') { category = 'All'; search = ''; }
    go(button.dataset.go);
  } else if (button.dataset.category) {
    category = button.dataset.category;
    render();
    document.querySelector(`[data-category="${category}"]`)?.focus();
  } else if (button.dataset.detail) {
    if (view !== 'join') returnView = view === 'plans' ? 'plans' : view === 'notifications' ? 'notifications' : 'discover';
    selectedId = button.dataset.detail;
    guestPreview = false;
    go('detail');
  } else if (button.dataset.join) {
    if (state.created.some(item => item.id === button.dataset.join)) return;
    selectedId = button.dataset.join;
    go('join');
  } else if (button.dataset.confirmJoin) {
    const item = experience(button.dataset.confirmJoin);
    if (!item || state.created.some(created => created.id === item.id) || state.requests.includes(item.id)) return;
    state.requests.push(item.id);
    notify('Request saved', `${item.title} is in your plans on this device. No request was sent.`, item.id);
    confirmation = { title: 'Request saved', text: `${item.title} is in your plans. Demo only: no request was sent and nothing was booked or charged.` };
    go('confirmed', 'Demo request saved.');
  } else if (button.dataset.action === 'publish' && draft) {
    const item = { ...draft, id: `created-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, host: state.name, image: images[draft.category === 'Yachts' ? 'yacht' : draft.category === 'Adventure' ? 'desert' : draft.category === 'Live' ? 'music' : draft.category === 'Escapes' ? 'stay' : 'skyline'], audience: draft.audience || 'Open to everyone', includes: 'A creator’s idea · Details to be arranged' };
    state.created.unshift(item);
    draft = null;
    notify('Experience created', `${item.title} is in your plans on this device only.`, item.id);
    confirmation = { title: 'Experience created', text: `${item.title} is in your plans. Demo only: saved on this device, not published to other people.` };
    go('confirmed', 'Demo experience created.');
  } else if (button.dataset.action === 'create-back') {
    draft = { ...draft, ...Object.fromEntries(new FormData(document.querySelector('#create-form'))) };
    createStep = 1;
    render();
    document.querySelector('#main').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  } else if (button.dataset.action === 'toggle-guest') {
    guestPreview = !guestPreview;
    render();
    document.querySelector('[data-action="toggle-guest"]')?.focus();
  } else if (button.dataset.action === 'toggle-motion') {
    const video = button.parentElement.querySelector('.cinematic-video');
    if (video.paused) video.play().catch(() => { announcement.textContent = 'Video playback is unavailable.'; });
    else {
      video.pause();
      button.textContent = '▶';
      button.setAttribute('aria-label', 'Play background video');
    }
  } else if (button.dataset.action === 'signout') {
    state.name = '';
    save();
    go('login');
  } else if (button.dataset.notification) {
    const item = state.notifications.find(entry => entry.id === button.dataset.notification);
    if (!item) return;
    item.read = true;
    save();
    selectedId = item.experienceId;
    guestPreview = false;
    returnView = 'notifications';
    go('detail');
  } else if (button.dataset.read) {
    const item = state.notifications.find(entry => entry.id === button.dataset.read);
    if (item) { item.read = true; save(); render(); }
  }
});

motionPreference.addEventListener('change', event => {
  if (event.matches) {
    document.querySelectorAll('.cinematic-video').forEach(video => video.pause());
    document.querySelectorAll('.motion-control').forEach(button => { button.hidden = true; });
  } else {
    document.querySelectorAll('.cinematic-video:not([hidden])').forEach(video => { video.parentElement.querySelector('.motion-control').hidden = false; });
  }
});

render();
