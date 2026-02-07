export const USERS = {
    'admin@example.com': {
        passkey: 'admin123',
        name: 'Platform Admin',
        role: 'admin',
        accessibleVideos: ['v1', 'v2', 'v3']
    },
    'user1@example.com': {
        passkey: 'user123',
        name: 'John Doe',
        role: 'user',
        accessibleVideos: ['v1', 'v2']
    },
    'user2@example.com': {
        passkey: 'user213',
        name: 'Jane Smith',
        role: 'user',
        accessibleVideos: ['v3']
    }
};

export const VIDEOS = {
    'v1': {
        id: 'v1',
        title: 'Big Buck Bunny (HLS)',
        url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
        thumbnail: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=400'
    },
    'v2': {
        id: 'v2',
        title: 'Tears of Steel (4K HLS)',
        url: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
        thumbnail: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&q=80&w=400'
    },
    'v3': {
        id: 'v3',
        title: 'Sintel Trailer',
        url: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
        thumbnail: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&q=80&w=400'
    }
};
