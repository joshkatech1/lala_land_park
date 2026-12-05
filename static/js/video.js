const lightbox = document.getElementById('videoLightbox');
const fullVideo = document.getElementById('fullVideo');

function openVideo(videoFile) {
    fullVideo.src = videoFile;
    fullVideo.muted = false;   // Forces sound ON
    fullVideo.volume = 1.0;    // Sets volume to 100%
    lightbox.style.display = 'flex';
    
    fullVideo.play().then(() => {
        if (lightbox.requestFullscreen) {
            lightbox.requestFullscreen().catch(() => {});
        } else if (lightbox.webkitRequestFullscreen) {
            lightbox.webkitRequestFullscreen();
        } else if (fullVideo.webkitEnterFullscreen) {
            fullVideo.webkitEnterFullscreen();
        }
    }).catch(err => {
        console.log("Playback error:", err);
    });
}

function closeVideo() {
    fullVideo.pause();
    fullVideo.src = "";
    lightbox.style.display = 'none';

    if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
    }
}

document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && lightbox.style.display === 'flex') {
        closeVideo();
    }
});
