const ANALYTICS_KEY = 'streamvault_stats';

export function recordPlay(userId, videoId) {
    const stats = getStats();
    const key = `${userId}_${videoId}`;

    if (!stats.plays[key]) {
        stats.plays[key] = { count: 0, duration: 0 };
    }

    stats.plays[key].count += 1;
    stats.totalPlays[videoId] = (stats.totalPlays[videoId] || 0) + 1;

    saveStats(stats);
}

export function recordDuration(userId, videoId, durationSeconds) {
    const stats = getStats();
    const key = `${userId}_${videoId}`;

    if (stats.plays[key]) {
        stats.plays[key].duration += durationSeconds;
        saveStats(stats);
    }
}

export function getStats() {
    const data = localStorage.getItem(ANALYTICS_KEY);
    return data ? JSON.parse(data) : { plays: {}, totalPlays: {} };
}

function saveStats(stats) {
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(stats));
}
