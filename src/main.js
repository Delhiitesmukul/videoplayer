import './style.css';
import { USERS, VIDEOS } from './data.js';
import { getStats } from './analytics.js';
import { initPlayer, stopPlayer } from './player.js';

// Elements
const authScreen = document.getElementById('authScreen');
const mainContent = document.getElementById('mainContent');
const userLibrary = document.getElementById('userLibrary');
const adminPanel = document.getElementById('adminPanel');
const videoGrid = document.getElementById('videoGrid');
const emailInput = document.getElementById('emailInput');
const passkeyInput = document.getElementById('passkeyInput');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const userNameDisplay = document.getElementById('userNameDisplay');
const playerOverlay = document.getElementById('playerOverlay');
const closePlayer = document.getElementById('closePlayer');

let currentUser = null;

function login() {
  const email = emailInput.value;
  const pass = passkeyInput.value;
  const user = USERS[email];

  if (user && user.passkey === pass) {
    currentUser = { ...user, email };
    showView(user.role === 'admin' ? 'admin' : 'library');
  } else {
    document.getElementById('authError').textContent = 'Invalid credentials';
  }
}

function showView(view) {
  authScreen.classList.add('hidden');
  mainContent.classList.remove('hidden');
  userNameDisplay.textContent = currentUser.name;

  if (view === 'admin') {
    adminPanel.classList.remove('hidden');
    userLibrary.classList.add('hidden');
    renderAdminStats();
  } else {
    userLibrary.classList.remove('hidden');
    adminPanel.classList.add('hidden');
    renderLibrary();
  }
}

function renderLibrary() {
  videoGrid.innerHTML = '';
  currentUser.accessibleVideos.forEach(vidId => {
    const video = VIDEOS[vidId];
    const card = document.createElement('div');
    card.className = 'video-card';
    card.innerHTML = `
      <div class="video-thumbnail">
        <img src="${video.thumbnail}" alt="${video.title}">
      </div>
      <div class="video-info">
        <h3>${video.title}</h3>
      </div>
    `;
    card.onclick = () => playVideo(video);
    videoGrid.appendChild(card);
  });
}

function playVideo(video) {
  playerOverlay.classList.remove('hidden');
  initPlayer(video.url, currentUser.passkey, currentUser.email, video.id);
}

function renderAdminStats() {
  const stats = getStats();
  const globalTable = document.getElementById('globalStatsTable');
  const userTable = document.getElementById('userStatsTable');

  globalTable.innerHTML = '';
  Object.keys(VIDEOS).forEach(vidId => {
    const row = `<tr><td>${VIDEOS[vidId].title}</td><td>${stats.totalPlays[vidId] || 0}</td></tr>`;
    globalTable.innerHTML += row;
  });

  userTable.innerHTML = '';
  Object.keys(stats.plays).forEach(key => {
    const [email, vidId] = key.split('_');
    const user = USERS[email];
    const video = VIDEOS[vidId];
    const playData = stats.plays[key];
    const row = `
      <tr>
        <td>${user ? user.name : email}</td>
        <td>${video ? video.title : vidId}</td>
        <td>${playData.count}</td>
        <td>${(playData.duration / 60).toFixed(1)}</td>
      </tr>
    `;
    userTable.innerHTML += row;
  });
}

loginBtn.onclick = login;
logoutBtn.onclick = () => window.location.reload();
closePlayer.onclick = () => {
  playerOverlay.classList.add('hidden');
  stopPlayer();
  if (currentUser.role === 'admin') renderAdminStats();
};

// Global security
document.addEventListener('contextmenu', e => e.preventDefault());
