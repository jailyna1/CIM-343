// State
let currentActivityFilter = 'All Activities';
let currentUser = null; 
let isPersonalVaultView = false;

let timelineChartInstance = null;
let radarChartInstance = null;

const trackForm = document.getElementById('track-form');
const energySlider = document.getElementById('energyLevel');
const energyDisplay = document.getElementById('energy-display');
const formFeedback = document.getElementById('form-feedback');

const personaCard = document.getElementById('persona-card');
const personaBadge = document.getElementById('persona-badge');
const personaTitle = document.getElementById('persona-title');
const personaTrackMeta = document.getElementById('persona-track-meta');
const personaDesc = document.getElementById('persona-desc');
const personaComparison = document.getElementById('persona-comparison');
const flipResetBtn = document.getElementById('flip-reset-btn');

const filterPills = document.querySelectorAll('.filter-pill');
const liveWallGrid = document.getElementById('live-wall-grid');
const totalCounter = document.getElementById('total-counter');

const loginForm = document.getElementById('login-form');
const loggedOutView = document.getElementById('logged-out-view');
const loggedInView = document.getElementById('logged-in-view');
const currentUserNameEl = document.getElementById('current-user-name');
const btnCampusView = document.getElementById('btn-campus-view');
const btnMyDataView = document.getElementById('btn-my-data-view');
const btnLogout = document.getElementById('btn-logout');

document.addEventListener('DOMContentLoaded', () => {
  energySlider.addEventListener('input', () => {
    energyDisplay.textContent = energySlider.value;
  });

  flipResetBtn.addEventListener('click', () => {
    personaCard.classList.remove('is-flipped');
  });

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      filterPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      currentActivityFilter = pill.dataset.activity;
      isPersonalVaultView = false;
      updateViewToggleButtons();
      fetchAndRenderDashboard();
    });
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Login failed');
        return;
      }

      currentUser = data.user;
      currentUserNameEl.textContent = `${currentUser.displayName} (@${currentUser.username})`;
      loggedOutView.classList.add('hidden');
      loggedInView.classList.remove('hidden');
    } catch (err) {
      console.error('Login error:', err);
    }
  });

  btnCampusView.addEventListener('click', () => {
    isPersonalVaultView = false;
    updateViewToggleButtons();
    fetchAndRenderDashboard();
  });

  btnMyDataView.addEventListener('click', () => {
    if (!currentUser) return;
    isPersonalVaultView = true;
    updateViewToggleButtons();
    fetchAndRenderUserVault(currentUser.username);
  });

  btnLogout.addEventListener('click', () => {
    currentUser = null;
    isPersonalVaultView = false;
    loggedInView.classList.add('hidden');
    loggedOutView.classList.remove('hidden');
    fetchAndRenderDashboard();
  });

  trackForm.addEventListener('submit', handleTrackSubmit);

  fetchAndRenderDashboard();
});

function updateViewToggleButtons() {
  btnCampusView.classList.toggle('active', !isPersonalVaultView);
  btnMyDataView.classList.toggle('active', isPersonalVaultView);
}

async function fetchAndRenderDashboard() {
  try {
    const query = encodeURIComponent(currentActivityFilter);
    const res = await fetch(`/api/tracks?activity=${query}`);
    const data = await res.json();

    renderTimelineChart(data.monthlyMoodCounts);
    renderRadarChart(data.radarDimensions);
    renderLiveWall(data.tracks.slice(0, 6), data.totalTracks, currentActivityFilter);
  } catch (err) {
    console.error('Error loading dashboard:', err);
  }
}

async function fetchAndRenderUserVault(username) {
  try {
    const res = await fetch(`/api/users/${encodeURIComponent(username)}/tracks`);
    const data = await res.json();

    renderTimelineChart(data.monthlyMoodCounts);
    renderRadarChart(data.radarDimensions);
    renderLiveWall(data.tracks.slice(0, 6), data.totalTracks, `@${username}'s Vault`);
  } catch (err) {
    console.error('Error loading user vault:', err);
  }
}

async function handleTrackSubmit(e) {
  e.preventDefault();
  formFeedback.textContent = '';
  formFeedback.classList.remove('error');

  const payload = {
    username: currentUser ? currentUser.username : 'campus_guest',
    songTitle: document.getElementById('songTitle').value,
    artist: document.getElementById('artist').value,
    month: document.getElementById('month').value,
    energyLevel: Number(energySlider.value),
    moodTag: document.getElementById('moodTag').value,
    activity: document.getElementById('activity').value
  };

  try {
    const res = await fetch('/api/tracks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok) {
      formFeedback.classList.add('error');
      formFeedback.textContent = data.details ? data.details.join(' ') : data.error;
      return;
    }

    const { track, sonicPersona, comparison } = data;
    personaBadge.textContent = sonicPersona.badge;
    personaTitle.textContent = sonicPersona.title;
    personaTrackMeta.textContent = `“${track.songTitle}” — ${track.artist} (${track.month})`;
    personaDesc.textContent = sonicPersona.description;
    personaComparison.textContent = comparison.summary;


    personaCard.classList.remove('is-flipped');
    requestAnimationFrame(() => {
      personaCard.classList.add('is-flipped');
    });

    formFeedback.textContent = 'Track pressed to archive! Sonic Persona unlocked.';
    trackForm.reset();
    energySlider.value = 7;
    energyDisplay.textContent = '7';

    if (isPersonalVaultView && currentUser) {
      await fetchAndRenderUserVault(currentUser.username);
    } else {
      await fetchAndRenderDashboard();
    }
  } catch (err) {
    formFeedback.classList.add('error');
    formFeedback.textContent = 'Network error submitting track.';
    console.error(err);
  }
}

function renderTimelineChart(monthlyMoodCounts) {
  const ctx = document.getElementById('timelineChart').getContext('2d');
  const months = ['September', 'October', 'November', 'December'];

  const datasets = [
    {
      label: 'Hype',
      data: months.map((m) => monthlyMoodCounts[m]?.Hype || 0),
      backgroundColor: 'rgba(251, 113, 133, 0.55)',
      borderColor: '#fb7185',
      fill: true,
      tension: 0.35
    },
    {
      label: 'Focus',
      data: months.map((m) => monthlyMoodCounts[m]?.Focus || 0),
      backgroundColor: 'rgba(56, 189, 248, 0.55)',
      borderColor: '#38bdf8',
      fill: true,
      tension: 0.35
    },
    {
      label: 'Nostalgia',
      data: months.map((m) => monthlyMoodCounts[m]?.Nostalgia || 0),
      backgroundColor: 'rgba(167, 139, 250, 0.55)',
      borderColor: '#a78bfa',
      fill: true,
      tension: 0.35
    },
    {
      label: 'Stress',
      data: months.map((m) => monthlyMoodCounts[m]?.Stress || 0),
      backgroundColor: 'rgba(245, 158, 11, 0.55)',
      borderColor: '#f59e0b',
      fill: true,
      tension: 0.35
    },
    {
      label: 'Ambient',
      data: months.map((m) => monthlyMoodCounts[m]?.Ambient || 0),
      backgroundColor: 'rgba(52, 211, 153, 0.55)',
      borderColor: '#34d399',
      fill: true,
      tension: 0.35
    }
  ];

  if (timelineChartInstance) {
    timelineChartInstance.destroy();
  }

  timelineChartInstance = new Chart(ctx, {
    type: 'line',
    data: { labels: months, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          labels: { color: '#d1d5db', font: { family: 'Inter', size: 12 } }
        }
      },
      scales: {
        x: {
          ticks: { color: '#9ca3af' },
          grid: { color: 'rgba(255, 255, 255, 0.06)' }
        },
        y: {
          stacked: true,
          beginAtZero: true,
          ticks: { color: '#9ca3af', stepSize: 2 },
          grid: { color: 'rgba(255, 255, 255, 0.06)' }
        }
      }
    }
  });
}

function renderRadarChart(radarDimensions) {
  const ctx = document.getElementById('radarChart').getContext('2d');
  const labels = ['Energy', 'Focus', 'Stress', 'Nostalgia', 'Hype'];
  const values = labels.map((label) => radarDimensions[label] || 0);

  if (radarChartInstance) {
    radarChartInstance.destroy();
  }

  radarChartInstance = new Chart(ctx, {
    type: 'radar',
    data: {
      labels,
      datasets: [
        {
          label: 'Mood Fingerprint',
          data: values,
          backgroundColor: 'rgba(245, 158, 11, 0.25)',
          borderColor: '#f59e0b',
          pointBackgroundColor: '#fbbf24',
          pointBorderColor: '#0b0c10',
          borderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        r: {
          min: 0,
          max: 10,
          ticks: {
            stepSize: 2,
            color: '#6b7280',
            backdropColor: 'transparent'
          },
          grid: { color: 'rgba(255, 255, 255, 0.1)' },
          angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
          pointLabels: {
            color: '#f3f4f6',
            font: { family: 'Space Grotesk', size: 13, weight: '600' }
          }
        }
      }
    }
  });
}


function renderLiveWall(recentTracks, totalCount, scopeLabel) {
  totalCounter.textContent = `${totalCount} Tracks (${scopeLabel})`;

  if (!recentTracks.length) {
    liveWallGrid.innerHTML = `<p class="panel-subtitle">No tracks logged under this filter yet.</p>`;
    return;
  }

  liveWallGrid.innerHTML = recentTracks
    .map((track) => {
      const energyPct = Math.min(100, Math.max(10, track.energyLevel * 10));
      const personaTitleText = track.sonicPersona?.title || 'The Analog Scholar';

      return `
        <article class="track-card">
          <div>
            <div class="card-top">
              <span class="month-pill">${escapeHTML(track.month)}</span>
              <span class="mood-tag mood-${escapeHTML(track.moodTag)}">${escapeHTML(track.moodTag)}</span>
            </div>
            <h3 class="track-title" style="margin-top: 0.65rem;">${escapeHTML(track.songTitle)}</h3>
            <p class="track-artist">${escapeHTML(track.artist)}</p>
            <p class="track-activity">Activity: ${escapeHTML(track.activity)}</p>
          </div>

          <div>
            <div class="energy-meter" style="margin-bottom: 0.75rem;">
              <div class="energy-meter-label">
                <span>ENERGY OUTPUT</span>
                <span>${track.energyLevel}/10</span>
              </div>
              <div class="energy-bar-bg">
                <div class="energy-bar-fill" style="width: ${energyPct}%"></div>
              </div>
            </div>

            <div class="card-footer">
              <span class="card-persona">${escapeHTML(personaTitleText)}</span>
              <span class="card-user">@${escapeHTML(track.username || 'campus_guest')}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}