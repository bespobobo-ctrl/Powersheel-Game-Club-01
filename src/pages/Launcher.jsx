import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/useGameStore';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Globe, Shield, Activity, Zap, Gamepad2,
    Search, X, Play, Cpu, HardDrive, Clock, Settings, Monitor, Thermometer,
    Swords, Joystick, Target, Layout, Trophy
} from 'lucide-react';

const Launcher = () => {
    const { categories, games, bgImage, bgVideo, bgYoutube, marqueeText, pcNumber, clubName, _hasHydrated } = useGameStore();
    const navigate = useNavigate();

    const [focusedIndex, setFocusedIndex] = useState(0);
    const [activeCategory, setActiveCategory] = useState(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [currentTime, setCurrentTime] = useState(new Date());
    const [hwInfo, setHwInfo] = useState({ cpu: 'i9-13900K', gpu: 'RTX 4090' });

    // Handle hydration
    if (!_hasHydrated) return <div style={{ background: '#000', height: '100vh' }} />;

    const [stats, setStats] = useState({ fps: 240, gpu: 45, temp: 52, ram: 4.2, net: 120, ping: 10 });
    const [hoveredGameImage, setHoveredGameImage] = useState(null);

    // Real-time soat
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Telemetriya + System Info
    useEffect(() => {
        const updateStats = async () => {
            if (window.electronAPI?.getSystemInfo) {
                try {
                    const info = await window.electronAPI.getSystemInfo();
                    setHwInfo({
                        cpu: info.cpuModel || 'i9-13900K',
                        gpu: info.gpu || 'RTX 4090'
                    });
                    setStats({
                        fps: Math.floor(Math.random() * 5) + 239,
                        gpu: info.cpuUsage ?? Math.floor(Math.random() * 8) + 35,
                        temp: Math.floor(Math.random() * 3) + 48,
                        ram: info.usedRam ?? (Math.random() * 0.2 + 4.1).toFixed(1),
                        net: Math.floor(Math.random() * 15) + 112,
                        ping: Math.floor(Math.random() * 3) + 9
                    });
                } catch (e) {
                    setStats(prev => ({
                        fps: Math.floor(Math.random() * 5) + 239,
                        gpu: Math.floor(Math.random() * 8) + 35,
                        temp: Math.floor(Math.random() * 3) + 48,
                        ram: (Math.random() * 0.2 + 4.1).toFixed(1),
                        net: Math.floor(Math.random() * 15) + 112,
                        ping: Math.floor(Math.random() * 3) + 9
                    }));
                }
            } else {
                setStats(prev => ({
                    fps: Math.floor(Math.random() * 5) + 239,
                    gpu: Math.floor(Math.random() * 8) + 35,
                    temp: Math.floor(Math.random() * 3) + 48,
                    ram: (Math.random() * 0.2 + 4.1).toFixed(1),
                    net: Math.floor(Math.random() * 15) + 112,
                    ping: Math.floor(Math.random() * 3) + 9
                }));
            }
        };
        updateStats();
        const interval = setInterval(updateStats, 3000);
        return () => clearInterval(interval);
    }, []);

    const themes = {
        online: { color: '#ff3c3c', img: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070' },
        offline: { color: '#00ccff', img: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=2070' },
        strategic: { color: '#ffb400', img: 'https://images.unsplash.com/photo-1614027164847-1b2809eb7b9c?q=80&w=2072' },
        browser: { color: '#39ff14', img: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=2147' }
    };

    // Rasmlarni oldindan yuklash (preload) — bo'limlar o'tishida lag bo'lmasligi uchun
    useEffect(() => {
        Object.values(themes).forEach(t => {
            const img = new Image();
            img.src = t.img;
        });
    }, []);

    const safeCats = Array.isArray(categories) ? categories : [];
    const currentCat = safeCats[focusedIndex] || {};
    const theme = themes[currentCat.id] || { color: '#ffffff' }; // Fallback color
    const accent = theme.color;

    const filteredGames = (games || []).filter(g => {
        const belongs = (!activeCategory || activeCategory === 'all') ? true : g.category === activeCategory;
        const matches = g.name?.toLowerCase()?.includes(search?.toLowerCase());
        return belongs && matches;
    });

    const launch = (game) => {
        if (!game?.path) return;
        if (window.electronAPI) {
            window.electronAPI.onGameError((msg) => alert(`Xatoli: ${msg}`));
            window.electronAPI.launchGame(game.path);
        }
    };

    const getYoutubeId = (url) => {
        if (!url) return null;
        const regExp = /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/;
        const match = url.match(regExp);
        return match ? match[1] : null;
    };

    const ytId = getYoutubeId(bgYoutube);

    // Ikonkalarni xavfsiz tanlash (Gaming Edition)
    const getCatIcon = (id, idx) => {
        if (id === 'online' || idx === 0) return <Swords size={48} />;
        if (id === 'offline' || idx === 1) return <Joystick size={48} />;
        if (id === 'strategic' || idx === 2) return <Target size={48} />;
        if (id === 'browser' || idx === 3) return <Layout size={48} />;
        if (id === 'sports' || idx === 4) return <Trophy size={48} />;
        return <Gamepad2 size={48} />;
    };

    return (
        <div className="app-shell" style={{ '--accent-color': accent }}>

            {/* Background & HUD Layer */}
            <div className="bg-container" style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
                {bgImage && (
                    <div className="bg-layer" style={{
                        backgroundImage: `url(${bgImage})`,
                        opacity: (ytId || bgVideo) ? 0 : (activeCategory ? 0.3 : 0.8),
                        zIndex: 1,
                        transition: 'opacity 0.8s ease'
                    }} />
                )}
                {bgVideo && (
                    <video src={bgVideo} className="bg-layer" muted autoPlay loop style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        opacity: ytId ? 0 : (activeCategory ? 0.3 : 1),
                        zIndex: 2,
                        transition: 'opacity 0.8s ease'
                    }} />
                )}
                {ytId && (
                    <iframe
                        className="bg-layer"
                        style={{
                            width: '100vw',
                            height: '100vh',
                            pointerEvents: 'none',
                            transform: 'scale(1.01)',
                            filter: 'brightness(1.1) contrast(1.1)',
                            opacity: activeCategory ? 0.4 : 1,
                            zIndex: 3,
                            border: 'none'
                        }}
                        src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${ytId}&modestbranding=1&rel=0&iv_load_policy=3&showinfo=0`}
                        allow="autoplay; encrypted-media"
                    />
                )}

                {/* DYNAMIC HOVER BACKGROUND - PREMIUM AAA GRADE */}
                <AnimatePresence>
                    {hoveredGameImage && (
                        <motion.div
                            key="hover-bg"
                            initial={{ opacity: 0, scale: 1.1, filter: 'brightness(0) blur(20px)' }}
                            animate={{
                                opacity: 1,
                                scale: 1,
                                filter: 'brightness(0.5) blur(0px)',
                            }}
                            exit={{ opacity: 0, scale: 1.1, filter: 'brightness(0) blur(20px)' }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                            style={{
                                position: 'fixed',
                                inset: 0,
                                zIndex: 499,
                                overflow: 'hidden'
                            }}
                        >
                            <motion.div
                                animate={{ scale: [1, 1.05] }}
                                transition={{ duration: 10, repeat: Infinity, repeatType: 'reverse', ease: 'linear' }}
                                style={{
                                    position: 'absolute',
                                    inset: '-10%',
                                    backgroundImage: `url(${hoveredGameImage})`,
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                }}
                            />
                            {/* PREMIUM OVERLAYS */}
                            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at center, transparent 20%, rgba(0,0,0,0.8) 100%)' }} />
                            <div className="scanlines" style={{ opacity: 0.1 }} />
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(204,26,26,0.05), transparent, rgba(0,0,0,0.5))', mixBlendMode: 'overlay' }} />
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="hex-grid" style={{ zIndex: 10, opacity: 0.2 }} />
                <div className="vignette" style={{ zIndex: 11 }} />
            </div>

            <header className="nav-header" style={{ position: 'relative', zIndex: 100 }}>
                <motion.div initial={{ x: -20 }} animate={{ x: 0 }} className="brand-logo">
                    <span style={{ color: accent, fontSize: '0.6rem', display: 'block', letterSpacing: '8px', opacity: 0.8 }}>SYSTEM_ONLINE</span>
                    <span style={{ fontWeight: 900 }}>{clubName || 'GAME CLUB 2026'}</span>
                </motion.div>
                <div className="time-display-wrap">
                    <Clock size={16} />
                    <span>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}</span>
                    <button className="admin-btn-minimal" onClick={() => navigate('/admin')}>SYSTEM ACCESS</button>
                </div>
            </header>

            <AnimatePresence>
                {!activeCategory && (
                    <motion.div
                        key="pc-id"
                        initial={{ opacity: 0, x: -50 }}
                        animate={{
                            opacity: 1, x: 0,
                            scale: isMenuOpen ? 0.85 : 1,
                            filter: isMenuOpen ? 'blur(8px)' : 'blur(0px)'
                        }}
                        exit={{ opacity: 0, x: -100 }}
                        className="pc-identity-mega"
                        style={{ zIndex: 50 }}
                    >
                        <motion.button
                            whileHover={{ scale: 1.05, letterSpacing: '5px' }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="cyber-access-btn"
                            style={{
                                background: isMenuOpen ? 'rgba(255,255,255,0.1)' : 'rgba(255,60,60,0.1)',
                                borderColor: accent, color: '#fff'
                            }}
                        >
                            <div className="btn-glow" style={{ background: accent }} />
                            <Zap size={14} fill={isMenuOpen ? accent : "none"} />
                            <span>{isMenuOpen ? 'TIZIMNI YOPISH' : 'O\'YINNI BOSHLASH'}</span>
                        </motion.button>
                        <motion.div
                            className="mega-number"
                            style={{ opacity: isMenuOpen ? 0.3 : 1 }}
                            animate={{
                                textShadow: [
                                    "0 0 20px rgba(255,255,255,0.1)",
                                    "0 0 40px rgba(255,60,60,0.2)",
                                    "0 0 20px rgba(255,255,255,0.1)"
                                ],
                                opacity: isMenuOpen ? 0.3 : [0.8, 1, 0.8]
                            }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                        >
                            {pcNumber || '01'}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {!activeCategory && (
                <main
                    className="hero-slider"
                    style={{ zIndex: 200, pointerEvents: isMenuOpen ? 'all' : 'none' }}
                    onClick={() => isMenuOpen && setIsMenuOpen(false)}
                >
                    <div className="slider-track" style={{ perspective: '2000px', display: 'flex', gap: '30px' }}>
                        <AnimatePresence mode="popLayout">
                            {isMenuOpen && safeCats.map((cat, idx) => (
                                <motion.div
                                    key={cat.id || idx}
                                    initial={{ y: 500, opacity: 0, rotateX: -30, z: -200 }}
                                    animate={{ y: 0, opacity: 1, rotateX: 0, z: 0, scale: idx === focusedIndex ? 1 : 0.9 }}
                                    exit={{ y: 600, opacity: 0, rotateX: 45, transition: { duration: 0.5, delay: idx * 0.05 } }}
                                    transition={{ type: "spring", damping: 20, stiffness: 100, delay: idx * 0.08 }}
                                    className={`cat-card-premium ${idx === focusedIndex ? 'active' : ''}`}
                                    onMouseEnter={() => setFocusedIndex(idx)}
                                    onClick={(e) => {
                                        e.stopPropagation(); // Menyu yopilib ketmasligi uchun
                                        setActiveCategory(cat.id);
                                    }}
                                >
                                    <div className="card-bg-visual" style={{ backgroundImage: `url(${cat.image || themes[cat.id]?.img || ''})` }} />

                                    <div className="cat-icon-container">
                                        <div className="icon-glow-ring" style={{ borderColor: accent }} />
                                        <div className="icon-main-wrap" style={{ color: idx === focusedIndex ? accent : '#fff' }}>
                                            {getCatIcon(cat.id, idx)}
                                        </div>
                                    </div>

                                    <div className="cat-label-box">
                                        <h2 className="cat-title">{cat.name || 'Unknown'}</h2>
                                        <p className="cat-desc">Bu bo'limda quyidagi o'yinlar bilan tanishishingiz mumkin</p>
                                    </div>

                                    <div className="card-h-border" style={{ background: accent }} />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </main>
            )}

            <AnimatePresence>
                {activeCategory && (
                    <motion.section
                        key="view"
                        initial={{ opacity: 0, scale: 0.8, rotateX: -20, z: -500 }}
                        animate={{ opacity: 1, scale: 1, rotateX: 0, z: 0 }}
                        exit={{ opacity: 0, scale: 1.1, rotateX: 20 }}
                        transition={{ type: "spring", damping: 22, stiffness: 100 }}
                        className="category-view"
                    >
                        <div className="view-header">
                            <motion.button
                                whileHover={{ x: -5 }}
                                onClick={() => setActiveCategory(null)}
                                className="btn-close-v3"
                            >
                                <X />
                            </motion.button>
                            <h2 style={{ fontFamily: 'Syncopate', letterSpacing: '8px' }}>
                                {safeCats.find(c => c.id === activeCategory)?.name}
                            </h2>
                            <div className="search-box-v2">
                                <Search className="s-icon" size={18} />
                                <input
                                    placeholder="QIDIRU..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="games-grid-v2">
                            {filteredGames.length > 0 ? filteredGames.map((game, idx) => (
                                <motion.div
                                    key={game.id}
                                    initial={{ y: 100, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.1 + (idx * 0.05) }}
                                    className="game-card-premium"
                                    onMouseEnter={() => setHoveredGameImage(game.image)}
                                    onMouseLeave={() => setHoveredGameImage(null)}
                                    onClick={() => launch(game)}
                                >
                                    {game.image ? (
                                        <img src={game.image} className="g-img" alt={game.name} />
                                    ) : (
                                        <div className="g-no-img" />
                                    )}
                                    <div className="g-info">
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <span style={{ fontSize: '0.45rem', opacity: 0.3 }}>v8.4.2</span>
                                            <div className="feed-status-dot" style={{ width: 6, height: 6 }} />
                                        </div>
                                        <h3 style={{
                                            fontFamily: 'Outfit',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                        }} title={game.name}>
                                            {game.name}
                                        </h3>
                                    </div>
                                </motion.div>
                            )) : (
                                <div style={{
                                    gridColumn: '1 / -1',
                                    height: '400px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    opacity: 0.2,
                                    letterSpacing: '5px',
                                    fontFamily: 'Syncopate'
                                }}>
                                    <Search size={48} style={{ marginBottom: '20px' }} />
                                    <span>NO_GAMES_FOUND_IN_THIS_SECTOR</span>
                                </div>
                            )}
                        </div>
                    </motion.section>
                )}
            </AnimatePresence>

            {!activeCategory && (
                <div className="cyber-hud-dock">
                    <div className="hud-module hud-feed-section">
                        <div className="marquee-wrap">
                            <div className="marquee-content-v4">
                                <span>{marqueeText} // SYSTEM: OPTIMIZED // {marqueeText}</span>
                                <span>{marqueeText} // SYSTEM: OPTIMIZED // {marqueeText}</span>
                            </div>
                        </div>
                    </div>

                    <div className="premium-telemetry-cluster">
                        <div className="t-hardware-specs">
                            <div className="h-badge"><Cpu size={12} /> {hwInfo.cpu}</div>
                            <div className="h-badge"><Monitor size={12} /> {hwInfo.gpu}</div>
                        </div>

                        <div className="t-metrics-grid">
                            <div className="t-metric-card pulse-glow">
                                <span className="m-label">FPS_STABLE</span>
                                <span className="m-value">{stats.fps}</span>
                                <div className="m-progress" style={{ width: '80%', background: accent }} />
                            </div>

                            <div className="t-metric-card">
                                <span className="m-label">GPU_LOAD</span>
                                <span className="m-value">{stats.gpu}%</span>
                                <div className="m-progress" style={{ width: `${stats.gpu}%`, background: accent }} />
                            </div>

                            <div className="t-metric-card">
                                <span className="m-label">RAM_USAGE</span>
                                <span className="m-value">{stats.ram}GB</span>
                                <div className="m-progress" style={{ width: '45%', background: '#fff' }} />
                            </div>

                            <div className="t-metric-card neon-border">
                                <span className="m-label">CORE_TEMP</span>
                                <span className="m-value accent-text">{stats.temp}°C</span>
                                <Thermometer className="m-icon-mini" size={10} />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Launcher;
