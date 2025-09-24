const audio = document.getElementById("audio");
const toggleBtn = document.getElementById("toggle");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const muteBtn = document.getElementById("mute");
const volumeSlider = document.getElementById("volume");
const modeBtn = document.getElementById("mode");
const canvas = document.getElementById("visualizer");
const ctx = canvas.getContext("2d");
const progress = document.getElementById("progress");
const trackTitle = document.getElementById("track-title");
const playlist = document.getElementById("playlist");

let audioCtx, analyser, source, dataArray;
let isPlaying = false;
let currentMode = "wave"; // "wave" ou "bars"
let trackIndex = 0;

// Initialisation audio
function initAudio() {
  if (!audioCtx) {
    audioCtx = new AudioContext();
    analyser = audioCtx.createAnalyser();
    source = audioCtx.createMediaElementSource(audio);
    source.connect(analyser);
    analyser.connect(audioCtx.destination);

    analyser.fftSize = 2048;
    dataArray = new Uint8Array(analyser.fftSize);

    draw();
  }
}

// Dessin waveform ou barres
function draw() {
  requestAnimationFrame(draw);

  if (currentMode === "wave") {
    analyser.getByteTimeDomainData(dataArray);
  } else {
    analyser.getByteFrequencyData(dataArray);
  }

  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (currentMode === "wave") {
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#4cafef";
    ctx.beginPath();
    let sliceWidth = canvas.width / dataArray.length;
    let x = 0;

    for (let i = 0; i < dataArray.length; i++) {
      let v = dataArray[i] / 128.0;
      let y = (v * canvas.height) / 2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      x += sliceWidth;
    }
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
  } else {
    // bars
    let barWidth = (canvas.width / dataArray.length) * 2.5;
    let x = 0;
    for (let i = 0; i < dataArray.length; i++) {
      let barHeight = dataArray[i] / 2;
      ctx.fillStyle = `rgb(${barHeight + 100},50,150)`;
      ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
      x += barWidth + 1;
    }
  }
}

// Toggle Play/Pause
toggleBtn.addEventListener("click", () => {
  initAudio();
  if (!isPlaying) {
    audio.play();
    toggleBtn.textContent = "⏸";
  } else {
    audio.pause();
    toggleBtn.textContent = "▶";
  }
  isPlaying = !isPlaying;
});

// Next / Previous
prevBtn.addEventListener("click", () => changeTrack(-1));
nextBtn.addEventListener("click", () => changeTrack(1));

function changeTrack(dir) {
  trackIndex =
    (trackIndex + dir + playlist.options.length) % playlist.options.length;
  audio.src = playlist.options[trackIndex].value;
  trackTitle.textContent = `Now playing: ${playlist.options[trackIndex].text}`;
  audio.play();
  toggleBtn.textContent = "⏸";
  isPlaying = true;
  playlist.selectedIndex = trackIndex;
}

// Playlist selection
playlist.addEventListener("change", () => {
  trackIndex = playlist.selectedIndex;
  audio.src = playlist.value;
  trackTitle.textContent = `Now playing: ${playlist.options[trackIndex].text}`;
  audio.play();
  toggleBtn.textContent = "⏸";
  isPlaying = true;
});

// Volume / Mute
volumeSlider.addEventListener("input", () => {
  audio.volume = volumeSlider.value;
});

muteBtn.addEventListener("click", () => {
  audio.muted = !audio.muted;
  muteBtn.textContent = audio.muted ? "🔇" : "🔈";
});

// Mode waveform / bars
modeBtn.addEventListener("click", () => {
  currentMode = currentMode === "wave" ? "bars" : "wave";
  modeBtn.textContent = currentMode === "wave" ? "🌊" : "📊";
});

// Barre de progression
audio.addEventListener("timeupdate", () => {
  progress.max = Math.floor(audio.duration);
  progress.value = Math.floor(audio.currentTime);
});

progress.addEventListener("input", () => {
  audio.currentTime = progress.value;
});

const dropZone = document.getElementById("drop-zone");

dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
  const file = e.dataTransfer.files[0];
  if (file && file.type === "audio/mpeg") {
    const url = URL.createObjectURL(file);
    audio.src = url;
    trackTitle.textContent = `Now playing: ${file.name}`;
    audio.play();
    toggleBtn.textContent = "⏸";
    isPlaying = true;
  }
});
