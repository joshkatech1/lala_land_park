// Automatically collects all photos in your grid (scales automatically when you add more!)
const items = document.querySelectorAll('.grid-item');
const photoList = Array.from(items).map(item => ({
    src: item.querySelector('img').src,
    caption: item.querySelector('.caption').textContent
}));

const lightbox = document.getElementById('lightbox');
const fullImg = document.getElementById('fullImg');
const fullCaption = document.getElementById('fullCaption');
const swipeZone = document.getElementById('swipeZone');

let currentIndex = 0;
let scale = 1, panX = 0, panY = 0, isDragging = false, startX = 0, startY = 0;
let touchStartX = 0, initialPinch = 0;

function openViewer(index) {
    currentIndex = index;
    updateImage();
    lightbox.style.display = 'flex';
}

function closeViewer() {
    lightbox.style.display = 'none';
}

function updateImage() {
    scale = 1; panX = 0; panY = 0;
    applyTransform();
    fullImg.src = photoList[currentIndex].src;
    fullCaption.textContent = photoList[currentIndex].caption + " (" + (currentIndex + 1) + " of " + photoList.length + ")";
}

function nextPhoto(step) {
    currentIndex = (currentIndex + step + photoList.length) % photoList.length;
    updateImage();
}

function applyTransform() {
    fullImg.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
}

// TOUCH SWIPE & PINCH ZOOM (Mobile / Tablet)
swipeZone.addEventListener('touchstart', e => {
    if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        if (scale > 1) {
            isDragging = true;
            startX = e.touches[0].clientX - panX;
            startY = e.touches[0].clientY - panY;
        }
    } else if (e.touches.length === 2) {
        isDragging = false;
        initialPinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    }
}, { passive: true });

swipeZone.addEventListener('touchmove', e => {
    if (e.touches.length === 1 && isDragging && scale > 1) {
        panX = e.touches[0].clientX - startX;
        panY = e.touches[0].clientY - startY;
        applyTransform();
    } else if (e.touches.length === 2) {
        const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        scale = Math.min(Math.max(1, scale * (dist / initialPinch)), 4);
        if (scale === 1) { panX = 0; panY = 0; }
        initialPinch = dist;
        applyTransform();
    }
}, { passive: true });

swipeZone.addEventListener('touchend', e => {
    isDragging = false;
    if (scale === 1 && e.changedTouches.length === 1) {
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (diff > 50) nextPhoto(1);       // Swipe Left -> Next
        else if (diff < -50) nextPhoto(-1); // Swipe Right -> Previous
    }
});

// MOUSE SWIPE & WHEEL ZOOM (Desktop Testing)
swipeZone.addEventListener('mousedown', e => {
    isDragging = true;
    touchStartX = e.clientX;
    startX = e.clientX - panX;
    startY = e.clientY - panY;
});

window.addEventListener('mousemove', e => {
    if (!isDragging || scale === 1) return;
    panX = e.clientX - startX;
    panY = e.clientY - startY;
    applyTransform();
});

window.addEventListener('mouseup', e => {
    if (!isDragging) return;
    isDragging = false;
    if (scale === 1) {
        const diff = touchStartX - e.clientX;
        if (diff > 50) nextPhoto(1);
        else if (diff < -50) nextPhoto(-1);
    }
});

swipeZone.addEventListener('wheel', e => {
    e.preventDefault();
    scale = e.deltaY < 0 ? Math.min(scale + 0.15, 4) : Math.max(scale - 0.15, 1);
    if (scale === 1) { panX = 0; panY = 0; }
    applyTransform();
}, { passive: false });
