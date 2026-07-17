function updateClock() {
  const now = new Date();
  document.getElementById('currentTime').textContent =
    now.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
}

setInterval(updateClock, 1000);
updateClock();

function updateBackground(condition) {
  const map = VIDEO_MAP[condition] || VIDEO_MAP['Clouds'];
  const video = document.getElementById('bgVideo');

  if (video.querySelector('source').src.includes(map.video)) return;

  video.style.opacity = '0';
  video.poster = map.poster;
  video.querySelector('source[type="video/mp4"]').src = map.video;
  video.load();
  video.play().catch(() => {
    document.body.style.backgroundImage = `url(${map.poster})`;
  });
  video.style.opacity = '1';
}

function renderCard(cardId, data) {
  const card = document.getElementById(cardId);
  card.querySelector('.city-name').textContent = data.city;
  card.querySelector('.temperature').textContent = `${data.temperature}°C`;
  card.querySelector('.condition').textContent = data.description;
  card.querySelector('.details').textContent =
    `Humedad: ${data.humidity}% | Viento: ${data.windSpeed} m/s`;
}

document.addEventListener('card-select', e => {
  const idx = parseInt(e.detail.cardId.replace('card', ''));
  if (window._weatherData?.[idx]) {
    const data = window._weatherData[idx];
    updateBackground(data.condition);
    document.getElementById('cityName').textContent = data.city;
  }
});

async function init() {
  try {
    const data = await fetchAllCities();
    window._weatherData = data;
    data.forEach((d, i) => renderCard(`card${i}`, d));
    updateBackground(data[0].condition);
    document.getElementById('cityName').textContent = data[0].city;
  } catch (err) {
    console.error('Error cargando clima:', err.message);
    document.getElementById('cityName').textContent = 'Error de conexion';
  }
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
    .then(reg => console.log('SW registrado:', reg.scope))
    .catch(err => console.error('SW error:', err));
}

init();

setInterval(init, 10 * 60 * 1000);
