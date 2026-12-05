// Register PWA Service Worker (path is relative to templates/landing.html)
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('../sw.js');
}

// Background Video Audio Controller
const video = document.getElementById('bg-video');
const btn = document.getElementById('soundToggle');

// Attempts to play with sound if browser permissions allow it
video.muted = false;
video.play().then(() => {
    btn.textContent = "🔊 Mute Audio";
}).catch(() => {
    // Falls back to muted autoplay if browser blocks unmuted video
    video.muted = true;
    video.play();
});

function toggleAudio() {
    if (video.muted) {
        video.muted = false;
        btn.textContent = "🔊 Mute Audio";
    } else {
        video.muted = true;
        btn.textContent = "🔇 Unmute Audio";
    }
}
