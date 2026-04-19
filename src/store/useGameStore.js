import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useGameStore = create(
    persist(
        (set, get) => ({
            bgImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=95&w=3840',
            bgVideo: '',
            bgYoutube: '',
            categories: [
                { id: 'online', name: 'Online', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070' },
                { id: 'offline', name: 'Offline', image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=2070' },
                { id: 'strategic', name: 'Strategik', image: 'https://images.unsplash.com/photo-1614027164847-1b2809eb7b9c?q=80&w=2072' },
                { id: 'browser', name: 'Brauzer', image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=2147' },
            ],
            games: [
                { id: 1, name: 'Counter-Strike 2', category: 'online', image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/730/header.jpg', path: 'steam://rungameid/730' },
                { id: 2, name: 'Dota 2', category: 'online', image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/570/header.jpg', path: 'steam://rungameid/570' },
                { id: 3, name: 'GTA V', category: 'offline', image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/271590/header.jpg', path: 'steam://rungameid/271590' },
                { id: 4, name: 'Cyberpunk 2077', category: 'offline', image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/header.jpg', path: 'steam://rungameid/1091500' },
            ],

            bgHistory: [],

            // Background Setters with History
            setBgImage: (url) => set((s) => ({
                bgImage: url,
                bgHistory: [{ url, type: 'image', date: Date.now() }, ...s.bgHistory.filter(h => h.url !== url)].slice(0, 12)
            })),
            setBgVideo: (url) => set((s) => ({
                bgVideo: url,
                bgYoutube: '',
                bgHistory: url.startsWith('http') ? [{ url, type: 'video', date: Date.now() }, ...s.bgHistory.filter(h => h.url !== url)].slice(0, 12) : s.bgHistory
            })),
            setBgYoutube: (url) => set((s) => ({
                bgYoutube: url,
                bgVideo: '',
                bgHistory: [{ url, type: 'youtube', date: Date.now() }, ...s.bgHistory.filter(h => h.url !== url)].slice(0, 12)
            })),
            setFromHistory: (item) => {
                if (item.type === 'image') set({ bgImage: item.url });
                if (item.type === 'video') set({ bgVideo: item.url, bgYoutube: '' });
                if (item.type === 'youtube') set({ bgYoutube: item.url, bgVideo: '' });
            },
            clearMultimedia: () => set({ bgVideo: '', bgYoutube: '' }),

            // Categories
            addCategory: (data) => set((s) => ({ categories: [...s.categories, { ...data, id: Date.now().toString() }] })),
            updateCategory: (id, data) => set((s) => ({ categories: s.categories.map(c => c.id === id ? { ...c, ...data } : c) })),
            removeCategory: (id) => set((s) => ({ categories: s.categories.filter(c => c.id !== id), games: s.games.filter(g => g.category !== id) })),

            // Games
            addGame: (game) => set((s) => ({ games: [...s.games, { ...game, id: Date.now() }] })),
            removeGame: (id) => set((s) => ({ games: s.games.filter(g => g.id !== id) })),
            updateGame: (id, data) => set((s) => ({ games: s.games.map(g => g.id === id ? { ...g, ...data } : g) })),

            marqueeText: 'GAME CLUB ELITE 2026 // PRESTIGE GAMING EXPERIENCE // 8K ULTRA GRAPHICS ENABLED // WELCOME TO THE NEXT LEVEL',
            setMarqueeText: (txt) => set({ marqueeText: txt }),

            clubName: 'GAME CLUB 2026',
            setClubName: (name) => set({ clubName: name }),

            pcNumber: '01',
            setPcNumber: (num) => set({ pcNumber: num }),

            adminLogin: '123',
            adminPass: '123',
            setAdminLogin: (login) => set({ adminLogin: login }),
            setAdminPass: (pass) => set({ adminPass: pass }),

            // Hydration check
            _hasHydrated: false,
            setHasHydrated: (state) => set({ _hasHydrated: state }),
        }),
        {
            name: 'game-club-storage-v2', // Changed name to force reset of old data
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true);
            }
        }
    )
);
