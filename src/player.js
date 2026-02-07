import Hls from 'hls.js';
import { recordPlay, recordDuration } from './analytics.js';

let hls = null;
let currentUserId = null;
let currentVideoId = null;
let lastUpdate = 0;

export function initPlayer(url, token, userId, videoId) {
    const video = document.getElementById('videoElement');
    currentUserId = userId;
    currentVideoId = videoId;
    lastUpdate = 0;

    if (hls) hls.destroy();

    if (Hls.isSupported()) {
        hls = new Hls({
            xhrSetup: (xhr, xhrUrl) => {
                // Skip auth headers for common test streams to avoid CORS blocking
                const exemptDomains = ['test-streams.mux.dev', 'bitdash-a.akamaihd.net', 'unified-streaming.com'];
                const isExempt = exemptDomains.some(d => xhrUrl.includes(d));
                if (!isExempt) {
                    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
                }
            },
            enableWorker: true,
        });

        hls.loadSource(url);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
            console.log('HLS Manifest parsed, attempt playback...');
            recordPlay(currentUserId, currentVideoId);

            // Try to autoplay since this is typically triggered by a user click
            video.play().then(() => {
                console.log('Playback started successfully.');
                updateIconState(true);
            }).catch(err => {
                console.warn('Playback failed/blocked:', err);
                // Fallback: Ensure UI shows "Play" icon
                updateIconState(false);
            });
        });

    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = url;
        video.addEventListener('loadedmetadata', () => {
            recordPlay(currentUserId, currentVideoId);
        });
    }

    setupControls(video);
    setupAntiRecording(userId);
}

function setupAntiRecording(userId) {
    const playerContainer = document.getElementById('playerContainer');
    const watermark = document.getElementById('watermark');
    watermark.textContent = `${userId} | ${new Date().toLocaleDateString()}`;

    // Move watermark periodically to deter recording
    setInterval(() => {
        const x = Math.random() * 70 + 10;
        const y = Math.random() * 70 + 10;
        watermark.style.left = `${x}%`;
        watermark.style.top = `${y}%`;
    }, 5000);

    // Blur video if user switches tabs/loses focus (common anti-recording tactic)
    window.onblur = () => playerContainer.classList.add('security-blur');
    window.onfocus = () => playerContainer.classList.remove('security-blur');
    document.onvisibilitychange = () => {
        if (document.hidden) playerContainer.classList.add('security-blur');
        else playerContainer.classList.remove('security-blur');
    };
}

function updateIconState(isPlaying) {
    const playIcon = document.getElementById('playIcon');
    const pauseIcon = document.getElementById('pauseIcon');
    if (playIcon && pauseIcon) {
        playIcon.style.display = isPlaying ? 'none' : 'block';
        pauseIcon.style.display = isPlaying ? 'block' : 'none';
    }
}

function setupControls(video) {
    const playPauseBtn = document.getElementById('playPauseBtn');
    const progressFill = document.getElementById('progressFill');
    const progressBar = document.getElementById('progressBar');
    const muteBtn = document.getElementById('muteBtn');
    const fullscreenBtn = document.getElementById('fullscreenBtn');

    // Cleanup old listeners if any (re-init)
    video.ontimeupdate = () => {
        const percent = (video.currentTime / video.duration) * 100;
        progressFill.style.width = `${percent}%`;
        document.getElementById('currentTime').textContent = formatTime(video.currentTime);

        // ANALYTICS: Update duration every 5 seconds
        const now = Math.floor(video.currentTime);
        if (now > lastUpdate && now % 5 === 0) {
            recordDuration(currentUserId, currentVideoId, 5);
            lastUpdate = now;
        }
    };

    video.onloadedmetadata = () => {
        document.getElementById('duration').textContent = formatTime(video.duration);
    };

    function togglePlay() {
        if (video.paused) {
            video.play().then(() => updateIconState(true)).catch(console.error);
        } else {
            video.pause();
            updateIconState(false);
        }
    }

    playPauseBtn.onclick = togglePlay;
    video.onclick = togglePlay;

    progressBar.onclick = (e) => {
        const scrubTime = (e.offsetX / progressBar.offsetWidth) * video.duration;
        video.currentTime = scrubTime;
    };

    muteBtn.onclick = () => {
        video.muted = !video.muted;
        muteBtn.style.opacity = video.muted ? '0.5' : '1';
    };

    fullscreenBtn.onclick = () => {
        if (!document.fullscreenElement) {
            video.parentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    };
}

function formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

export function stopPlayer() {
    const video = document.getElementById('videoElement');
    video.pause();
    if (hls) hls.stopLoad();
}
