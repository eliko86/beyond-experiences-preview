const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('#mobile-menu');

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
  mobileMenu.hidden = isOpen;
});

mobileMenu.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open menu');
    mobileMenu.hidden = true;
  }
});

const videoToggle = document.querySelector('#video-toggle');
const videoNext = document.querySelector('#video-next');
const reelLabel = document.querySelector('#reel-label');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const reel = [
  { label: 'THE ENERGY OF LIVE', src: 'https://videos.pexels.com/video-files/30334313/13003409_1920_1080_30fps.mp4' },
  { label: 'OUT ON THE WATER', src: 'https://videos.pexels.com/video-files/15398522/15398522-hd_1920_1080_30fps.mp4' },
  { label: 'THE JOURNEY BEGINS', src: 'https://videos.pexels.com/video-files/40434665/17277139_2560_1440_30fps.mp4' },
  { label: 'DUBAI LIGHTS UP', src: 'https://videos.pexels.com/video-files/14980079/14980079-hd_1920_1080_24fps.mp4' },
  { label: 'FEEL THE MOMENT', src: 'https://videos.pexels.com/video-files/34059044/14445421_1920_1080_30fps.mp4' },
  { label: 'NEW YORK CELEBRATES', src: 'https://videos.pexels.com/video-files/4689427/4689427-hd_1920_1080_30fps.mp4' }
];
let activeVideo = document.querySelector('#hero-video');
let nextVideo = document.querySelector('#hero-video-next');
let reelIndex = 0;
let nextIndex = 1;
let switching = false;
let userPaused = false;
let failures = 0;

function updateVideoControl() {
  const paused = activeVideo.paused;
  videoToggle.textContent = paused ? '▶' : 'Ⅱ';
  videoToggle.setAttribute('aria-label', paused ? 'Play background video' : 'Pause background video');
}

function prepareNextVideo() {
  nextVideo.src = reel[nextIndex].src;
  nextVideo.preload = 'auto';
  nextVideo.load();
}

async function advanceReel() {
  if (switching || reducedMotion.matches || failures >= reel.length) return;
  switching = true;
  try {
    await nextVideo.play();
    const previous = activeVideo;
    activeVideo = nextVideo;
    nextVideo = previous;
    reelIndex = nextIndex;
    nextIndex = (reelIndex + 1) % reel.length;
    failures = 0;
    activeVideo.classList.add('is-active');
    previous.classList.remove('is-active');
    reelLabel.textContent = reel[reelIndex].label;
    if (userPaused) activeVideo.pause();
    updateVideoControl();
    setTimeout(() => {
      previous.pause();
      prepareNextVideo();
      switching = false;
    }, 1000);
  } catch {
    failures += 1;
    nextIndex = (nextIndex + 1) % reel.length;
    prepareNextVideo();
    switching = false;
  }
}

if (reducedMotion.matches) {
  activeVideo.pause();
  videoToggle.hidden = true;
  videoNext.hidden = true;
} else {
  prepareNextVideo();
  [activeVideo, nextVideo].forEach((video) => {
    video.addEventListener('timeupdate', () => {
      if (video === activeVideo && !userPaused && video.currentTime >= 5) advanceReel();
    });
    video.addEventListener('play', () => {
      if (video === activeVideo) updateVideoControl();
    });
    video.addEventListener('pause', () => {
      if (video === activeVideo) updateVideoControl();
    });
  });
}

videoToggle.addEventListener('click', async () => {
  if (activeVideo.paused) {
    userPaused = false;
    try {
      await activeVideo.play();
    } catch {
      userPaused = true;
      updateVideoControl();
    }
  } else {
    userPaused = true;
    activeVideo.pause();
  }
});

videoNext.addEventListener('click', () => {
  failures = 0;
  advanceReel();
});

const phoneExperiences = {
  skyline: {
    image: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=700&q=80',
    tag: 'THE CITY AFTER DARK',
    title: 'Skyline celebration.',
    description: 'Imagine a dazzling skyline, a beautiful dinner and a countdown worth remembering.',
    includes: 'CITY VIEWS · DINING · LIVE ENTERTAINMENT',
    idea: 'A skyline celebration in Dubai with dinner and live entertainment'
  },
  gala: {
    image: 'https://images.pexels.com/videos/14037398/4-k-footage-aerial-drone-aerial-footage-aerial-view-14037398.jpeg?auto=compress&w=700',
    tag: 'DUBAI · ON THE WATER',
    title: 'Sunset at sea.',
    description: 'Imagine a sunset yacht escape, created for friends or open to others who want to share the experience.',
    includes: 'YACHT · SUNSET · SHARED EXPERIENCE',
    idea: 'A Dubai sunset yacht experience with friends and space for others to join'
  }
};
const phoneHome = document.querySelector('#phone-home');
const phoneDetail = document.querySelector('#phone-detail');
const phoneDetailCta = document.querySelector('#phone-detail-cta');
let lastPreviewButton;

document.querySelectorAll('[data-preview]').forEach((button) => {
  button.addEventListener('click', () => {
    const experience = phoneExperiences[button.dataset.preview];
    lastPreviewButton = button;
    document.querySelector('#phone-detail-image').src = experience.image;
    document.querySelector('#phone-detail-tag').textContent = experience.tag;
    document.querySelector('#phone-detail-title').textContent = experience.title;
    document.querySelector('#phone-detail-description').textContent = experience.description;
    document.querySelector('#phone-detail-includes').textContent = experience.includes;
    phoneDetailCta.dataset.idea = experience.idea;
    phoneHome.hidden = true;
    phoneDetail.hidden = false;
    document.querySelector('.phone-back').focus({ preventScroll: true });
  });
});

document.querySelector('.phone-back').addEventListener('click', () => {
  phoneDetail.hidden = true;
  phoneHome.hidden = false;
  lastPreviewButton?.focus({ preventScroll: true });
});

const idea = document.querySelector('#idea');
const form = document.querySelector('#idea-form');
const result = document.querySelector('#idea-result');
const summary = document.querySelector('#idea-summary');
const copyStatus = document.querySelector('#copy-status');

document.querySelectorAll('[data-prompt]').forEach((button) => {
  button.addEventListener('click', () => {
    idea.value = button.dataset.prompt;
    idea.focus();
  });
});

document.querySelectorAll('[data-idea]').forEach((link) => {
  link.addEventListener('click', () => {
    idea.value = link.dataset.idea;
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const value = idea.value.trim();
  if (!value) {
    idea.value = '';
    idea.reportValidity();
    return;
  }
  summary.textContent = value;
  copyStatus.textContent = '';
  result.hidden = false;
  result.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'nearest' });
});

document.querySelector('#copy-idea').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(summary.textContent);
    copyStatus.textContent = 'Copied.';
  } catch {
    copyStatus.textContent = 'Select the text above to copy it.';
  }
});

document.querySelector('#year').textContent = new Date().getFullYear();
