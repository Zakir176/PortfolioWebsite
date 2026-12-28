/**
 * Editorial Portfolio Interaction Engine
 * Powers Dark/Light theme toggle, Hero letter-roll, scroll-synced Selected Work,
 * interactive Experience timeline, and radial Toolkit constellation.
 */

document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initMobileDrawer();
    initLetterRoll();
    initScrollReveal();
    initSelectedWorkSync();
    initExperienceTimeline();
    initToolkit();
    initCopyEmail();
});

/* --------------------------------------------------------------------------
   1. Dark / Light Theme Toggle (Default: Vibrant Noir dark)
   -------------------------------------------------------------------------- */
function initThemeToggle() {
    const toggle = document.getElementById('themeToggle');
    if (!toggle) return;

    const updateAria = (theme) => {
        toggle.setAttribute(
            'aria-label',
            theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
        );
    };

    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    updateAria(current);

    toggle.addEventListener('click', () => {
        const active = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = active === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        updateAria(next);
        try {
            localStorage.setItem('zm-theme', next);
        } catch (_) {}
    });
}

/* --------------------------------------------------------------------------
   2. Mobile Navigation Drawer
   -------------------------------------------------------------------------- */
function initMobileDrawer() {
    const btn = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileDrawer');
    if (!btn || !drawer) return;

    const setOpen = (isOpen) => {
        drawer.classList.toggle('open', isOpen);
        drawer.setAttribute('aria-hidden', String(!isOpen));
        btn.setAttribute('aria-expanded', String(isOpen));
        btn.textContent = isOpen ? 'Close' : 'Menu';
        document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    btn.addEventListener('click', () => {
        setOpen(!drawer.classList.contains('open'));
    });

    drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('open')) {
            setOpen(false);
        }
    });
}

/* --------------------------------------------------------------------------
   3. Hero Letter-Roll Display Wordmark (ARCHITECT -> DEVELOPER -> PORTFOLIO)
   -------------------------------------------------------------------------- */
function initLetterRoll() {
    const container = document.getElementById('letterRoll');
    if (!container) return;

    const words = (container.dataset.words || 'ARCHITECT,DEVELOPER,PORTFOLIO')
        .split(',')
        .map((w) => w.trim())
        .filter(Boolean);

    if (words.length < 2) return;

    const maxLen = Math.max(...words.map((w) => w.length));
    const paddedWords = words.map((w) => w.padEnd(maxLen, ' '));

    container.textContent = '';
    const tracks = [];

    for (let i = 0; i < maxLen; i++) {
        const slot = document.createElement('span');
        slot.className = 'roll-slot';

        const track = document.createElement('span');
        track.className = 'roll-track';
        track.style.transitionDelay = `${i * 42}ms`;

        paddedWords.forEach((word) => {
            const ch = document.createElement('span');
            ch.className = 'roll-char';
            ch.textContent = word[i] === ' ' ? '\u00A0' : word[i];
            track.appendChild(ch);
        });

        slot.appendChild(track);
        container.appendChild(slot);
        tracks.push(track);
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let wordIndex = 0;
    setInterval(() => {
        wordIndex = (wordIndex + 1) % paddedWords.length;
        const offset = -wordIndex * 1.02;
        tracks.forEach((track) => {
            track.style.transform = `translateY(${offset}em)`;
        });
    }, 3200);
}

/* --------------------------------------------------------------------------
   4. Clean Scroll Reveal
   -------------------------------------------------------------------------- */
function initScrollReveal() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    if (!('IntersectionObserver' in window)) {
        elements.forEach((el) => el.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   5. Selected Work — Split-Screen Scroll Sync
   -------------------------------------------------------------------------- */
function initSelectedWorkSync() {
    const cards = Array.from(document.querySelectorAll('.work-card'));
    const buttons = Array.from(document.querySelectorAll('.index-btn'));
    if (!cards.length || !buttons.length) return;

    const setActive = (slug) => {
        cards.forEach((card) => {
            card.classList.toggle('is-active', card.dataset.project === slug);
        });
        buttons.forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.target === slug);
        });
    };

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const slug = btn.dataset.target;
            const targetCard = document.getElementById(`proj-${slug}`);
            if (targetCard) {
                targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setActive(slug);
            }
        });
    });

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActive(entry.target.dataset.project);
                    }
                });
            },
            { rootMargin: '-32% 0px -48% 0px', threshold: 0.05 }
        );

        cards.forEach((card) => observer.observe(card));
    }
}

/* --------------------------------------------------------------------------
   6. Experience Interactive Horizontal Timeline
   -------------------------------------------------------------------------- */
function initExperienceTimeline() {
    const nodes = Array.from(document.querySelectorAll('.exp-node'));
    const panels = Array.from(document.querySelectorAll('.exp-panel'));
    const avatar = document.getElementById('expAvatarNode');
    const railFill = document.getElementById('expRailFill');
    if (!nodes.length || !panels.length) return;

    let currentExp = 0;

    const selectExp = (idx) => {
        currentExp = (idx + nodes.length) % nodes.length;
        nodes.forEach((node, i) => {
            const isActive = i === currentExp;
            node.classList.toggle('active', isActive);
            node.setAttribute('aria-selected', String(isActive));
        });

        panels.forEach((panel, i) => {
            panel.classList.toggle('active', i === currentExp);
        });

        if (avatar) {
            const pct = ((currentExp + 0.5) / nodes.length) * 100;
            avatar.style.left = `${pct}%`;
        }
        if (railFill) {
            const fillPct = nodes.length > 1 ? (currentExp / (nodes.length - 1)) * 100 : 0;
            railFill.style.width = `${fillPct}%`;
        }
    };

    nodes.forEach((node) => {
        node.addEventListener('click', () => {
            selectExp(Number(node.dataset.exp) || 0);
        });
        node.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                selectExp(currentExp + 1);
                nodes[currentExp].focus();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                selectExp(currentExp - 1);
                nodes[currentExp].focus();
            }
        });
    });
}

/* --------------------------------------------------------------------------
   7. Radial Toolkit Constellation & Pillar Filter
   -------------------------------------------------------------------------- */
function initToolkit() {
    const nodes = Array.from(document.querySelectorAll('.tool-node'));
    const tabs = Array.from(document.querySelectorAll('.pillar-tab'));
    const badgeEl = document.getElementById('toolReadoutBadge');
    const nameEl = document.getElementById('toolReadoutName');
    const roleEl = document.getElementById('toolReadoutRole');
    const descEl = document.getElementById('toolReadoutDesc');

    if (!nodes.length) return;

    const activateNode = (node) => {
        nodes.forEach((n) => n.classList.remove('active'));
        node.classList.add('active');
        const iconEl = node.querySelector('.tool-icon');
        if (badgeEl && iconEl) {
            badgeEl.innerHTML = iconEl.innerHTML;
        }
        if (nameEl) nameEl.textContent = node.dataset.name || '';
        if (roleEl) roleEl.textContent = node.dataset.role || '';
        if (descEl) descEl.textContent = node.dataset.desc || '';
    };

    activateNode(nodes[0]);

    nodes.forEach((node) => {
        node.addEventListener('mouseenter', () => activateNode(node));
        node.addEventListener('click', () => activateNode(node));
        node.addEventListener('focus', () => activateNode(node));
    });

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const pillar = tab.dataset.pillar;
            tabs.forEach((t) => t.classList.toggle('active', t === tab));

            let firstMatch = null;
            nodes.forEach((node) => {
                const match = pillar === 'all' || node.dataset.pillar === pillar;
                node.classList.toggle('dimmed', !match);
                if (match && !firstMatch) firstMatch = node;
            });

            if (firstMatch) activateNode(firstMatch);
        });
    });
}

/* --------------------------------------------------------------------------
   8. One-Click Copy Email + Floating Toast
   -------------------------------------------------------------------------- */
function initCopyEmail() {
    const buttons = document.querySelectorAll('.copy-email-btn');
    const toast = document.getElementById('toastBanner');
    const toastText = document.getElementById('toastText');
    if (!buttons.length) return;

    let toastTimer = null;

    const showToast = (msg) => {
        if (!toast) return;
        if (toastText) toastText.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
    };

    buttons.forEach((btn) => {
        btn.addEventListener('click', async () => {
            const email = btn.dataset.copyEmail || 'zakirmotala76@gmail.com';
            try {
                await navigator.clipboard.writeText(email);
                showToast(`Copied ${email}`);
            } catch (_) {
                const ta = document.createElement('textarea');
                ta.value = email;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
                showToast(`Copied ${email}`);
            }
        });
    });
}
