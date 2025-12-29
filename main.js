/**
 * Murugar Kovil - Core Application Logic & Data Persistence
 * Handles data storage, navbar interactions, and global error reporting.
 */

// Error Handler Utility
const showMessage = (msg, type = 'info') => {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <span class="toast-icon">${type === 'error' ? '❌' : '✅'}</span>
            <span class="toast-text">${msg}</span>
        </div>
    `;
    document.body.appendChild(toast);

    // Auto remove
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 500);
    }, 4000);
};

// CSS for toasts (injecting if not present)
const injectToastCSS = () => {
    if (document.getElementById('toast-styles')) return;
    const style = document.createElement('style');
    style.id = 'toast-styles';
    style.innerHTML = `
        .toast {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: white;
            padding: 15px 25px;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.15);
            z-index: 9999;
            animation: slideIn 0.3s ease-out;
            border-left: 5px solid #FF9933;
        }
        .toast-error { border-left-color: #d32f2f; }
        .toast-success { border-left-color: #2e7d32; }
        .toast-content { display: flex; align-items: center; gap: 10px; }
        .fade-out { opacity: 0; transform: translateY(20px); transition: all 0.5s; }
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
};

injectToastCSS();

// Data persistence Mock with Error Handling
const db = {
    get: (key) => {
        try {
            const data = localStorage.getItem(key);
            if (!data) return [];
            return JSON.parse(data);
        } catch (e) {
            console.error(`Error reading ${key}:`, e);
            showMessage(`Failed to load ${key}. Data might be corrupted.`, 'error');
            return [];
        }
    },

    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error(`Error saving ${key}:`, e);
            showMessage(`Storage limit exceeded or invalid data. Could not save ${key}.`, 'error');
            return false;
        }
    },

    init: () => {
        try {
            if (!localStorage.getItem('pooja_timings')) {
                localStorage.setItem('pooja_timings', JSON.stringify([
                    { id: 1, time: '06:00 AM', name: 'Ushakala Pooja', category: 'Morning' },
                    { id: 2, time: '08:00 AM', name: 'Kalashandhi Pooja', category: 'Morning' },
                    { id: 3, time: '12:00 PM', name: 'Uchikala Pooja', category: 'Afternoon' },
                    { id: 4, time: '06:00 PM', name: 'Sayarakshai Pooja', category: 'Evening' },
                    { id: 5, time: '08:00 PM', name: 'Arthajama Pooja', category: 'Evening' }
                ]));
            }

            if (!localStorage.getItem('festivals')) {
                localStorage.setItem('festivals', JSON.stringify([
                    { id: 1, name: "Thaipusam", date: "2025-02-11", description: "The most grand festival celebrating the victory of Lord Murugan over Soorapadman.", imageUrl: "https://images.unsplash.com/photo-1590732487082-706f3680e58c?auto=format&fit=crop&q=80" },
                    { id: 2, name: "Pankuni Uthiram", date: "2025-03-14", description: "Celebrating the divine marriage of Lord Murugan and Deivayanai.", imageUrl: "https://images.unsplash.com/photo-1544648181-3bf4356669ba?auto=format&fit=crop&q=80" }
                ]));
            }

            if (!localStorage.getItem('temple_history')) {
                localStorage.setItem('temple_history', JSON.stringify({
                    content: "The Arulmigu Murugar Kovil has stood as a beacon of spirituality for over a thousand years. Dedicated to Lord Murugan, the Tamil God of War and Victory, this temple serves as a sanctuary for millions of devotees. The architecture reflects the Dravidian style, with intricate carvings depicting the life and victories of the Lord."
                }));
            }
            if (!localStorage.getItem('media') || JSON.parse(localStorage.getItem('media')).length === 0) {
                localStorage.setItem('media', JSON.stringify([
                    { id: 1, type: 'image', url: 'https://images.unsplash.com/photo-1544648181-3bf4356669ba?auto=format&fit=crop&q=80', title: 'Moolavar Darshanam', category: 'murugar' },
                    { id: 2, type: 'image', url: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80', title: 'Gopuram Tower', category: 'temple' },
                    { id: 3, type: 'image', url: 'https://images.unsplash.com/photo-1590732487082-706f3680e58c?auto=format&fit=crop&q=80', title: 'Thaipusam Celebration', category: 'festival' }
                ]));
            }
        } catch (e) {
            console.error("Initialization Failed:", e);
            showMessage("Application failed to initialize correctly. Please clear your cache.", "error");
        }
    }
};

// --- Page Specific Renderers ---
const renderers = {
    'index.html': () => {
        // Hero/Home is static in HTML, but we check translations
        initLanguage();
    },
    'history.html': () => {
        const historyText = document.getElementById('history-text');
        if (!historyText) return;
        const historyData = db.get('temple_history');
        historyText.innerHTML = `<p style="font-size: 1.1rem; line-height: 1.8; color: var(--text-main);">${historyData.content}</p>`;
    },
    'pooja.html': () => {
        const poojaList = document.getElementById('pooja-list');
        if (!poojaList) return;
        const timings = db.get('pooja_timings');
        const lang = getLang();
        const t = translations[lang];

        if (timings.length === 0) {
            poojaList.innerHTML = `<p style="text-align:center; padding:3rem; color:#888;">${t.no_data}</p>`;
        } else {
            poojaList.innerHTML = timings.map(p => {
                const catKey = p.category.toLowerCase();
                const displayCat = t[catKey] || p.category;
                return `
                    <div class="devotional-card">
                        <div>
                            <h3 style="color: var(--deep-red);">${p.name}</h3>
                            <p style="font-weight: 600; color: var(--text-main); margin-top:5px;">${p.time}</p>
                        </div>
                        <span class="badge-gold">${displayCat}</span>
                    </div>
                `;
            }).join('');
        }
    },
    'festivals.html': () => {
        const festivalsList = document.getElementById('festivals-list');
        if (!festivalsList) return;
        const festivals = db.get('festivals');
        const lang = getLang();
        const t = translations[lang];

        if (festivals.length === 0) {
            festivalsList.innerHTML = `<p style="grid-column: 1/-1; text-align:center; padding:3rem; color:#888;">${t.no_data}</p>`;
        } else {
            festivalsList.innerHTML = festivals.map(f => `
                <div class="festival-card" style="background:white; border-radius:15px; border-top:5px solid var(--saffron); box-shadow:0 10px 30px rgba(139, 0, 0, 0.08); overflow:hidden;">
                    ${f.imageUrl ? `<img src="${f.imageUrl}" style="width:100%; height:200px; object-fit:cover;">` : ''}
                    <div style="padding:1.5rem;">
                        <span style="color:var(--saffron); font-weight:700; margin-bottom:0.5rem; display:block;">
                            ${new Date(f.date).toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </span>
                        <h3 style="margin-bottom: 0.8rem; color: var(--deep-red);">${f.name}</h3>
                        <p style="color: var(--text-main); font-size: 0.95rem; opacity:0.8; line-height:1.7;">${f.description}</p>
                    </div>
                </div>
            `).join('');
        }
    },
    'gallery.html': () => {
        const container = document.getElementById('general-media-list');
        if (!container) return;
        // Show everything EXCEPT what is strictly for murugar-gallery
        const media = db.get('media').filter(m => m.category !== 'murugar');
        const lang = getLang();
        const t = translations[lang];

        if (media.length === 0) {
            container.innerHTML = `<p style="grid-column: 1/-1; text-align:center; padding:3rem; color:#888;">${t.no_data}</p>`;
            return;
        }

        container.innerHTML = media.map(m => {
            const isYouTube = m.type === 'video' && (m.url.includes('youtube.com') || m.url.includes('youtu.be'));
            let thumbUrl = m.url;
            if (isYouTube) {
                let videoId = '';
                if (m.url.includes('v=')) videoId = m.url.split('v=')[1].split('&')[0];
                else if (m.url.includes('youtu.be/')) videoId = m.url.split('youtu.be/')[1].split('?')[0];
                thumbUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
            }
            let mediaHtml = '';
            if (m.type === 'video' && !isYouTube) {
                mediaHtml = `<video src="${m.url}" muted></video>`;
            } else {
                mediaHtml = `<img src="${thumbUrl}" alt="${m.title}">`;
            }

            return `
                <div class="media-item" onclick="window.openLightbox('${m.url}', '${m.type}')">
                    ${mediaHtml}
                    ${m.type === 'video' ? '<div style="position:absolute; top:50%; left:50%; transform:translate(-50%, -50%); font-size:3rem; color:white; text-shadow:0 0 10px rgba(0,0,0,0.5); z-index:2;">▶</div>' : ''}
                    <div class="overlay">${m.title}</div>
                </div>
            `;
        }).join('');
    },
    'murugar-gallery.html': () => {
        const container = document.getElementById('murugar-images-list');
        if (!container) return;
        // Show only images categorized for Murugar or "All"
        const media = db.get('media').filter(m => m.category === 'murugar');
        const lang = getLang();
        const t = translations[lang];

        if (media.length === 0) {
            container.innerHTML = `<p style="grid-column: 1/-1; text-align:center; padding:3rem; color:#888;">${t.no_data}</p>`;
            return;
        }

        container.innerHTML = media.map(m => {
            const isYouTube = m.type === 'video' && (m.url.includes('youtube.com') || m.url.includes('youtu.be'));
            let thumbUrl = m.url;
            if (isYouTube) {
                let videoId = '';
                if (m.url.includes('v=')) videoId = m.url.split('v=')[1].split('&')[0];
                else if (m.url.includes('youtu.be/')) videoId = m.url.split('youtu.be/')[1].split('?')[0];
                thumbUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
            }
            let mediaHtml = '';
            if (m.type === 'video' && !isYouTube) {
                mediaHtml = `<video src="${m.url}" muted></video>`;
            } else {
                mediaHtml = `<img src="${thumbUrl}" alt="${m.title}">`;
            }

            return `
                <div class="gallery-item" onclick="window.openLightbox('${m.url}', '${m.type}')">
                    ${mediaHtml}
                    ${m.type === 'video' ? '<div style="position:absolute; top:50%; left:50%; transform:translate(-50%, -50%); font-size:3rem; color:white; text-shadow:0 0 10px rgba(0,0,0,0.5); z-index:2;">▶</div>' : ''}
                    <div class="img-caption">${m.title}</div>
                </div>
            `;
        }).join('');
    },
    'admin.html': () => {
        // Admin page has its own complex dashboard logic. 
        // We'll expose the key functions globally so the SPA can trigger them.
        if (typeof window.initAdminDashboard === 'function') {
            window.initAdminDashboard();
        }
    }
};

// --- Single Page Router ---
const Router = {
    isNavigating: false,
    async navigate(path, push = true) {
        if (this.isNavigating) return;

        // Normalize path
        const targetPath = path.split('/').pop() || 'index.html';
        const currentPath = window.location.pathname.split('/').pop() || 'index.html';

        if (targetPath === currentPath && push) return;

        this.isNavigating = true;
        const appContent = document.getElementById('app-content');

        try {
            // Fade out
            if (appContent) {
                appContent.style.opacity = '0';
                appContent.style.transform = 'translateY(10px)';
            }

            await new Promise(r => setTimeout(r, 300));

            const response = await fetch(path);
            if (!response.ok) throw new Error('Network response was not ok');

            const html = await response.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');

            const newContent = doc.getElementById('app-content');
            if (newContent && appContent) {
                appContent.innerHTML = newContent.innerHTML;
                if (push) window.history.pushState({}, '', path);
                document.title = doc.title;

                // Execute any script tags in the new content
                const scripts = newContent.querySelectorAll('script');
                scripts.forEach(oldScript => {
                    const newScript = document.createElement('script');
                    Array.from(oldScript.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
                    newScript.appendChild(document.createTextNode(oldScript.innerHTML));
                    document.body.appendChild(newScript);
                    setTimeout(() => newScript.remove(), 100); // Cleanup
                });

                // Re-init current page features
                this.initPage(targetPath);

                // Fade in
                setTimeout(() => {
                    appContent.style.opacity = '1';
                    appContent.style.transform = 'translateY(0)';
                }, 50);
            } else {
                // Fallback for pages without SPA structure
                window.location.href = path;
            }
        } catch (e) {
            console.error("Navigation failed:", e);
            window.location.href = path;
        } finally {
            this.isNavigating = false;
        }
    },
    initPage(path) {
        // Robust normalization: get filename from path or default to index.html
        const pageName = path.split(/[\\\/]/).pop() || 'index.html';

        console.log("SPA Initialization:", pageName);

        if (renderers[pageName]) {
            renderers[pageName]();
        } else {
            // If it's something like 'history', map it to history.html
            const fallback = pageName.endsWith('.html') ? pageName : pageName + '.html';
            if (renderers[fallback]) renderers[fallback]();
        }

        initLanguage();
        handleNavScroll();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
};
window.Router = Router;

// CSS for transitions
const injectSPAStyles = () => {
    if (document.getElementById('spa-styles')) return;
    const style = document.createElement('style');
    style.id = 'spa-styles';
    style.innerHTML = `
        #app-content {
            transition: opacity 0.4s ease, transform 0.4s ease;
            opacity: 1;
        }
    `;
    document.head.appendChild(style);
};
injectSPAStyles();

// Intercept clicks
document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (link && link.href.origin === window.location.origin) {
        const path = link.getAttribute('href');
        // Ignore hashes, external links, and the logout function
        if (path && !path.startsWith('#') && !path.includes('logout')) {
            // Check if it's admin - we might want a full reload for admin safety, 
            // or we can allow it if admin has #app-content. 
            // For now, let's keep it smooth for all.
            e.preventDefault();
            Router.navigate(path);
        }
    }
});

window.addEventListener('popstate', () => {
    Router.navigate(window.location.pathname, false);
});


// Global Lightbox Utility
window.openLightbox = (url, type = 'image') => {
    let lightbox = document.getElementById('global-lightbox');
    if (!lightbox) {
        lightbox = document.createElement('div');
        lightbox.id = 'global-lightbox';
        lightbox.className = 'lightbox-overlay';
        lightbox.innerHTML = `
            <div class="lightbox-close">&times;</div>
            <div class="lightbox-content"></div>
        `;
        document.body.appendChild(lightbox);

        // Close on click
        lightbox.onclick = (e) => {
            if (e.target.id === 'global-lightbox' || e.target.className === 'lightbox-close') {
                lightbox.style.opacity = '0';
                setTimeout(() => {
                    lightbox.style.display = 'none';
                    lightbox.querySelector('.lightbox-content').innerHTML = '';
                }, 300);
            }
        };
    }

    const content = lightbox.querySelector('.lightbox-content');

    // YouTube Check
    const isYouTube = url.includes('youtube.com') || url.includes('youtu.be');

    if (type === 'video' && isYouTube) {
        let videoId = '';
        if (url.includes('v=')) videoId = url.split('v=')[1].split('&')[0];
        else if (url.includes('youtu.be/')) videoId = url.split('youtu.be/')[1].split('?')[0];

        content.innerHTML = `<iframe width="560" height="315" src="https://www.youtube.com/embed/${videoId}?autoplay=1" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="max-width:90vw; max-height:80vh; border-radius:15px; box-shadow:0 0 50px rgba(0,0,0,0.5);"></iframe>`;
    } else if (type === 'video') {
        content.innerHTML = `<video src="${url}" controls autoplay style="max-width: 90%; max-height: 90%; border-radius: 10px; box-shadow: 0 0 50px rgba(0,0,0,0.5);"></video>`;
    } else {
        content.innerHTML = `<img src="${url}" style="max-width: 90%; max-height: 90%; border-radius: 10px; box-shadow: 0 0 50px rgba(0,0,0,0.5);">`;
    }

    lightbox.style.display = 'flex';
    setTimeout(() => lightbox.style.opacity = '1', 10);
};

// Multi-language Translations
const translations = {
    ta: {
        home: "முகப்பு",
        history: "வரலாறு",
        pooja: "பூஜை",
        festivals: "திருவிழாக்கள்",
        murugar_images: "முருகன் படங்கள்",
        media: "ஊடகம்",
        admin: "நிர்வாகம்",
        welcome_title: "அருள்மிகு முருகன் கோவில்",
        welcome_desc: "எங்கள் புனிதமான கோவிலில் முருகப்பெருமானின் தெய்வீக அருளையும் பண்டைய ஞானத்தையும் அனுபவியுங்கள். தினசரி பிரார்த்தனைகள் மற்றும் திருவிழா கொண்டாட்டங்களில் எங்களுடன் சேருங்கள்.",
        view_pooja: "பூஜை நேரங்களைக் காண்க",
        temple_highlights: "கோவில் சிறப்பம்சங்கள்",
        daily_rituals: "தினசரி சடங்குகள்",
        history_title: "பண்டைய வரலாறு",
        festivals_highlight: "திருவிழாக்கள்",
        learn_more: "மேலும் அறிய →",
        view_calendar: "நாட்காட்டியை காண்க →",
        footer_desc: "முருகப்பெருமானின் ஆன்மீக இல்லம்",
        history_page_title: "கோவில் வரலாறு",
        pooja_page_title: "தினசரி பூஜை நேரங்கள்",
        festivals_page_title: "வரவிருக்கும் திருவிழாக்கள்",
        murugar_darshanam: "முருகன் தரிசனம்",
        media_gallery: "திருவிழா ஊடக தொகுப்பு",
        morning: "காலை",
        afternoon: "மதியம்",
        evening: "மாலை",
        loading: "ஏற்றப்படுகிறது...",
        no_data: "தகவல்கள் எதுவும் இல்லை."
    },
    en: {
        home: "Home",
        history: "History",
        pooja: "Pooja",
        festivals: "Festivals",
        murugar_images: "Murugar Images",
        media: "Media",
        admin: "Admin",
        welcome_title: "Arulmigu Murugar Kovil",
        welcome_desc: "Experience the divine grace and ancient wisdom of Lord Murugan at our sacred abode. Join us for daily prayers and festive celebrations.",
        view_pooja: "View Pooja Timings",
        temple_highlights: "Temple Highlights",
        daily_rituals: "Daily Rituals",
        history_title: "Ancient History",
        festivals_highlight: "Festivals",
        learn_more: "Learn More →",
        view_calendar: "View Calendar →",
        footer_desc: "Spiritual Home of Lord Murugan",
        history_page_title: "Temple History",
        pooja_page_title: "Daily Pooja Timings",
        festivals_page_title: "Upcoming Festivals",
        murugar_darshanam: "Lord Murugan Darshanam",
        media_gallery: "Festival Media Gallery",
        morning: "Morning",
        afternoon: "Afternoon",
        evening: "Evening",
        loading: "Loading...",
        no_data: "No data available."
    }
};

const getLang = () => localStorage.getItem('lang') || 'ta';
const setLang = (lang) => {
    localStorage.setItem('lang', lang);
    initLanguage(); // Update current translations
    // Trigger current page re-render for dynamic content
    const page = window.location.pathname.split('/').pop() || 'index.html';
    if (renderers[page]) renderers[page]();
};

const initLanguage = () => {
    const lang = getLang();
    const t = translations[lang];

    // Simple attribute based replacement
    document.querySelectorAll('[data-t]').forEach(el => {
        const key = el.getAttribute('data-t');
        if (t[key]) el.textContent = t[key];
    });

    // Language buttons
    const langContainer = document.querySelector('.lang-switcher');
    if (langContainer) {
        langContainer.innerHTML = `
            <button onclick="window.setLanguage('ta')" class="${lang === 'ta' ? 'active' : ''}">தமிழ்</button>
            <button onclick="window.setLanguage('en')" class="${lang === 'en' ? 'active' : ''}">English</button>
        `;
    }
};

// Background Music Controller
window.BgMusic = {
    audio: null,
    isPlaying: false,
    init() {
        if (this.audio) return;

        // Inject button if not present
        if (!document.getElementById('music-toggle')) {
            const btn = document.createElement('button');
            btn.id = 'music-toggle';
            btn.title = 'Toggle Background Music';
            btn.innerHTML = '🔇';
            btn.onclick = () => this.toggle();
            document.body.appendChild(btn);
        }

        // Specific devotional instrumental requested by user
        this.audio = new Audio('./Ullam_Uruguthaiyaa_Instrumental.webm');
        this.audio.loop = true;
        this.audio.volume = 0.5;

        // Ensure music is ON by default if first visit
        if (localStorage.getItem('bgMusicPlaying') === null) {
            localStorage.setItem('bgMusicPlaying', 'true');
        }

        // Restore state from storage and attempt play
        const savedState = localStorage.getItem('bgMusicPlaying');
        if (savedState === 'true') {
            const playOnInteraction = () => {
                if (!this.isPlaying) {
                    this.play();
                }
                document.removeEventListener('click', playOnInteraction);
            };
            document.addEventListener('click', playOnInteraction);

            // Try auto-play immediately (might be blocked but good to try)
            this.play();
        }
    },
    toggle() {
        if (this.isPlaying) {
            this.pause();
            localStorage.setItem('bgMusicPlaying', 'false');
        } else {
            this.play();
            localStorage.setItem('bgMusicPlaying', 'true');
        }
    },
    play() {
        this.audio.play().then(() => {
            this.isPlaying = true;
            this.updateUI();
        }).catch(e => console.log("Autoplay blocked, waiting for interaction"));
    },
    pause() {
        this.audio.pause();
        this.isPlaying = false;
        this.updateUI();
    },
    updateUI() {
        const btn = document.getElementById('music-toggle');
        if (btn) {
            btn.innerHTML = this.isPlaying ? '🔊' : '🔇';
            btn.classList.toggle('playing', this.isPlaying);
        }
    }
};

window.setLanguage = setLang;
window.translations = translations;
window.getLang = getLang;

// Navbar scroll effect
const handleNavScroll = () => {
    const nav = document.querySelector('nav');
    if (!nav) return;
    if (window.scrollY > 50) {
        nav.style.background = 'rgba(255, 251, 240, 0.98)';
        nav.style.padding = '0.8rem 5%';
        nav.style.boxShadow = '0 5px 15px rgba(0,0,0,0.1)';
    } else {
        nav.style.background = 'rgba(255, 251, 240, 0.8)';
        nav.style.padding = '1.2rem 5%';
        nav.style.boxShadow = 'none';
    }
};

window.addEventListener('scroll', handleNavScroll);
window.addEventListener('load', handleNavScroll);

// Responsive Menu Toggle (for mobile)
const initMobileMenu = () => {
    // Check if toggle exists, if not maybe add it in future or handle via CSS
    console.log("Responsive features active.");
};

// Ensure we only init once globally
if (!window.appInitialized) {
    db.init();
    initLanguage();
    window.BgMusic.init();
    Router.initPage(window.location.pathname);
    window.appInitialized = true;
}

export { db, showMessage, getLang, setLang, Router };
export default db;
