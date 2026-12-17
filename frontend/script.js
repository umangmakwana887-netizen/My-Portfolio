document.documentElement.classList.add('js');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('load', () => window.scrollTo(0, 0));

/* ===== START SCREEN: counter then curtain slides up ===== */
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    const counter = document.getElementById('counter');
    if (!preloader) return;
    const total = reduceMotion ? 200 : 1500;
    const start = performance.now();
    (function tick(now) {
        const p = Math.min((now - start) / total, 1);
        counter.textContent = Math.round(p * 100);
        if (p < 1) requestAnimationFrame(tick);
        else setTimeout(() => preloader.classList.add('hide'), 250);
    })(start);
});

/* ===== HEADER SHADOW + PROGRESS BAR ===== */
const header = document.querySelector('.site-header');
const bar = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
}, { passive: true });

/* ===== MOBILE MENU ===== */
const navLinks = document.getElementById('navLinks');
const menuBtn = document.getElementById('menuBtn');
menuBtn.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuBtn.textContent = open ? '✕' : '☰';
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuBtn.textContent = '☰';
}));

/* ===== ACTIVE NAV LINK ===== */
const linkFor = {};
navLinks.querySelectorAll('a').forEach(a => { linkFor[a.getAttribute('href').slice(1)] = a; });
const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (!e.isIntersecting) return;
        Object.values(linkFor).forEach(a => a.classList.remove('active'));
        if (linkFor[e.target.id]) linkFor[e.target.id].classList.add('active');
    });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('section[id]').forEach(s => sectionObserver.observe(s));

/* ===== REVEAL ON SCROLL ===== */
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); revealObserver.unobserve(e.target); }
    });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.setProperty('--d', `${(i % 3) * 0.12}s`);
    revealObserver.observe(el);
});

/* ===== TYPING ROLE ===== */
const roleEl = document.getElementById('role');
if (roleEl && !reduceMotion) {
    const roles = ['Software Development Student', 'Full-Stack Web Developer'];
    roleEl.classList.add('typed');
    roleEl.textContent = '';
    let r = 0, c = 0, del = false;
    setTimeout(function type() {
        const word = roles[r];
        roleEl.textContent = word.slice(0, c);
        if (!del && c === word.length) { del = true; return setTimeout(type, 1600); }
        if (del && c === 0) { del = false; r = (r + 1) % roles.length; return setTimeout(type, 350); }
        c += del ? -1 : 1;
        setTimeout(type, del ? 35 : 70);
    }, 2600);
}

/* ===== PLACEHOLDER PROJECT LINKS ===== */
document.querySelectorAll('.project-links a[href="#"]').forEach(l => l.addEventListener('click', e => e.preventDefault()));
/* ===== IMAGE POPUP ===== */
(function () {
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.innerHTML = '<button class="lightbox-close" aria-label="Close image">✕</button><img alt="">';
    document.body.appendChild(box);

    const bigImg = box.querySelector('img');
    const closeBtn = box.querySelector('.lightbox-close');
    let opener = null;

    function openBox(btn) {
        opener = btn;
        bigImg.src = btn.dataset.img;
        bigImg.alt = btn.dataset.alt || '';
        box.classList.add('open');
        closeBtn.focus();
    }
    function closeBox() {
        box.classList.remove('open');
        if (opener) opener.focus();
    }

    document.querySelectorAll('.img-btn').forEach(btn => btn.addEventListener('click', () => openBox(btn)));
    closeBtn.addEventListener('click', closeBox);
    box.addEventListener('click', (e) => { if (e.target === box) closeBox(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.classList.contains('open')) closeBox(); });
})();

/* ===== CONTACT FORM (same backend) ===== */
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
function showStatus(text, type) { formStatus.textContent = text; formStatus.className = type; }

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const button = contactForm.querySelector('button');
        const contactData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            message: document.getElementById('message').value.trim()
        };
        button.disabled = true;
        button.textContent = 'Sending...';
        showStatus('', '');
        try {
            const response = await fetch('https://my-portfolio-9m51.onrender.com/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(contactData)
            });
            const result = await response.json();
            if (response.ok) {
                showStatus('Message sent. Thanks, I will reply soon.', 'success');
                contactForm.reset();
            } else {
                showStatus(result.message || 'Could not send your message. Please try again.', 'error');
            }
        } catch (error) {
            showStatus('Server is waking up or offline. Please wait a few seconds and try again.', 'error');
            console.log(error);
        }
        button.disabled = false;
        button.textContent = 'Send Message';
    });
}

/* ===== MOVING BACKGROUND (lime particle network) ===== */
(function () {
    if (reduceMotion) return;
    const canvas = document.createElement('canvas');
    canvas.id = 'bg-canvas';
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d');
    let w, h, dpr, dots = [];
    const mouse = { x: -999, y: -999 };
    const LINK = 130;

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth; h = window.innerHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.min(Math.round((w * h) / (w < 700 ? 20000 : 15000)), 90);
        dots = Array.from({ length: count }, () => ({
            x: Math.random() * w, y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
            r: Math.random() * 2 + 1.2
        }));
    }
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseout', () => { mouse.x = mouse.y = -999; });

    let running = true;
    document.addEventListener('visibilitychange', () => {
        running = !document.hidden;
        if (running) requestAnimationFrame(draw);
    });

    function draw() {
        if (!running) return;
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < dots.length; i++) {
            const a = dots[i];
            a.x += a.vx; a.y += a.vy;
            if (a.x < 0 || a.x > w) a.vx *= -1;
            if (a.y < 0 || a.y > h) a.vy *= -1;

            // gentle push away from the mouse
            const mx = a.x - mouse.x, my = a.y - mouse.y, md = Math.hypot(mx, my);
            if (md < 110 && md > 0) { a.x += (mx / md) * 1.2; a.y += (my / md) * 1.2; }

            ctx.beginPath();
            ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(94, 156, 11, .55)';
            ctx.fill();

            for (let j = i + 1; j < dots.length; j++) {
                const b = dots[j], d = Math.hypot(a.x - b.x, a.y - b.y);
                if (d < LINK) {
                    ctx.strokeStyle = `rgba(132, 204, 22, ${0.35 * (1 - d / LINK)})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                }
            }
            // lines from the mouse to nearby dots
            const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
            if (dm < 170) {
                ctx.strokeStyle = `rgba(18, 32, 10, ${0.25 * (1 - dm / 170)})`;
                ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
            }
        }
        requestAnimationFrame(draw);
    }
    resize();
    draw();
})();
