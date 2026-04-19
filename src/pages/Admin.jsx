import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/useGameStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Save, ArrowLeft, Image, FolderPlus, Gamepad2, Lock, Upload, Edit3, Play, Video, Search, Activity, HardDrive } from 'lucide-react';

const inputStyle = { width: '100%', padding: '10px 14px', background: '#1a1a1e', border: '1px solid #333', color: 'white', fontSize: '0.9rem', outline: 'none' };
const btnStyle = { padding: '10px 20px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' };

// Rasmni Base64 ga o'tkazuvchi funksiya
const fileToBase64 = (file) => {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
    });
};

// Video/File yuklash komponenti
const MediaUploader = ({ currentMedia, onMediaSet, label, accept = "image/*", icon: Icon = Upload }) => {
    const fileRef = useRef(null);

    const handleFile = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async () => {
            const base64 = reader.result;
            if (window.electronAPI?.saveMedia) {
                const localPath = await window.electronAPI.saveMedia(base64, accept.includes('video') ? 'video' : 'img');
                if (localPath) onMediaSet(localPath);
            } else {
                onMediaSet(base64); // Fallback for dev/browser
            }
        };
        reader.readAsDataURL(file);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.7rem', letterSpacing: '2px', opacity: 0.5 }}>{label}</label>
            <div style={{ display: 'flex', gap: '8px' }}>
                <input type="file" ref={fileRef} accept={accept} onChange={handleFile} style={{ display: 'none' }} />
                <button onClick={() => fileRef.current.click()} style={{ ...btnStyle, background: '#222', color: 'white', border: '1px solid #333', flex: 1, justifyContent: 'center' }}>
                    <Icon size={16} /> {accept.includes('video') ? 'VIDEO' : 'RASM'} YUKLASH
                </button>
            </div>
            {currentMedia && (
                <div style={{ width: '100%', height: '80px', overflow: 'hidden', border: '1px solid #222', marginTop: '4px' }}>
                    {accept.includes('video') ? (
                        <video src={currentMedia} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted />
                    ) : (
                        <img src={currentMedia} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    )}
                </div>
            )}
        </div>
    );
};

const ImageUploader = ({ currentImage, onImageSet, label }) => (
    <MediaUploader currentMedia={currentImage} onMediaSet={onImageSet} label={label} accept="image/*" icon={Upload} />
);

const Admin = () => {
    const navigate = useNavigate();
    const {
        categories, games, bgImage, bgVideo, bgYoutube, bgHistory, marqueeText, clubName, pcNumber, adminLogin, adminPass,
        addCategory, removeCategory, updateCategory, addGame, removeGame, setBgImage, setBgVideo, setBgYoutube, setFromHistory, clearMultimedia,
        setMarqueeText, setClubName, setPcNumber, setAdminLogin, setAdminPass
    } = useGameStore();

    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loginData, setLoginData] = useState({ user: '', pass: '' });
    const [loginError, setLoginError] = useState('');

    const [editingCatId, setEditingCatId] = useState(null);
    const [editingGameId, setEditingGameId] = useState(null);
    const [catForm, setCatForm] = useState({ name: '', image: '' });
    const [gameForm, setGameForm] = useState({ name: '', category: (categories?.[0]?.id) || '', image: '', path: '' });
    const [ytLink, setYtLink] = useState(bgYoutube || '');
    const [activeTab, setActiveTab] = useState('categories');
    const [showSavedMsg, setShowSavedMsg] = useState(false);

    // AI Scanner state
    const [scanResults, setScanResults] = useState([]);
    const [isScanning, setIsScanning] = useState(false);

    const getYoutubeId = (url) => {
        if (!url) return null;
        const regExp = /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/;
        const match = url.match(regExp);
        return match ? match[1] : null;
    };

    const handleBrowse = async (type) => {
        try {
            // Priority 1: window.electronAPI (Modern & Secure)
            if (window.electronAPI && window.electronAPI.browseFile) {
                const path = await window.electronAPI.browseFile(type);
                if (path) setGameForm(prev => ({ ...prev, path }));
            }
            // Priority 2: window.electron (Legacy approach)
            else if (window.electron && window.electron.browseFile) {
                const path = await window.electron.browseFile(type);
                if (path) setGameForm(prev => ({ ...prev, path }));
            }
            // Fallback: Console warning
            else {
                console.warn('Native dialog is only available in Electron mode.');
                const demoPath = type === 'file' ? "C:\\Games\\MyGame\\launcher.exe" : "C:\\Games\\MyGame";
                setGameForm(prev => ({ ...prev, path: demoPath }));
            }
        } catch (err) {
            console.error('File dialog error:', err);
        }
    };

    const runAIScan = () => {
        setIsScanning(true);
        setScanResults([]);

        // Simulyatsiya: Kompyuterni tahlil qilish uchun vaqt kerak
        setTimeout(() => {
            const potentialGames = [
                { name: 'Valorant', path: 'C:\\Riot Games\\VALORANT\\live\\VALORANT.exe', category: 'online', image: 'https://images.contentstack.io/v3/assets/bltb6530b271fddd0b1/blt3f027137a2d9fc41/63bc70102143091090332f14/VAL_Ep6_Homepage_Gold_v1.png' },
                { name: 'Dota 2', path: 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\dota 2 beta\\game\\bin\\win64\\dota2.exe', category: 'online', image: 'https://cdn.akamai.steamstatic.com/apps/dota2/images/dota2_social.jpg' },
                { name: 'Red Dead Redemption 2', path: 'D:\\Games\\RDR2\\RDR2.exe', category: 'offline', image: 'https://images2.alphacoders.com/100/1008674.jpg' },
                { name: 'GTA V', path: 'C:\\Program Files\\Epic Games\\GTAV\\GTAVLauncher.exe', category: 'offline', image: 'https://media-rockstargames-com.akamaized.net/rockstargames-newsite/img/global/games/fob/640/V.jpg' },
                { name: 'Cyberpunk 2077', path: 'D:\\Games\\Cyberpunk 2077\\bin\\x64\\Cyberpunk2077.exe', category: 'offline', image: 'https://images.hdqwalls.com/download/cyberpunk-2077-samurai-4k-2b-2560x1440.jpg' }
            ];

            // Faqat ro'yxatda yo'q o'yinlarni ko'rsatish
            const newGames = potentialGames.filter(pg =>
                !games.some(g => g.name.toLowerCase() === pg.name.toLowerCase())
            );

            setScanResults(newGames);
            setIsScanning(false);
            if (newGames.length === 0) alert('Yangi o\'yinlar topilmadi. Barcha topilgan o\'yinlar allaqachon qo\'shilgan.');
        }, 2000);
    };

    const acceptScanResult = (game) => {
        addGame({ ...game, id: Date.now().toString() });
        setScanResults(prev => prev.filter(g => g.name !== game.name));
    };

    // Safety check for categories and games
    if (!categories || !Array.isArray(categories)) {
        return <div style={{ height: '100vh', background: '#0a0a0c', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>Loading Admin Panel...</div>;
    }

    const bgFileRef = useRef(null);

    const handleLogin = () => {
        if (loginData.user === adminLogin && loginData.pass === adminPass) {
            setIsLoggedIn(true);
            setLoginError('');
        } else {
            setLoginError('Login yoki parol xato!');
        }
    };

    const handleSaveCategory = () => {
        if (!catForm.name.trim()) return;

        if (editingCatId) {
            updateCategory(editingCatId, catForm);
            setEditingCatId(null);
        } else {
            addCategory(catForm);
        }
        setCatForm({ name: '', image: '' });
    };

    const startEditCategory = (cat) => {
        setEditingCatId(cat.id);
        setCatForm({ name: cat.name, image: cat.image || '' });
    };

    const handleSaveGame = () => {
        if (!gameForm.name.trim() || !gameForm.category) return;

        if (editingGameId) {
            updateGame(editingGameId, gameForm);
            setEditingGameId(null);
        } else {
            addGame(gameForm);
        }
        setGameForm({ name: '', category: categories[0]?.id || '', image: '', path: '' });
    };

    const startEditGame = (game) => {
        setEditingGameId(game.id);
        setGameForm({
            name: game.name,
            category: game.category,
            image: game.image || '',
            path: game.path || ''
        });
    };

    const handleBgUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const base64 = await fileToBase64(file);
        if (window.electronAPI?.saveMedia) {
            const localPath = await window.electronAPI.saveMedia(base64, 'bg');
            if (localPath) setBgImage(localPath);
        } else {
            setBgImage(base64);
        }
    };

    // ===== LOGIN =====
    if (!isLoggedIn) {
        return (
            <div style={{ height: '100vh', background: '#0a0a0c', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div style={{ background: '#111', border: '1px solid #222', padding: '50px 40px', width: '380px', textAlign: 'center' }}>
                    <Lock size={48} color="#cc1a1a" style={{ marginBottom: '20px' }} />
                    <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.2rem', letterSpacing: '4px', marginBottom: '30px', color: 'white' }}>ADMIN KIRISH</h2>
                    <input placeholder="LOGIN" value={loginData.user} onChange={e => setLoginData({ ...loginData, user: e.target.value })} style={{ ...inputStyle, marginBottom: '12px', textAlign: 'center', letterSpacing: '3px' }} />
                    <input type="password" placeholder="PAROL" value={loginData.pass} onChange={e => setLoginData({ ...loginData, pass: e.target.value })} onKeyDown={e => e.key === 'Enter' && handleLogin()} style={{ ...inputStyle, marginBottom: '20px', textAlign: 'center', letterSpacing: '3px' }} />
                    {loginError && <p style={{ color: '#cc1a1a', fontSize: '0.8rem', marginBottom: '15px' }}>{loginError}</p>}
                    <button onClick={handleLogin} style={{ ...btnStyle, background: '#cc1a1a', color: 'white', width: '100%', justifyContent: 'center', letterSpacing: '3px' }}>KIRISH</button>
                    <button onClick={() => navigate('/')} style={{ ...btnStyle, background: 'none', color: '#666', width: '100%', justifyContent: 'center', marginTop: '15px', border: '1px solid #333' }}><ArrowLeft size={16} /> ORQAGA</button>
                </div>
            </div>
        );
    }

    // ===== ADMIN PANEL =====
    return (
        <div style={{ height: '100vh', background: '#0a0a0c', display: 'flex', flexDirection: 'column', color: 'white' }}>

            {/* Header */}
            <div style={{ padding: '20px 40px', borderBottom: '1px solid #1a1a1e', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <button onClick={() => navigate('/')} style={{ ...btnStyle, background: '#1a1a1e', color: 'white', border: '1px solid #333' }}><ArrowLeft size={16} /> LAUNCHER</button>
                    <h1 style={{ fontFamily: 'Orbitron', fontSize: '1rem', letterSpacing: '5px' }}>ADMIN PANEL</h1>
                </div>
                <button onClick={() => setIsLoggedIn(false)} style={{ ...btnStyle, background: 'rgba(204,26,26,0.15)', color: '#cc1a1a', border: '1px solid rgba(204,26,26,0.3)' }}>CHIQISH</button>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', borderBottom: '1px solid #1a1a1e' }}>
                {[
                    { key: 'categories', label: "BO'LIMLAR", icon: <FolderPlus size={16} /> },
                    { key: 'games', label: "O'YINLAR", icon: <Gamepad2 size={16} /> },
                    { key: 'background', label: 'ORQA FON', icon: <Image size={16} /> },
                    { key: 'settings', label: 'SOZLAMALAR', icon: <Save size={16} /> }
                ].map(tab => (
                    <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{ ...btnStyle, background: activeTab === tab.key ? '#cc1a1a' : 'transparent', color: activeTab === tab.key ? 'white' : '#666', padding: '15px 30px', letterSpacing: '2px', fontSize: '0.75rem' }}>
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div style={{ flex: 1, padding: '30px 40px', overflowY: 'auto' }}>

                {/* BO'LIMLAR */}
                {activeTab === 'categories' && (
                    <div>
                        <div style={{ background: '#111', border: '1px solid #1a1a1e', padding: '25px', marginBottom: '30px' }}>
                            <h3 style={{ marginBottom: '20px', fontFamily: 'Orbitron', fontSize: '0.8rem', letterSpacing: '3px' }}>{editingCatId ? "BO'LIMNI TAHRIRLASH" : "YANGI BO'LIM QO'SHISH"}</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', alignItems: 'end' }}>
                                <div>
                                    <label style={{ fontSize: '0.7rem', opacity: 0.5, letterSpacing: '2px', display: 'block', marginBottom: '5px' }}>BO'LIM NOMI</label>
                                    <input placeholder="Masalan: Online O'yinlar" value={catForm.name} onChange={e => setCatForm({ ...catForm, name: e.target.value })} style={inputStyle} />
                                </div>
                                <ImageUploader
                                    label="BO'LIM KVADRATI UCHUN RASM"
                                    currentImage={catForm.image}
                                    onImageSet={(img) => setCatForm({ ...catForm, image: img })}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                                <button onClick={handleSaveCategory} style={{ ...btnStyle, background: '#cc1a1a', color: 'white' }}>
                                    {editingCatId ? <Save size={16} /> : <Plus size={16} />}
                                    {editingCatId ? "SAQLASH" : "QO'SHISH"}
                                </button>
                                {editingCatId && (
                                    <button onClick={() => { setEditingCatId(null); setCatForm({ name: '', image: '' }); }} style={{ ...btnStyle, background: '#222', color: 'white', border: '1px solid #333' }}>BEKOR QILISH</button>
                                )}
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {(categories || []).map(cat => (
                                <div key={cat.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 20px', background: '#111', border: '1px solid #1a1a1e' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                        {cat.image ? (
                                            <img src={cat.image} alt="" style={{ width: '40px', height: '40px', objectFit: 'cover', border: '1px solid #333' }} />
                                        ) : (
                                            <div style={{ width: '40px', height: '40px', background: '#222', border: '1px solid #333' }} />
                                        )}
                                        <div>
                                            <div style={{ fontWeight: 'bold' }}>{cat.name}</div>
                                            <div style={{ opacity: 0.3, fontSize: '0.7rem' }}>{(games || []).filter(g => g.category === cat.id).length} o'yin</div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button onClick={() => startEditCategory(cat)} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}><Edit3 size={18} /></button>
                                        <button onClick={() => removeCategory(cat.id)} style={{ background: 'none', border: 'none', color: '#cc1a1a', cursor: 'pointer' }}><Trash2 size={18} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* O'YINLAR - PREMUM UI/UX REDESIGN */}
                {activeTab === 'games' && (
                    <div className="animate-fade-in">
                        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.5fr', gap: '40px' }}>

                            {/* Chap tomon: Add/Edit Form */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                                <div style={{ background: '#0a0a0c', border: '1px solid #1a1a1e', padding: '30px', borderRadius: '8px', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}>
                                    <h3 style={{ marginBottom: '25px', fontFamily: 'Syncopate', fontSize: '0.65rem', letterSpacing: '4px', color: '#cc1a1a' }}>{editingGameId ? "EDIT_GAME_ENTITY" : "MANUAL_GAME_ENTRY"}</h3>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                        <div>
                                            <label style={{ fontSize: '0.65rem', opacity: 0.4, letterSpacing: '2px', display: 'block', marginBottom: '8px' }}>O'YIN_NOMI</label>
                                            <input
                                                className="admin-input"
                                                placeholder="ENTER_GAME_NAME..."
                                                value={gameForm.name}
                                                onChange={e => setGameForm({ ...gameForm, name: e.target.value })}
                                                style={{ ...inputStyle, border: '1px solid #222' }}
                                            />
                                        </div>

                                        <div>
                                            <label style={{ fontSize: '0.65rem', opacity: 0.4, letterSpacing: '2px', display: 'block', marginBottom: '8px' }}>KLASSIFIKATSIYA (CATEGORY)</label>
                                            <select value={gameForm.category} onChange={e => setGameForm({ ...gameForm, category: e.target.value })} style={{ ...inputStyle, cursor: 'pointer', border: '1px solid #222' }}>
                                                {categories.map(c => <option key={c.id} value={c.id}>{c.name.toUpperCase()}</option>)}
                                            </select>
                                        </div>

                                        <div>
                                            <label style={{ fontSize: '0.65rem', opacity: 0.4, letterSpacing: '2px', display: 'block', marginBottom: '8px' }}>O'YIN_YO'LI (MANUAL_ENTRY_OR_BROWSE)</label>
                                            <div style={{ display: 'flex', gap: '10px' }}>
                                                <input
                                                    className="admin-input"
                                                    placeholder="C:\GAMES\MYGAME\EXE_FILE.EXE..."
                                                    value={gameForm.path}
                                                    onChange={e => setGameForm({ ...gameForm, path: e.target.value })}
                                                    style={{ ...inputStyle, flex: 1, border: '1px solid #222' }}
                                                />
                                                <button onClick={() => handleBrowse('file')} style={{ ...btnStyle, background: '#111', border: '1px solid #333' }} title="Browse">
                                                    <Gamepad2 size={16} />
                                                </button>
                                            </div>
                                        </div>

                                        <ImageUploader label="O'YIN_POSTERI (IMAGE)" currentImage={gameForm.image} onImageSet={(b64) => setGameForm({ ...gameForm, image: b64 })} />

                                        <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                                            <button onClick={handleSaveGame} style={{ ...btnStyle, background: '#cc1a1a', color: 'white', flex: 1, padding: '15px', justifyContent: 'center', letterSpacing: '2px' }}>
                                                {editingGameId ? <Save size={18} /> : <Plus size={18} />} {editingGameId ? "TAHRIRNI SAQLASH" : "RO'YXATGA QO'SHISH"}
                                            </button>
                                            {editingGameId && (
                                                <button onClick={() => { setEditingGameId(null); setGameForm({ name: '', category: categories[0]?.id || '', image: '', path: '' }); }} style={{ ...btnStyle, background: 'transparent', border: '1px solid #333', color: '#666' }}>X</button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* AI AGENT SCANNER */}
                                <div style={{ background: 'rgba(204,26,26,0.03)', border: '1px dashed rgba(204,26,26,0.2)', padding: '25px', borderRadius: '8px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                                        <Activity size={20} color="#cc1a1a" className={isScanning ? "animate-pulse" : ""} />
                                        <h4 style={{ margin: 0, fontFamily: 'Syncopate', fontSize: '0.6rem', letterSpacing: '3px', color: '#cc1a1a' }}>AI_GAME_AGENT [SCANNER]</h4>
                                    </div>
                                    <button onClick={runAIScan} disabled={isScanning} style={{ ...btnStyle, background: isScanning ? '#222' : '#cc1a1a', color: 'white', width: '100%', justifyContent: 'center' }}>
                                        {isScanning ? "TAHLIL QILINMOQDA..." : "SMART SCANNI BOSHLASH"}
                                    </button>

                                    {scanResults.length > 0 && (
                                        <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            {scanResults.map((res, i) => (
                                                <div key={i} style={{ background: '#000', border: '1px solid #1a1a1e', padding: '10px', display: 'flex', alignItems: 'center', gap: '12px', borderRadius: '4px' }}>
                                                    <img src={res.image} style={{ width: '40px', height: '40px', objectFit: 'cover' }} alt="" />
                                                    <div style={{ flex: 1, fontSize: '0.75rem', fontWeight: 'bold' }}>{res.name}</div>
                                                    <button onClick={() => acceptScanResult(res)} style={{ background: '#cc1a1a', border: 'none', color: 'white', padding: '4px 8px', fontSize: '0.6rem', cursor: 'pointer' }}>ADD</button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* O'ng tomon: O'yinlar Ro'yxati Jadvali */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1a1a1e', paddingBottom: '15px' }}>
                                    <h3 style={{ fontFamily: 'Syncopate', fontSize: '0.65rem', letterSpacing: '4px', opacity: 0.5 }}>ACTIVE_GAME_LOG</h3>
                                    <span style={{ fontSize: '0.6rem', color: '#666' }}>{games.length} UNITS_IN_DATABASE</span>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '700px', overflowY: 'auto', paddingRight: '10px' }}>
                                    {games.map(game => (
                                        <motion.div
                                            key={game.id}
                                            whileHover={{ x: 5, background: '#111' }}
                                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 25px', background: '#0a0a0c', border: '1px solid #1a1a1e', borderRadius: '4px', transition: '0.2s' }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                                <div style={{ width: '90px', height: '50px', background: '#111', overflow: 'hidden', border: '1px solid #222' }}>
                                                    {game.image && <img src={game.image} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 'bold', fontSize: '0.9rem', letterSpacing: '1px' }}>{game.name}</div>
                                                    <div style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
                                                        <span style={{ fontSize: '0.6rem', color: '#cc1a1a', fontWeight: 'bold' }}>{categories.find(c => c.id === game.category)?.name.toUpperCase()}</span>
                                                        <span style={{ fontSize: '0.6rem', color: '#444' }}>ID: {game.id}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', gap: '15px' }}>
                                                <button onClick={() => startEditGame(game)} style={{ background: 'none', border: 'none', color: '#444', cursor: 'pointer' }}><Edit3 size={18} /></button>
                                                <button onClick={() => removeGame(game.id)} style={{ background: 'none', border: 'none', color: '#cc1a1a', cursor: 'pointer' }}><Trash2 size={18} /></button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>

                        </div>
                    </div>
                )}

                {/* ORQA FON - TRUE PREMIUM UI */}
                {activeTab === 'background' && (
                    <div className="animate-fade-in" style={{ padding: '10px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(600px, 1.5fr) 1fr', gap: '50px' }}>

                            {/* Chap tomon: Asosiy Preview & Boshqaruv */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
                                <div style={{ position: 'relative' }}>
                                    <h3 style={{ marginBottom: '20px', fontFamily: 'Syncopate', fontSize: '0.8rem', letterSpacing: '6px', color: '#cc1a1a' }}>CURRENT_DISPLAY_LAYER</h3>
                                    <div style={{
                                        width: '100%',
                                        height: '420px',
                                        background: '#0a0a0c',
                                        borderRadius: '12px',
                                        border: '1px solid #1a1a1e',
                                        overflow: 'hidden',
                                        boxShadow: '0 40px 100px rgba(0,0,0,0.8)',
                                        position: 'relative'
                                    }}>
                                        {bgImage && <img src={bgImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                                        {bgVideo && <video src={bgVideo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted autoPlay loop />}
                                        {bgYoutube && (
                                            <iframe
                                                style={{ width: '100%', height: '100%', pointerEvents: 'none', transform: 'scale(1.01)' }}
                                                src={`https://www.youtube.com/embed/${bgYoutube.split('v=')[1]?.split('&')[0] || bgYoutube.split('/').pop()}?autoplay=1&mute=1&controls=0&loop=1&playlist=${bgYoutube.split('v=')[1]?.split('&')[0] || bgYoutube.split('/').pop()}`}
                                                frameBorder="0" allow="autoplay; encrypted-media"
                                            />
                                        )}
                                        {!bgImage && !bgVideo && !bgYoutube && (
                                            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.1, fontSize: '1rem', letterSpacing: '10px' }}>NO_SIGNAL</div>
                                        )}

                                        <div style={{ position: 'absolute', top: '20px', right: '20px' }}>
                                            <button
                                                onClick={clearMultimedia}
                                                style={{ background: 'rgba(204,26,26,0.2)', border: '1px solid #cc1a1a', color: '#fff', padding: '10px 20px', borderRadius: '4px', fontSize: '0.65rem', letterSpacing: '2px', cursor: 'pointer', backdropFilter: 'blur(10px)' }}
                                            >
                                                RESET_SYSTEM
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', background: 'rgba(255,255,255,0.02)', padding: '30px', borderRadius: '12px', border: '1px solid #1a1a1e' }}>
                                    <MediaUploader label="RASM YUKLASH (MAX 2MB)" currentMedia={bgImage} onMediaSet={setBgImage} accept="image/*" icon={Image} />
                                    <MediaUploader label="VIDEO YUKLAH (MP4/WEBM)" currentMedia={bgVideo} onMediaSet={setBgVideo} accept="video/*" icon={Video} />
                                </div>
                            </div>

                            {/* O'ng tomon: YouTube & History */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
                                <div style={{ background: '#0a0a0c', padding: '30px', borderRadius: '12px', border: '1px solid #1a1a1e' }}>
                                    <h3 style={{ marginBottom: '20px', fontFamily: 'Syncopate', fontSize: '0.65rem', letterSpacing: '4px', opacity: 0.5 }}>YOUTUBE_CONNECTION</h3>
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <input
                                            placeholder="https://youtube.com/..."
                                            style={inputStyle}
                                            value={ytLink}
                                            onChange={e => setYtLink(e.target.value)}
                                        />
                                        <button
                                            onClick={() => { if (ytLink) setBgYoutube(ytLink); }}
                                            style={{ ...btnStyle, background: '#cc1a1a', color: 'white', padding: '0 30px' }}
                                        >
                                            <Play size={18} /> CONNECT
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <h3 style={{ marginBottom: '20px', fontFamily: 'Syncopate', fontSize: '0.65rem', letterSpacing: '4px', opacity: 0.5 }}>SYSTEM_HISTORY</h3>

                                    {bgHistory && bgHistory.length > 0 ? (
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
                                            {bgHistory.map((item, idx) => (
                                                <motion.div
                                                    key={idx}
                                                    whileHover={{ scale: 1.05, borderColor: '#cc1a1a' }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() => setFromHistory(item)}
                                                    style={{
                                                        height: '110px', background: '#000', border: '1px solid #1a1a1e', cursor: 'pointer', position: 'relative', overflow: 'hidden', borderRadius: '6px', transition: '0.3s'
                                                    }}
                                                >
                                                    {item.type === 'image' && <img src={item.url} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} />}
                                                    {item.type === 'youtube' && (
                                                        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                                                            <img
                                                                src={`https://i3.ytimg.com/vi/${getYoutubeId(item.url)}/mqdefault.jpg`}
                                                                style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }}
                                                                onError={(e) => { e.target.src = 'https://via.placeholder.com/320x180/000000/cc1a1a?text=YOUTUBE_VIDEO'; }}
                                                                alt=""
                                                            />
                                                            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                <Play size={24} color="#cc1a1a" />
                                                            </div>
                                                        </div>
                                                    )}
                                                    {item.type === 'video' && <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#111' }}><Video size={30} color="#00ffcc" opacity={0.3} /></div>}
                                                    <div style={{ position: 'absolute', bottom: '0', insetInline: 0, padding: '8px', background: 'rgba(0,0,0,0.85)', fontSize: '0.45rem', textAlign: 'center', letterSpacing: '2px', fontFamily: 'Syncopate' }}>{item.type}</div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed #1a1a1e', borderRadius: '12px', opacity: 0.2, fontSize: '0.7rem', letterSpacing: '5px' }}>
                                            DATA_NULL
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* SOZLAMALAR */}
                {activeTab === 'settings' && (
                    <div>
                        <h3 style={{ marginBottom: '30px', fontFamily: 'Orbitron', fontSize: '0.8rem', letterSpacing: '3px' }}>TIZIM SOZLAMALARI</h3>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' }}>
                            <div style={{ background: '#111', border: '1px solid #1a1a1e', padding: '25px' }}>
                                <label style={{ fontSize: '0.7rem', letterSpacing: '2px', opacity: 0.5, display: 'block', marginBottom: '10px' }}>CLUB NOMI</label>
                                <input value={clubName || ''} onChange={e => setClubName(e.target.value)} style={inputStyle} placeholder="Masalan: MEGA PC" />
                            </div>
                            <div style={{ background: '#111', border: '1px solid #1a1a1e', padding: '25px' }}>
                                <label style={{ fontSize: '0.7rem', letterSpacing: '2px', opacity: 0.5, display: 'block', marginBottom: '10px' }}>KOMPYUTER RAQAMI</label>
                                <input value={pcNumber || ''} onChange={e => setPcNumber(e.target.value)} style={inputStyle} placeholder="01" />
                            </div>
                        </div>

                        <div style={{ background: '#111', border: '1px solid #1a1a1e', padding: '25px', marginTop: '25px' }}>
                            <label style={{ fontSize: '0.7rem', letterSpacing: '2px', opacity: 0.5, display: 'block', marginBottom: '10px' }}>YUGURUVCHI MATN (MARQUEE)</label>
                            <textarea value={marqueeText || ''} onChange={e => setMarqueeText(e.target.value)} style={{ ...inputStyle, height: '80px', resize: 'vertical' }} placeholder="GAME CLUB ELITE 2026..." />
                        </div>

                        <h3 style={{ marginTop: '40px', marginBottom: '20px', fontFamily: 'Orbitron', fontSize: '0.8rem', letterSpacing: '3px', color: '#cc1a1a' }}>ADMIN KIRISH MA'LUMOTLARI</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' }}>
                            <div style={{ background: '#111', border: '1px solid rgba(204,26,26,0.2)', padding: '25px' }}>
                                <label style={{ fontSize: '0.7rem', letterSpacing: '2px', opacity: 0.5, display: 'block', marginBottom: '10px' }}>ADMIN LOGIN</label>
                                <input value={adminLogin || ''} onChange={e => setAdminLogin(e.target.value)} style={inputStyle} />
                            </div>
                            <div style={{ background: '#111', border: '1px solid rgba(204,26,26,0.2)', padding: '25px' }}>
                                <label style={{ fontSize: '0.7rem', letterSpacing: '2px', opacity: 0.5, display: 'block', marginBottom: '10px' }}>ADMIN PAROL</label>
                                <input value={adminPass || ''} onChange={e => setAdminPass(e.target.value)} style={inputStyle} />
                            </div>
                        </div>

                        <div style={{ marginTop: '40px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                            <button
                                onClick={() => {
                                    setShowSavedMsg(true);
                                    setTimeout(() => setShowSavedMsg(false), 3000);
                                }}
                                style={{ ...btnStyle, background: '#cc1a1a', color: 'white', padding: '15px 40px', fontSize: '0.8rem', letterSpacing: '2px' }}
                            >
                                <Save size={18} style={{ marginRight: '10px' }} /> SOZLAMALARNI SAQLASH
                            </button>

                            <AnimatePresence>
                                {showSavedMsg && (
                                    <motion.span
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        style={{ color: '#00ffcc', fontSize: '0.8rem', fontWeight: 'bold', letterSpacing: '1px' }}
                                    >
                                        ✓ TIZIM SOZLAMALARI MUVAFFAQIYATLI SAQLANDI!
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </div>

                        <p style={{ marginTop: '25px', fontSize: '0.75rem', opacity: 0.3, letterSpacing: '1px' }}>⚡ Barcha o'zgarishlar avtomatik saqlanadi (Zustand Persist)</p>
                    </div>
                )}

            </div>
        </div>
    );
};

export default Admin;
