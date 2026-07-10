// ===== CUSTOM CURSOR =====
function initCursor() {
    const cursor = document.getElementById('cursor');
    const trail = document.getElementById('cursorTrail');
    if (!cursor || !trail) return;

    // Only run the custom cursor on precise pointers (mouse/trackpad).
    // On touch devices it just adds work for no benefit.
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        cursor.style.display = 'none';
        trail.style.display = 'none';
        return;
    }

    let mouseX = 0, mouseY = 0;
    let trailX = 0, trailY = 0;
    let running = false;
    let idleFrames = 0;

    function loop() {
        cursor.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;

        const dx = mouseX - trailX;
        const dy = mouseY - trailY;
        trailX += dx * 0.15;
        trailY += dy * 0.15;
        trail.style.transform = `translate(${trailX}px, ${trailY}px) translate(-50%, -50%)`;

        // Once the trail has caught up and the pointer is still, stop the loop
        // so we're not burning frames while idle.
        if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) {
            if (++idleFrames > 10) { running = false; return; }
        } else {
            idleFrames = 0;
        }
        requestAnimationFrame(loop);
    }

    function kick() {
        if (!running) {
            running = true;
            idleFrames = 0;
            requestAnimationFrame(loop);
        }
    }

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        kick();
    }, { passive: true });

    // Hover effect
    const hoverElements = document.querySelectorAll('a, button, .social-link, .quick-icon, .player-btn, .icon-btn');
    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });
}

// ===== SNOW / PARTICLE EFFECT =====
class SnowEffect {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.lastTime = 0;
        this.running = true;
        this.animate = this.animate.bind(this);
        this.resize();
        this.init();
        requestAnimationFrame(this.animate);

        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => this.resize(), 150);
        });

        // Stop rendering entirely while the tab is hidden.
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.running = false;
            } else if (!this.running) {
                this.running = true;
                this.lastTime = 0;
                requestAnimationFrame(this.animate);
            }
        });
    }

    targetCount() {
        // Fewer particles = less fill work per frame. Cap lower than before.
        return Math.min(28, Math.floor((this.canvas.width * this.canvas.height) / 40000));
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        // Only adjust particles after initial init
        if (this.particles.length === 0) return;
        const target = this.targetCount();
        if (this.particles.length < target) {
            while (this.particles.length < target) {
                this.particles.push(this.createParticle());
            }
        } else {
            this.particles.length = target;
        }
        // Clamp existing particles within new bounds
        this.particles.forEach(p => {
            if (p.x > this.canvas.width) p.x = Math.random() * this.canvas.width;
            if (p.y > this.canvas.height) p.y = Math.random() * this.canvas.height;
        });
    }

    init() {
        const count = this.targetCount();
        for (let i = 0; i < count; i++) {
            this.particles.push(this.createParticle());
        }
    }

    createParticle() {
        return {
            x: Math.random() * this.canvas.width,
            y: Math.random() * this.canvas.height,
            size: Math.random() * 2 + 0.8,
            speedY: Math.random() * 1.5 + 0.8,
            speedX: (Math.random() - 0.5) * 1.0,
            opacity: Math.random() * 0.6 + 0.15,
            wobble: Math.random() * Math.PI * 2,
            wobbleSpeed: Math.random() * 0.04 + 0.02,
        };
    }

    animate(timestamp) {
        if (!this.running) return;
        requestAnimationFrame(this.animate);

        // throttle to ~30fps
        if (timestamp - this.lastTime < 33) return;
        this.lastTime = timestamp;

        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        ctx.fillStyle = '#ffffff';

        for (const p of this.particles) {
            p.y += p.speedY;
            p.wobble += p.wobbleSpeed;
            p.x += Math.sin(p.wobble) * 0.6 + p.speedX;

            if (p.y > this.canvas.height + 10) {
                p.y = -10;
                p.x = Math.random() * this.canvas.width;
            }
            if (p.x < -10) p.x = this.canvas.width + 10;
            if (p.x > this.canvas.width + 10) p.x = -10;

            ctx.globalAlpha = p.opacity;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }
}

// ===== TYPEWRITER EFFECT =====
function initTypewriter() {
    const el = document.getElementById('typewriter');
    if (!el) return;

    const text = el.textContent;
    el.textContent = '';

    let i = 0;
    function type() {
        if (i < text.length) {
            el.textContent += text.charAt(i);
            i++;
            setTimeout(type, 120 + Math.random() * 80);
        }
    }

    setTimeout(type, 500);
}

// ===== MUSIC PLAYER =====
function initMusicPlayer() {
    const player = document.getElementById('musicPlayer');
    const playBtn = document.getElementById('playBtn');
    const progressFill = document.getElementById('progressFill');
    const currentTimeEl = document.getElementById('currentTime');
    const totalTimeEl = document.getElementById('totalTime');

    if (!player || !playBtn) return;

    let isPlaying = false;
    let progress = 0;
    let intervalId = null;
    const totalDuration = 200; // seconds (3:20)

    playBtn.addEventListener('click', () => {
        isPlaying = !isPlaying;
        player.classList.toggle('playing', isPlaying);
        const icon = playBtn.querySelector('i');
        icon.classList.toggle('fa-play', !isPlaying);
        icon.classList.toggle('fa-pause', isPlaying);

        if (isPlaying) {
            intervalId = setInterval(() => {
                progress += 0.5;
                if (progress >= totalDuration) {
                    progress = 0;
                }
                const percent = (progress / totalDuration) * 100;
                progressFill.style.width = percent + '%';

                const mins = Math.floor(progress / 60);
                const secs = Math.floor(progress % 60);
                currentTimeEl.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
            }, 500);
        } else {
            clearInterval(intervalId);
        }
    });

    // Progress bar click
    const progressBar = document.querySelector('.progress-bar');
    if (progressBar) {
        progressBar.addEventListener('click', (e) => {
            const rect = progressBar.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const percent = clickX / rect.width;
            progress = percent * totalDuration;
            progressFill.style.width = (percent * 100) + '%';

            const mins = Math.floor(progress / 60);
            const secs = Math.floor(progress % 60);
            currentTimeEl.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
        });
    }
}

// ===== SOCIAL LINK CLICK RIPPLE =====
function initRippleEffect() {
    document.querySelectorAll('.social-link').forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const ripple = document.createElement('div');
            ripple.style.cssText = `
                position: absolute;
                width: 0;
                height: 0;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.1);
                transform: translate(-50%, -50%);
                animation: rippleAnim 0.6s ease-out forwards;
                pointer-events: none;
                left: ${e.clientX - this.getBoundingClientRect().left}px;
                top: ${e.clientY - this.getBoundingClientRect().top}px;
            `;
            this.appendChild(ripple);

            // Add ripple keyframes if not exists
            if (!document.getElementById('ripple-styles')) {
                const style = document.createElement('style');
                style.id = 'ripple-styles';
                style.textContent = `
                    @keyframes rippleAnim {
                        to {
                            width: 300px;
                            height: 300px;
                            opacity: 0;
                        }
                    }
                `;
                document.head.appendChild(style);
            }

            setTimeout(() => ripple.remove(), 600);
        });
    });
}

// ===== VIEW COUNTER ANIMATION =====
function initViewCounter() {
    const viewCount = document.getElementById('viewCount');
    if (!viewCount) return;

    const target = parseInt(viewCount.textContent.replace(/,/g, ''));
    let current = 0;
    const duration = 1500;
    const start = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        current = Math.floor(eased * target);
        viewCount.textContent = new Intl.NumberFormat('en-US').format(current);

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    setTimeout(() => requestAnimationFrame(update), 600);
}

// ===== TILT EFFECT ON LINKS =====
function initTiltEffect() {
    document.querySelectorAll('.social-link').forEach(link => {
        link.addEventListener('mousemove', (e) => {
            const rect = link.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / centerY * -2;
            const rotateY = (x - centerX) / centerX * 2;
            link.style.transform = `perspective(500px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateX(4px)`;
        });

        link.addEventListener('mouseleave', () => {
            link.style.transform = 'perspective(500px) rotateX(0) rotateY(0) translateX(0)';
        });
    });
}

// ===== DISCORD PROFILE =====
const DISCORD_USER_ID = '333696543351898116';

async function initDiscordProfile() {
    try {
        const res = await fetch(`https://japi.rest/discord/v1/user/${DISCORD_USER_ID}`);
        if (!res.ok) return;
        const json = await res.json();
        const user = json?.data;
        if (!user) return;

        const displayName = user.global_name || user.username;
        const username = user.username;
        const avatarUrl = user.avatarURL
            ? `${user.avatarURL}${user.avatarURL.includes('?') ? '&' : '?'}size=512`
            : null;
        const clanTag = user.clan?.tag || user.primary_guild?.tag;

        const setText = (id, text) => {
            const el = document.getElementById(id);
            if (el && text) el.textContent = text;
        };

        setText('profileName', displayName);
        setText('enterName', displayName);
        setText('enterTagline', clanTag ? `@${username} · ${clanTag}` : `@${username}`);

        const avatar = document.getElementById('profileAvatar');
        if (avatar && avatarUrl) {
            avatar.src = avatarUrl;
            avatar.alt = displayName;
        }

        const discordLink = document.getElementById('discordLink');
        if (discordLink) {
            discordLink.href = `https://discord.com/users/${DISCORD_USER_ID}`;
        }

        if (user.banner_color) {
            document.documentElement.style.setProperty('--bg-primary', user.banner_color);
        }

        if (user.bannerURL) {
            const panel = document.querySelector('.glass-panel');
            if (panel) {
                panel.style.backgroundImage =
                    `linear-gradient(rgba(5,5,8,0.88), rgba(5,5,8,0.92)), url('${user.bannerURL}')`;
                panel.style.backgroundSize = 'cover';
                panel.style.backgroundPosition = 'center';
            }
        }
    } catch {
        // keep static fallback content
    }
}

// ===== LIVE DISCORD STATUS (Lanyard) =====
const STATUS_META = {
    online:  { label: 'Online',         cls: 'online'  },
    idle:    { label: 'Idle / Away',    cls: 'idle'    },
    dnd:     { label: 'Do Not Disturb', cls: 'dnd'     },
    offline: { label: 'Offline',        cls: 'offline' },
};

function applyStatus(status) {
    const meta = STATUS_META[status] || STATUS_META.offline;
    const badge = document.getElementById('statusBadge');
    const chip = document.getElementById('statusChip');
    const text = document.getElementById('statusText');

    if (badge) badge.className = `status-badge ${meta.cls}`;
    if (chip) chip.className = `status-chip ${meta.cls}`;
    if (text) text.textContent = meta.label;
}

function initLiveStatus() {
    applyStatus('offline');
    const text = document.getElementById('statusText');
    if (text) text.textContent = 'Connecting…';

    let socket = null;
    let heartbeat = null;
    let reconnectTimer = null;
    let gotPresence = false;

    const connect = () => {
        socket = new WebSocket('wss://api.lanyard.rest/socket');

        socket.addEventListener('message', ({ data }) => {
            const payload = JSON.parse(data);

            // op 1 = Hello -> start heartbeat + subscribe
            if (payload.op === 1) {
                const interval = payload.d.heartbeat_interval;
                clearInterval(heartbeat);
                heartbeat = setInterval(() => {
                    if (socket && socket.readyState === WebSocket.OPEN) {
                        socket.send(JSON.stringify({ op: 3 }));
                    }
                }, interval);

                socket.send(JSON.stringify({
                    op: 2,
                    d: { subscribe_to_id: DISCORD_USER_ID },
                }));
            }

            // op 0 = Event (INIT_STATE / PRESENCE_UPDATE)
            if (payload.op === 0 && payload.d) {
                const status = payload.d.discord_status;
                if (status) {
                    gotPresence = true;
                    applyStatus(status);
                }
            }
        });

        socket.addEventListener('close', () => {
            clearInterval(heartbeat);
            clearTimeout(reconnectTimer);
            // If we never received presence, the account likely isn't tracked
            // by Lanyard yet — show a clear offline state instead of hanging.
            if (!gotPresence) applyStatus('offline');
            reconnectTimer = setTimeout(connect, 5000);
        });

        socket.addEventListener('error', () => {
            socket.close();
        });
    };

    connect();
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    initCursor();
    initDiscordProfile();
    initLiveStatus();

    // Skip the particle canvas when it's hidden or motion is reduced —
    // no point running the render loop for something no one sees.
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const snowCanvas = document.getElementById('snow-canvas');
    if (snowCanvas && !reduceMotion && !coarsePointer) {
        new SnowEffect(snowCanvas);
    }

    initTypewriter();
    initMusicPlayer();
    initRippleEffect();
    initViewCounter();
    initTiltEffect();
});
