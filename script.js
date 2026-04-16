/**
 * Interactive Birthday Logic
 */

class Particle {
    constructor(canvas, x, y, color, speed, angle, friction = 0.95, gravity = 0.1) {
        this.canvas = canvas;
        this.x = x;
        this.y = y;
        this.color = color;
        this.radius = Math.random() * 5 + 2; 
        this.velocity = {
            x: Math.cos(angle) * speed,
            y: Math.sin(angle) * speed
        };
        this.friction = friction;
        this.gravity = gravity;
        this.opacity = 1;
        this.life = 100;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }

    update() {
        this.velocity.x *= this.friction;
        this.velocity.y *= this.friction;
        this.velocity.y += this.gravity;
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.opacity -= 0.01;
        this.life--;
    }
}

class Balloon {
    constructor(canvas) {
        this.canvas = canvas;
        this.radius = Math.random() * 40 + 30; 
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + this.radius; 
        
        // Use Blue & Green theme colors
        const colors = ['#00d2ff', '#39ff14', '#0077b3', '#00ffcc'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        
        this.velocity = {
            x: (Math.random() - 0.5) * 2,
            y: - (Math.random() * 2 + 2) // Floating up
        };
        this.opacity = 0;
        this.maxOpacity = 0.9;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, this.radius * 0.8, this.radius, 0, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();

        // Balloon String
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + this.radius);
        ctx.lineTo(this.x, this.y + this.radius + 40);
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
    }

    update() {
        if (this.opacity < this.maxOpacity) this.opacity += 0.02;
        this.x += this.velocity.x;
        this.y += this.velocity.y;

        // Slight wobble
        this.x += Math.sin(this.y * 0.05) * 0.5;
    }
}

class EffectsEngine {
    constructor() {
        this.canvas = document.getElementById('effectsCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.balloons = [];
        this.stars = [];
        this.isCelebrationActive = false;
        
        window.addEventListener('resize', () => this.resize());
        this.init();
    }

    init() {
        this.resize();
        this.createStars();
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createStars() {
        this.stars = [];
        for (let i = 0; i < 150; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 0.5,
                opacity: Math.random()
            });
        }
    }

    triggerFireworks(x, y) {
        const colors = ['#00d2ff', '#39ff14', '#ffffff', '#ffcc00'];
        const particleCount = 60;
        const color = colors[Math.floor(Math.random() * colors.length)];
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 / particleCount) * i;
            const speed = Math.random() * 8 + 4;
            this.particles.push(new Particle(this.canvas, x, y, color, speed, angle));
        }
    }

    startCelebration() {
        this.isCelebrationActive = true;
        
        // Trigger initial burst
        for (let i = 0; i < 7; i++) {
            setTimeout(() => {
                this.triggerFireworks(
                    Math.random() * this.canvas.width, 
                    Math.random() * this.canvas.height * 0.6
                );
            }, i * 250);
        }

        // Continually spawn balloons and occasional fireworks
        setInterval(() => {
            if (this.isCelebrationActive) {
                if (Math.random() > 0.5) {
                    this.triggerFireworks(
                        Math.random() * this.canvas.width, 
                        Math.random() * this.canvas.height * 0.5
                    );
                }
                
                // Keep max balloons reasonable
                this.balloons = this.balloons.filter(b => b.y + b.radius > -100);
                if (this.balloons.length < 20) {
                    this.balloons.push(new Balloon(this.canvas));
                    this.balloons.push(new Balloon(this.canvas));
                }
            }
        }, 1500);
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw twinkling stars
        this.stars.forEach(s => {
            s.opacity += (Math.random() - 0.5) * 0.1;
            if (s.opacity < 0) s.opacity = 0;
            if (s.opacity > 1) s.opacity = 1;
            
            this.ctx.fillStyle = `rgba(255, 255, 255, ${s.opacity})`;
            this.ctx.beginPath();
            this.ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            this.ctx.fill();
        });

        // Draw and update particles
        this.particles = this.particles.filter(p => p.life > 0);
        this.particles.forEach(p => { p.update(); p.draw(this.ctx); });

        // Draw and update balloons
        if (this.isCelebrationActive) {
            this.balloons.forEach(b => { b.update(); b.draw(this.ctx); });
        }
        
        requestAnimationFrame(() => this.animate());
    }
}

// Stats Tracker
function startStatsTracker() {
    // Arbitrary creation date 18 years ago. Let's make it exactly 18 years from now for wow factor
    const birthDate = new Date();
    birthDate.setFullYear(birthDate.getFullYear() - 18);
    
    function update() {
        const now = new Date();
        const diff = now - birthDate;
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        document.getElementById('stat-days').innerText = days;
        document.getElementById('stat-hours').innerText = hours;
        document.getElementById('stat-minutes').innerText = minutes;
        document.getElementById('stat-seconds').innerText = seconds;
    }
    
    update();
    setInterval(update, 1000);
}

// Wishes Wall
const wishesData = [
    { name: "Bestie ✨", text: "Happy 18th! Welcome to adulthood! Let's make more crazy memories!" },
    { name: "Fam ❤️", text: "May all your dreams come true! We are so proud of you." },
    { name: "Bro 😎", text: "Let's party! Cheers to 18 and all the adventures waiting for you. 🥂" },
    { name: "Cool Friend", text: "Wishing you the absolute best year ahead! Keep shining. 🌟" },
    { name: "School Squad", text: "Happy Birthday!! Can't believe we're finally 18! 🚀" }
];

function populateWishes() {
    const wall = document.getElementById('wishes-wall');
    wall.innerHTML = ''; // Clear just in case
    
    wishesData.forEach((wish, idx) => {
        const el = document.createElement('div');
        el.className = 'wish-card';
        // Random avatar generation using DiceBear API
        const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${wish.name.replace(/\s+/g, '')}&backgroundColor=00d2ff,39ff14`;
        
        el.innerHTML = `
            <img class="wish-avatar" src="${avatarUrl}" alt="avatar">
            <p class="wish-text">"${wish.text}"</p>
            <span class="wish-author">- ${wish.name}</span>
        `;
        // Stagger animation delay
        el.style.transitionDelay = `${idx * 0.1}s`;
        wall.appendChild(el);
    });
}

// Main Initialization
document.addEventListener('DOMContentLoaded', () => {
    const engine = new EffectsEngine();
    
    // UI Elements
    const giftButton = document.getElementById('gift-button');
    const giftSection = document.getElementById('gift-section');
    const messageSection = document.getElementById('message-section');
    const flash = document.querySelector('.reveal-flash');
    const popSound = document.getElementById('pop-sound');
    const bgMusic = document.getElementById('bg-music');
    
    // Scroll Reveal Observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });

    // Gift Interaction
    giftButton.addEventListener('click', () => {
        try {
            popSound.play().catch(e => console.log('Audio play failed:', e));
            bgMusic.play().catch(e => console.log('Audio play failed:', e));
        } catch(e) {}
        
        flash.classList.add('animate-flash');
        
        giftSection.style.opacity = '0';
        giftSection.style.transform = 'scale(0.5)';
        
        setTimeout(() => {
            giftSection.classList.add('hidden');
            messageSection.classList.remove('hidden');
            
            // Start features
            engine.startCelebration();
            startStatsTracker();
            populateWishes();
            
            // Observe elements for scroll animations
            document.querySelectorAll('.scroll-reveal').forEach(el => observer.observe(el));
        }, 500);
    });

    // Cake Interaction
    const candle = document.getElementById('main-candle');
    const flame = document.querySelector('.flame');
    const instruction = document.querySelector('.cake-instruction');
    
    candle.addEventListener('click', () => {
        if (!flame.classList.contains('extinguished')) {
            flame.classList.add('extinguished');
            instruction.innerText = "Wish made! 🎉 Magic incoming...";
            instruction.style.color = 'var(--primary)';
            
            // Massive firework blast from center of cake
            const rect = document.getElementById('digital-cake').getBoundingClientRect();
            for(let i=0; i<10; i++) {
                setTimeout(() => {
                    engine.triggerFireworks(
                        rect.left + rect.width / 2 + (Math.random()*100 - 50), 
                        rect.top + (Math.random()*50)
                    );
                }, i * 150);
            }
        }
    });

    // Interactive magical cursor
    window.addEventListener('mousemove', (e) => {
        if (engine.isCelebrationActive && Math.random() < 0.2) {
            engine.particles.push(new Particle(
                engine.canvas, 
                e.clientX, 
                e.clientY, 
                '#39ff14', 
                Math.random() * 2, 
                Math.random() * Math.PI * 2, 
                0.8, 
                0.05
            ));
        }
    });
});
