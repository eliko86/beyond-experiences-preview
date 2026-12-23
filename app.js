const app = document.querySelector('#app');
const announcement = document.querySelector('#announcement');
const storageKey = 'beyond-app-demo-v1';
const images = {
  skyline: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80',
  yacht: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80',
  desert: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1200&q=80',
  music: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
  stay: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
  jet: 'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=1200&q=80'
};
const types = ['All', 'Celebrations', 'Yachts', 'Adventure', 'Live', 'Escapes'];
const initialNotifications = [
  { id: 'welcome', title: 'Welcome to Dubai', text: 'Your sample city feed is ready. Discover what might be happening around you.', read: false },
  { id: 'yacht', title: 'A sunset worth sharing', text: 'A sample yacht experience is looking for people to join.', experienceId: 'yacht', read: false },
  { id: 'gala', title: 'An iconic night awaits', text: 'See how a creator could bring a skyline celebration to life.', experienceId: 'skyline', read: false }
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
  { id: 'skyline', title: 'A night above the city', city: 'Dubai', category: 'Celebrations', date: futureDate(21), location: 'Downtown Dubai', group: 12, price: 1450, target: 17400, host: 'Maya', image: images.skyline, audience: 'Open to people who love an unforgettable celebration', description: 'Dress up for a skyline dinner, live music and a spectacular celebration above the city. One unforgettable night, shared with people who love to celebrate.', includes: 'Skyline dining · Entertainment · Shared celebration' },
  { id: 'yacht', title: 'Golden hour on the water', city: 'Dubai', category: 'Yachts', date: futureDate(8), location: 'Dubai Marina', group: 8, price: 850, target: 6800, host: 'Alex', image: images.yacht, audience: 'A relaxed group of travelers and friends', description: 'Set sail with a small group for golden hour, good music and the Dubai skyline. A creator brings the idea; everyone can share the experience.', includes: 'Yacht outing · Sunset views · Small group' },
  { id: 'desert', title: 'Under the desert stars', city: 'Dubai', category: 'Adventure', date: futureDate(15), location: 'Dubai desert', group: 10, price: 720, target: 7200, host: 'Layla', image: images.desert, audience: 'Open to curious travelers and locals', description: 'Leave the city lights behind for a desert escape with a beautiful dinner and a night under the stars.', includes: 'Desert journey · Dinner · Stargazing' },
  { id: 'music', title: 'The night we came alive', city: 'Dubai', category: 'Live', date: futureDate(28), location: 'Dubai', group: 6, price: 950, target: 5700, host: 'Sam', image: images.music, audience: 'For people who love live music', description: 'A night built around the energy of live performance, great company and the kind of music you feel long after it ends.', includes: 'Live performance · Evening out · Group experience' },
  { id: 'stay', title: 'A weekend, beautifully spent', city: 'Dubai', category: 'Escapes', date: futureDate(35), location: 'Palm Jumeirah', group: 4, price: 1800, target: 7200, host: 'Nina', image: images.stay, audience: 'For couples or friends seeking a relaxed escape', description: 'Imagine a beautiful hotel stay, a long lunch and time by the water. A little escape from the everyday, without leaving the city.', includes: 'Hotel stay · Dining · Poolside time' },
  { id: 'jet', title: 'Above the ordinary', city: 'Dubai', category: 'Escapes', date: futureDate(45), location: 'Dubai departure', group: 6, price: 6800, target: 40800, host: 'Rami', image: images.jet, audience: 'A small group of travel lovers', description: 'Imagine a private aviation experience paired with an exceptional stay. A shared idea for people who believe the journey should be as memorable as the destination.', includes: 'Private aviation concept · Hotel stay · Shared escape' }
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
let view = state.name ? 'discover' : 'login';
let selectedId = '';
let returnView = 'discover';
let category = 'All';
let search = '';
let draft = null;
let confirmation = null;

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

function experience(id) {
  return [...state.created, ...examples].find(item => item.id === id);
}

function notify(title, text, experienceId) {
  state.notifications.unshift({ id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title, text, experienceId, read: false });
  save();
}

function go(next, message = '') {
  view = next;
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.querySelector('#main')?.focus({ preventScroll: true });
  announcement.textContent = message;
}

function login() {
  return `<div class="login">
    <div class="login-image">
      <a class="brand" href="index.html">BEY<span>O</span>ND<small>EXPERIENCE MORE</small></a>
      <div class="login-image-copy"><span class="eyebrow"><span class="star">✳</span> YOUR WORLD IS WAITING</span><h1>Life is happening.<br><em>Be there.</em></h1><p>Extraordinary experiences. People to share them with. Stories that stay with you.</p></div>
    </div>
    <main class="login-main" id="main" tabindex="-1"><div class="login-form-wrap">
      <span class="eyebrow"><span class="star">✳</span> A FIRST LOOK AT BEYOND</span>
      <h2>Come on <em>in.</em></h2>
      <p class="muted">Discover Dubai, create your own experience and imagine who you could share it with.</p>
      <form id="login-form">
        <label class="field"><span>What should we call you?</span><input name="name" maxlength="32" placeholder="Your first name or a nickname" autocomplete="off"><small>Optional. Please don’t enter sensitive information.</small></label>
        <button class="primary wide" type="submit">Enter the demo <span aria-hidden="true">↗</span></button>
      </form>
      <p class="login-note">Interactive concept only. No account is created. Experiences, people, prices and notifications are examples. Your demo activity stays in this browser.</p>
      <a class="login-back" href="index.html">← Back to BEYOND</a>
    </div></main>
  </div>`;
}

function navButton(target, icon, label) {
  const active = view === target || (target === 'discover' && view === 'detail') || (target === 'create' && view === 'review');
  return `<button type="button" class="nav-button${active ? ' active' : ''}" data-go="${target}"${active ? ' aria-current="page"' : ''}><span aria-hidden="true">${icon}</span> ${label}</button>`;
}

function shell(content) {
  const unread = state.notifications.filter(item => !item.read).length;
  return `<div class="demo-strip">INTERACTIVE CONCEPT · Example experiences, prices and notifications. No real accounts, payments or bookings.</div>
    <header class="topbar">
      <a href="index.html" class="brand" aria-label="BEYOND website">BEY<span>O</span>ND<small>EXPERIENCE MORE</small></a>
      <nav aria-label="Main navigation">${navButton('discover', '✳', 'Discover')}${navButton('create', '◇', 'Create')}${navButton('plans', '♡', 'My plans')}</nav>
      <div class="top-actions"><span class="city">DUBAI, UAE</span><button class="icon-button" type="button" data-go="notifications" aria-label="Notifications${unread ? `, ${unread} unread` : ''}">♧${unread ? `<span class="badge">${unread}</span>` : ''}</button><span class="avatar" aria-label="Demo profile">${escapeHtml(state.name.charAt(0).toUpperCase())}</span></div>
    </header>
    <main class="app-main" id="main" tabindex="-1">${content}</main>
    <footer class="footer-note">BEYOND concept preview · Your activity is stored only on this device. <button class="ghost" type="button" data-action="signout">Change demo name</button></footer>
    <nav class="mobile-nav" aria-label="Mobile navigation">${navButton('discover', '✳', 'Discover')}${navButton('create', '◇', 'Create')}${navButton('plans', '♡', 'My plans')}${navButton('notifications', '♧', 'Alerts')}</nav>`;
}

function card(item) {
  const requested = state.requests.includes(item.id);
  return `<article class="card">
    <div class="card-image"><img src="${escapeHtml(item.image)}" alt="" loading="lazy"><span class="image-tag">${escapeHtml(item.category)} · EXAMPLE</span></div>
    <div class="card-body"><div class="card-meta">${escapeHtml(item.city)} · ${escapeHtml(dateLabel(item.date))}</div>
      <h3>${escapeHtml(item.title)}</h3><div class="card-description">${escapeHtml(item.location)} · Up to ${escapeHtml(item.group)} people</div>
      <div class="card-bottom"><div class="card-price"><strong>${item.funding === 'self' ? 'Creator funded' : money(item.price)}</strong><span>${item.funding === 'self' ? 'Example' : 'example / person'}</span></div><button class="card-link" type="button" data-detail="${escapeHtml(item.id)}">${requested ? 'View request' : 'Explore'} ↗</button></div>
    </div></article>`;
}

function cardsMarkup() {
  const term = search.trim().toLowerCase();
  const items = [...state.created, ...examples].filter(item => (category === 'All' || item.category === category) && [item.title, item.city, item.category, item.location].some(value => String(value).toLowerCase().includes(term)));
  return items.length ? items.map(card).join('') : '<div class="empty">No experiences match your search. Try another category or search term.</div>';
}

function discover() {
  return `<div class="welcome"><div class="welcome-copy"><span class="eyebrow"><span class="star">✳</span> DUBAI IS CALLING</span><h1>Hello, ${escapeHtml(state.name)}.<br><em>Let’s go beyond.</em></h1><p>A city full of moments worth living. Discover one, or create one of your own.</p><button class="primary" type="button" data-go="create">Create an experience <span aria-hidden="true">↗</span></button></div><span class="welcome-aside">EXPERIENCE MORE · DUBAI</span></div>
    <div class="discover-head"><div><span class="eyebrow"><span class="star">✳</span> THE DUBAI EDIT</span><h2>Find your next story.</h2><p>Six illustrative experiences. Choose one to explore the journey.</p></div><label><span class="sr-only">Search experiences</span><input class="search-input" type="search" id="search" placeholder="Search experiences..." value="${escapeHtml(search)}"></label></div>
    <div class="filters" aria-label="Filter by category">${types.map(type => `<button type="button" class="filter${category === type ? ' active' : ''}" data-category="${type}" aria-pressed="${category === type}">${type}</button>`).join('')}</div>
    <div class="cards" id="cards">${cardsMarkup()}</div>`;
}

function detail(item) {
  if (!item) return '<div class="empty">This sample experience is no longer available. <button class="card-link" data-go="discover">Return to discover →</button></div>';
  const requested = state.requests.includes(item.id);
  const own = state.created.some(created => created.id === item.id);
  return `<div class="screen-wrap"><button class="back" type="button" data-go="${escapeHtml(returnView)}">← Back</button>
    <div class="detail-hero"><img src="${escapeHtml(item.image)}" alt=""><div class="detail-hero-copy"><span class="eyebrow">${escapeHtml(item.city)} · ${escapeHtml(item.category)} · EXAMPLE</span><h1 class="detail-title">${escapeHtml(item.title)}</h1><span class="eyebrow">${escapeHtml(dateLabel(item.date))} · ${escapeHtml(item.location)}</span></div></div>
    <div class="detail-grid"><div class="detail-main">
      <div class="detail-facts"><div class="fact"><span>HOSTED BY</span><strong>${escapeHtml(item.host)}${own ? ' (you)' : ' · sample host'}</strong></div><div class="fact"><span>THE GROUP</span><strong>Up to ${escapeHtml(item.group)} people</strong></div><div class="fact"><span>FUNDING</span><strong>${item.funding === 'self' ? 'Creator funded' : 'Shared contribution'}</strong></div></div>
      <h2>The experience</h2><p>${escapeHtml(item.description)}</p><h3>Imagine it includes</h3><p>${escapeHtml(item.includes)}</p><h3>Who it’s for</h3><p>${escapeHtml(item.audience)}</p>
      <div class="safety-note"><strong>Thoughtfully designed, not yet live.</strong> Identity checks, host review, reporting, clear cancellation terms and concierge support are planned features—not active protections in this preview.</div>
    </div><aside class="detail-box"><span class="eyebrow"><span class="star">✳</span> THE IDEA</span><h3>${item.funding === 'self' ? 'Creator funded' : money(item.price)}</h3><p class="muted">${item.funding === 'self' ? 'Illustrative funding by the creator.' : 'Illustrative contribution per person. Not a real price or charge.'}</p><p class="muted">${escapeHtml(dateLabel(item.date))} · ${escapeHtml(item.location)}<br>Hosted by ${escapeHtml(item.host)}</p>
      ${own ? '<p class="muted">You created this demo experience on this device.</p>' : `<button class="primary wide" type="button" data-join="${escapeHtml(item.id)}">${requested ? 'View your request' : 'Request to join'} <span aria-hidden="true">↗</span></button>`}
      <p class="muted">Demo only. No request is sent, no availability is held, and no payment is collected.</p></aside></div></div>`;
}

function create() {
  const values = draft || { title: '', city: 'Dubai', category: 'Yachts', date: futureDate(14), location: '', group: 8, funding: 'shared', target: '', audience: '', description: '' };
  return `<div class="screen-wrap"><div class="screen-heading"><span class="eyebrow"><span class="star">✳</span> YOUR EXPERIENCE STARTS HERE</span><h1 class="create-title">Dream it.<br><em>Bring people together.</em></h1><p>Give your idea a place, a group and a plan. This is a local demo—you won’t publish to other people or book a provider.</p></div>
    <div class="create-layout"><form class="form-panel" id="create-form">
      <label class="field"><span>Experience title</span><input name="title" maxlength="70" required placeholder="e.g. A sunset yacht celebration" value="${escapeHtml(values.title)}"></label>
      <div class="form-grid"><label class="field"><span>City</span><input name="city" maxlength="50" required value="${escapeHtml(values.city)}"></label>
      <label class="field"><span>Experience type</span><select name="category">${types.slice(1).map(type => `<option${values.category === type ? ' selected' : ''}>${type}</option>`).join('')}</select></label>
      <label class="field"><span>When</span><input type="date" name="date" min="${futureDate(0)}" required value="${escapeHtml(values.date)}"></label>
      <label class="field"><span>Meeting area</span><input name="location" maxlength="60" required placeholder="e.g. Dubai Marina" value="${escapeHtml(values.location)}"></label>
      <label class="field"><span>Group size</span><input type="number" name="group" min="1" max="100" step="1" required value="${escapeHtml(values.group)}"><small>Maximum number of people, including you.</small></label>
      <label class="field"><span>Funding</span><select name="funding"><option value="shared"${values.funding === 'shared' ? ' selected' : ''}>Invite contributions</option><option value="self"${values.funding === 'self' ? ' selected' : ''}>Fund it myself</option></select></label></div>
      <label class="field"><span>Estimated total budget (AED)</span><input type="number" name="target" min="1" max="10000000" step="1" required placeholder="e.g. 8000" value="${escapeHtml(values.target)}"><small>For illustration only. No payment will be collected.</small></label>
      <label class="field"><span>Who would enjoy this?</span><input name="audience" maxlength="100" placeholder="e.g. friends and music lovers" value="${escapeHtml(values.audience)}"><small>Optional. Group preferences would be subject to safety policies and local law.</small></label>
      <label class="field"><span>Describe the experience</span><textarea name="description" maxlength="400" required placeholder="What makes this moment unforgettable?">${escapeHtml(values.description)}</textarea></label>
      <p class="field-error" id="create-error" role="alert"></p><button class="primary" type="submit">Review your experience <span aria-hidden="true">↗</span></button>
    </form><aside class="summary-panel"><span class="eyebrow"><span class="star">✳</span> THE BIG IDEA</span><h3>Made for sharing.</h3><p>Imagine a celebration for two, a shared yacht or a group trip. You decide the idea and how it’s funded.</p><ul><li>Pick a city and your ideal group.</li><li>Fund it yourself or invite contributions.</li><li>Preview how people might discover it.</li></ul><p>Provider offers, approval and payments are not connected in this demo.</p></aside></div></div>`;
}

function review() {
  if (!draft) return create();
  const price = draft.target / draft.group;
  const rows = [
    ['Experience', draft.title], ['Location', `${draft.location}, ${draft.city}`], ['Date', dateLabel(draft.date)],
    ['Group size', `Up to ${draft.group} people, including you`],
    ['Funding', draft.funding === 'self' ? 'Funded by creator' : 'Shared contributions'],
    ['Example budget', money(draft.target)],
    ['Illustrative share', draft.funding === 'shared' ? `${money(price)} per person if split equally` : 'Not applicable'],
    ['Who it’s for', draft.audience || 'Open to everyone'], ['Your idea', draft.description]
  ];
  return `<div class="screen-wrap"><button class="back" type="button" data-go="create">← Edit your idea</button><div class="screen-heading"><span class="eyebrow"><span class="star">✳</span> PREVIEW YOUR IDEA</span><h1 class="screen-title">This is where<br><em>the story begins.</em></h1><p>Review your sample experience before adding it to your local demo.</p></div><div class="create-layout"><div class="form-panel"><dl class="review-list">${rows.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl><div class="safety-note">The experience will be visible only in this browser. No one else is notified, no provider is contacted, and no money is collected.</div><div class="actions-row"><button type="button" class="primary" data-action="publish">Add to my demo <span aria-hidden="true">↗</span></button><button type="button" class="secondary" data-go="create">Edit details</button></div></div><aside class="summary-panel"><h3>Imagine what’s next.</h3><p>In the future, BEYOND could help a creator bring together provider offers, concierge support and a community of guests.</p></aside></div></div>`;
}

function join(item) {
  if (!item) return detail(item);
  const requested = state.requests.includes(item.id);
  return `<div class="screen-wrap"><button class="back" type="button" data-detail="${escapeHtml(item.id)}">← Back to experience</button><div class="screen-heading"><span class="eyebrow"><span class="star">✳</span> YOUR REQUEST</span><h1 class="screen-title">${requested ? 'Your demo request' : 'Imagine saying'}<br><em>${requested ? 'is saved.' : 'yes.'}</em></h1><p>${escapeHtml(item.title)} · ${escapeHtml(dateLabel(item.date))} · ${escapeHtml(item.city)}</p></div><div class="create-layout"><div class="form-panel"><dl class="review-list"><div><dt>Guest</dt><dd>${escapeHtml(state.name)} · 1 person</dd></div><div><dt>Host</dt><dd>${escapeHtml(item.host)} · sample creator</dd></div><div><dt>Example contribution</dt><dd>${item.funding === 'self' ? 'Creator funded' : `${money(item.price)} per person`}</dd></div><div><dt>Status</dt><dd>${requested ? 'Demo request saved locally' : 'For illustration only'}</dd></div></dl><div class="safety-note"><strong>Nothing is booked or charged.</strong> This simulates a request only; the host will not receive it and there is no real approval, payment, refund or cancellation process.</div><div class="actions-row">${requested ? '<button class="secondary" data-go="plans" type="button">View my plans</button>' : `<button class="primary" type="button" data-confirm-join="${escapeHtml(item.id)}">Confirm demo request <span aria-hidden="true">↗</span></button>`}</div></div><aside class="summary-panel"><h3>People first.</h3><p>The envisioned platform would let a host review requests and make costs and terms clear before anyone commits.</p></aside></div></div>`;
}

function plans() {
  const requested = state.requests.map(experience).filter(Boolean);
  return `<div class="screen-wrap"><div class="screen-heading"><span class="eyebrow"><span class="star">✳</span> YOUR WORLD</span><h1 class="screen-title">Your <em>plans.</em></h1><p>Your demo creations and join requests live only in this browser. Nothing here is a real booking.</p></div>
    <h2 class="subhead">Created by you</h2><div class="cards plan-cards">${state.created.length ? state.created.map(card).join('') : '<div class="empty">Your ideas belong here. <button class="card-link" type="button" data-go="create">Create an experience ↗</button></div>'}</div>
    <h2 class="subhead plan-heading">Your join requests</h2><div class="cards plan-cards">${requested.length ? requested.map(card).join('') : '<div class="empty">You haven’t made a demo request yet. <button class="card-link" type="button" data-go="discover">Explore Dubai ↗</button></div>'}</div></div>`;
}

function notifications() {
  return `<div class="screen-wrap"><div class="screen-heading"><span class="eyebrow"><span class="star">✳</span> YOUR DUBAI FEED</span><h1 class="screen-title">Good things<br><em>are happening.</em></h1><p>Sample in-app notifications to show how city discovery could work. These are not real push alerts.</p></div>${state.notifications.length ? state.notifications.map(item => `<div class="notification${item.read ? ' read' : ''}"><span class="notification-dot" aria-hidden="true"></span><div class="notification-body"><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p></div>${item.experienceId ? `<button type="button" class="card-link" data-notification="${escapeHtml(item.id)}">View ↗</button>` : `<button type="button" class="card-link" data-read="${escapeHtml(item.id)}">${item.read ? 'Read' : 'Mark read'}</button>`}</div>`).join('') : '<div class="empty">No demo notifications yet.</div>'}</div>`;
}

function confirmed() {
  if (!confirmation) return plans();
  return `<div class="confirmation"><div class="confirmation-mark" aria-hidden="true">✳</div><span class="eyebrow"><span class="star">✳</span> DEMO COMPLETE</span><h1>${escapeHtml(confirmation.title)}</h1><p>${escapeHtml(confirmation.text)}</p><div class="actions-row centered"><button class="primary" type="button" data-go="plans">View my plans ↗</button><button class="secondary" type="button" data-go="discover">Explore more</button></div></div>`;
}

function render() {
  if (view === 'login') { app.innerHTML = login(); return; }
  const screens = { discover, detail: () => detail(experience(selectedId)), create, review, join: () => join(experience(selectedId)), plans, notifications, confirmed };
  app.innerHTML = shell((screens[view] || discover)());
}

app.addEventListener('submit', event => {
  event.preventDefault();
  if (event.target.id === 'login-form') {
    state.name = new FormData(event.target).get('name').trim() || 'Explorer';
    save();
    go('discover', 'Welcome to the BEYOND demo.');
  } else if (event.target.id === 'create-form') {
    const data = Object.fromEntries(new FormData(event.target));
    const fields = ['title', 'city', 'location', 'description'];
    if (fields.some(field => !data[field].trim())) {
      document.querySelector('#create-error').textContent = 'Please complete each required field.';
      return;
    }
    if (data.funding === 'shared' && Number(data.group) < 2) {
      document.querySelector('#create-error').textContent = 'Choose at least two people to invite shared contributions.';
      return;
    }
    draft = { ...data, title: data.title.trim(), city: data.city.trim(), location: data.location.trim(), audience: data.audience.trim(), description: data.description.trim(), group: Number(data.group), target: Number(data.target) };
    go('review');
  }
});

app.addEventListener('input', event => {
  if (event.target.id === 'search') {
    search = event.target.value;
    document.querySelector('#cards').innerHTML = cardsMarkup();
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
    go('detail');
  } else if (button.dataset.join) {
    selectedId = button.dataset.join;
    go('join');
  } else if (button.dataset.confirmJoin) {
    const item = experience(button.dataset.confirmJoin);
    if (!item || state.requests.includes(item.id)) return;
    state.requests.push(item.id);
    notify('Your demo request is saved', `Your interest in ${item.title} is saved on this device. No request was sent.`, item.id);
    confirmation = { title: 'The start of a story.', text: `Your demo request for ${item.title} is saved on this device. Nothing has been booked, sent or charged.` };
    go('confirmed', 'Demo request saved.');
  } else if (button.dataset.action === 'publish' && draft) {
    const item = { ...draft, id: `created-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, host: state.name, image: images[draft.category === 'Yachts' ? 'yacht' : draft.category === 'Adventure' ? 'desert' : draft.category === 'Live' ? 'music' : draft.category === 'Escapes' ? 'stay' : 'skyline'], price: draft.target / draft.group, audience: draft.audience || 'Open to everyone', includes: 'A creator’s idea · Details to be arranged' };
    state.created.unshift(item);
    draft = null;
    notify('Your demo experience is ready', `${item.title} was added to your demo on this device only.`, item.id);
    confirmation = { title: 'Your idea is ready.', text: `${item.title} is visible only in your demo on this device. No listing or notification was sent to other people.` };
    go('confirmed', 'Demo experience created.');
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
    returnView = 'notifications';
    go('detail');
  } else if (button.dataset.read) {
    const item = state.notifications.find(entry => entry.id === button.dataset.read);
    if (item) { item.read = true; save(); render(); }
  }
});

render();
