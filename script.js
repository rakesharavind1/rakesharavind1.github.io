// 1. LOADER & INIT
const loader = document.querySelector('.loader');
const loaderText = document.querySelector('.loader-text');
let load = 0;

window.addEventListener('load', () => {
    const int = setInterval(() => {
        load += Math.floor(Math.random() * 10) + 5;
        if (load > 100) load = 100;
        loaderText.innerText = load + '%';
        if (load === 100) {
            clearInterval(int);
            if (typeof gsap !== 'undefined') {
                gsap.to(loader, { yPercent: -100, duration: 1, ease: 'power4.inOut', onComplete: initAnimations });
            } else {
                loader.style.display = 'none';
                initAnimations();
            }
        }
    }, 50);
});

// 2. SMOOTH NAV CLICK
let lenisInstance;

function initAnimations() {
    // Hero
    gsap.to('.hero-anim', { opacity: 1, y: 0, duration: 1, stagger: 0.2 });

    // Horizontal Scroll
    const aboutSection = document.querySelector("#about");
    const track = document.querySelector(".horizontal-scroll-track");

    if (aboutSection && track && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        const getScrollAmount = () => {
            let trackWidth = track.scrollWidth;
            let containerWidth = aboutSection.offsetWidth;
            // Calculate exact scroll distance needed
            return -(trackWidth - containerWidth);
        };

        const tween = gsap.to(track, {
            x: getScrollAmount,
            ease: "none",
        });

        ScrollTrigger.create({
            trigger: aboutSection,
            start: "top top",
            // Adjust duration multiplier if needed, keep proportional to width
            end: () => `+=${track.scrollWidth - aboutSection.offsetWidth}`,
            pin: true,
            animation: tween,
            scrub: 1,
            invalidateOnRefresh: true,
        });
    }

    // Straight Timeline Animation
    const timelineSection = document.getElementById('timeline-section');
    const straightLine = document.getElementById('straight-line-active');

    if (timelineSection && straightLine && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {

        // Setup line length (it's a pathLength="1" line, so dasharray 1)
        straightLine.style.strokeDasharray = 1;
        straightLine.style.strokeDashoffset = 1;

        gsap.to(straightLine, {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
                trigger: timelineSection,
                start: "top center",
                end: "bottom bottom", // Draw until the very end of the section
                scrub: 1
            }
        });

        // Animate Items (Fade Up)
        const items = document.querySelectorAll('.timeline-item');
        items.forEach(item => {
            gsap.from(item, {
                opacity: 0,
                y: 50,
                duration: 1,
                scrollTrigger: {
                    trigger: item,
                    start: "top 80%",
                    toggleActions: "play none none reverse"
                }
            });
        });
    }
}

// 3. THREE.JS
if (typeof THREE !== 'undefined') {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('hero-canvas').appendChild(renderer.domElement);

    const geometry = new THREE.IcosahedronGeometry(2, 20);
    const material = new THREE.MeshNormalMaterial({ wireframe: false });
    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    camera.position.z = 5;

    const clock = new THREE.Clock();
    const originalPositions = geometry.attributes.position.array.slice();

    function animate() {
        requestAnimationFrame(animate);
        const time = clock.getElapsedTime();
        const positions = geometry.attributes.position.array;
        for (let i = 0; i < positions.length; i += 3) {
            const x = originalPositions[i];
            const y = originalPositions[i + 1];
            const z = originalPositions[i + 2];
            const noise = Math.sin(x * 2 + time) * Math.cos(y * 1.5 + time) * 0.2;
            const factor = 1 + noise;
            positions[i] = x * factor;
            positions[i + 1] = y * factor;
            positions[i + 2] = z * factor;
        }
        geometry.attributes.position.needsUpdate = true;
        geometry.computeVertexNormals();
        sphere.rotation.y = time * 0.1;
        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// 4. LENIS
if (typeof Lenis !== 'undefined') {
    lenisInstance = new Lenis({ duration: 1.2 });
    function raf(time) { lenisInstance.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
}

// 5. NAV LINKS INTERCEPT
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        if (targetId && lenisInstance) {
            const target = document.querySelector(targetId);
            if (target) {
                lenisInstance.scrollTo(target, { duration: 1.5 });
            }
        } else {
            const target = document.querySelector(targetId);
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// 6. CURSOR LOGIC
const cursorDot = document.querySelector('.cursor-dot');
const cursorCircle = document.querySelector('.cursor-circle');
let mouseX = 0, mouseY = 0;
let circleX = 0, circleY = 0;

document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top = mouseY + 'px';
});

function animateCursor() {
    circleX += (mouseX - circleX) * 0.15;
    circleY += (mouseY - circleY) * 0.15;
    cursorCircle.style.left = circleX + 'px';
    cursorCircle.style.top = circleY + 'px';
    requestAnimationFrame(animateCursor);
}
animateCursor();

document.querySelectorAll('a, .btn-green, .magnetic').forEach(el => {
    el.addEventListener('mouseenter', () => cursorCircle.classList.add('hovered'));
    el.addEventListener('mouseleave', () => cursorCircle.classList.remove('hovered'));
});

// 7. THEME SWITCHER
const sections = document.querySelectorAll('[data-theme]');
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            if (entry.target.dataset.theme === 'dark') document.body.classList.add('dark-mode');
            else document.body.classList.remove('dark-mode');
        }
    });
}, { rootMargin: '-45% 0px -45% 0px' });
sections.forEach(s => observer.observe(s));
