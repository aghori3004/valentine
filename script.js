// ===== DOM Elements =====
const screen1 = document.getElementById('screen1');
const screen2 = document.getElementById('screen2');
const screen3 = document.getElementById('screen3');
const continueBtn = document.getElementById('continueBtn');
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const confettiCanvas = document.getElementById('confettiCanvas');
const ctx = confettiCanvas.getContext('2d');

// ===== Canvas Setup =====
function resizeCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// ===== Screen Transitions =====
continueBtn.addEventListener('click', () => {
    screen1.classList.remove('active');
    setTimeout(() => {
        screen2.classList.add('active');
        initNoButtonPosition();
    }, 400);
});

// ===== Runaway No Button Logic =====
let isButtonRunning = false;

function moveNoButton(mouseX, mouseY) {
    const btnRect = noBtn.getBoundingClientRect();
    const btnCenterX = btnRect.left + btnRect.width / 2;
    const btnCenterY = btnRect.top + btnRect.height / 2;

    // Calculate distance from mouse to button center
    const dx = mouseX - btnCenterX;
    const dy = mouseY - btnCenterY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const triggerDistance = 120;

    if (distance < triggerDistance) {
        // First time running - move to body to escape the card's transform context
        if (!isButtonRunning) {
            isButtonRunning = true;

            // Store current dimensions to prevent shrinking
            const width = btnRect.width;
            const height = btnRect.height;

            // Move to body
            document.body.appendChild(noBtn);

            // Set fixed position using viewport coordinates
            noBtn.style.position = 'fixed';
            noBtn.style.left = btnRect.left + 'px';
            noBtn.style.top = btnRect.top + 'px';
            noBtn.style.width = width + 'px';
            noBtn.style.height = height + 'px';
            noBtn.style.margin = '0';
            noBtn.style.zIndex = '1000'; // Make sure it's on top
        }

        // Calculate escape direction (opposite of mouse)
        const angle = Math.atan2(btnCenterY - mouseY, btnCenterX - mouseX);
        const escapeDistance = 150 + Math.random() * 100;

        let newX = btnRect.left + Math.cos(angle) * escapeDistance;
        let newY = btnRect.top + Math.sin(angle) * escapeDistance;

        // Keep within screen bounds
        const padding = 20;
        const maxX = window.innerWidth - btnRect.width - padding;
        const maxY = window.innerHeight - btnRect.height - padding;

        newX = Math.max(padding, Math.min(newX, maxX));
        newY = Math.max(padding, Math.min(newY, maxY));

        // If stuck or near mouse, teleport to random position
        const distToNew = Math.sqrt(Math.pow(mouseX - (newX + btnRect.width / 2), 2) + Math.pow(mouseY - (newY + btnRect.height / 2), 2));

        if (distToNew < triggerDistance) {
            newX = padding + Math.random() * (maxX - padding);
            newY = padding + Math.random() * (maxY - padding);
        }

        noBtn.style.left = newX + 'px';
        noBtn.style.top = newY + 'px';
    }
}

// Track mouse movement
document.addEventListener('mousemove', (e) => {
    // Only run if screen 2 is active and button exists
    if (screen2.classList.contains('active') && noBtn) {
        moveNoButton(e.clientX, e.clientY);
    }
});

// Touch support
document.addEventListener('touchmove', (e) => {
    if (screen2.classList.contains('active') && e.touches.length > 0 && noBtn) {
        moveNoButton(e.touches[0].clientX, e.touches[0].clientY);
    }
});

// Teleport on click
noBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (!isButtonRunning) {
        // Should trigger running init logic first if clicked before moving?
        // But let's just do the teleport logic which handles it
        const rect = noBtn.getBoundingClientRect();
        isButtonRunning = true;
        document.body.appendChild(noBtn);
        noBtn.style.position = 'fixed';
        noBtn.style.width = rect.width + 'px';
        noBtn.style.zIndex = '1000';
    }

    const maxX = window.innerWidth - 100;
    const maxY = window.innerHeight - 50;
    noBtn.style.left = (20 + Math.random() * maxX) + 'px';
    noBtn.style.top = (20 + Math.random() * maxY) + 'px';
});

// ===== Yes Button - Celebration! =====
yesBtn.addEventListener('click', () => {
    screen2.classList.remove('active');

    // Remove the No button if it's running around on body
    if (noBtn && noBtn.parentNode === document.body) {
        noBtn.remove();
    } else {
        noBtn.style.display = 'none';
    }

    setTimeout(() => {
        screen3.classList.add('active');
        startConfetti();
    }, 400);
});

// ===== Confetti Animation =====
const confettiPieces = [];
const confettiColors = ['#e91e63', '#ff4081', '#f48fb1', '#ff6b9d', '#ce93d8', '#ba68c8', '#ff80ab', '#ea80fc', '#f06292', '#ec407a'];
const heartEmojis = ['💕', '💗', '💖', '💘', '💝', '❤️', '🩷', '🤍'];

class ConfettiPiece {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * confettiCanvas.width;
        this.y = -20;
        this.size = Math.random() * 10 + 5;
        this.speedY = Math.random() * 3 + 2;
        this.speedX = Math.random() * 4 - 2;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 10 - 5;
        this.color = confettiColors[Math.floor(Math.random() * confettiColors.length)];
        this.type = Math.random() > 0.3 ? 'rect' : 'heart';
        this.emoji = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
        this.opacity = 1;
    }

    update() {
        this.y += this.speedY;
        this.x += this.speedX;
        this.rotation += this.rotationSpeed;

        // Add some wobble
        this.speedX += Math.random() * 0.4 - 0.2;

        // Reset if off screen
        if (this.y > confettiCanvas.height + 20) {
            this.reset();
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation * Math.PI / 180);
        ctx.globalAlpha = this.opacity;

        if (this.type === 'rect') {
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.size / 2, -this.size / 4, this.size, this.size / 2);
        } else {
            ctx.font = `${this.size * 2}px serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.emoji, 0, 0);
        }

        ctx.restore();
    }
}

function startConfetti() {
    // Create confetti pieces
    for (let i = 0; i < 150; i++) {
        const piece = new ConfettiPiece();
        piece.y = Math.random() * confettiCanvas.height; // Start scattered
        confettiPieces.push(piece);
    }

    animateConfetti();
}

function animateConfetti() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    confettiPieces.forEach(piece => {
        piece.update();
        piece.draw();
    });

    requestAnimationFrame(animateConfetti);
}

// ===== Add floating hearts background animation =====
function createFloatingHeart() {
    const heart = document.createElement('div');
    heart.innerHTML = '💕';
    heart.style.cssText = `
        position: fixed;
        font-size: ${Math.random() * 20 + 15}px;
        left: ${Math.random() * 100}vw;
        top: 100vh;
        opacity: ${Math.random() * 0.3 + 0.1};
        pointer-events: none;
        z-index: 0;
        animation: floatUp ${Math.random() * 5 + 8}s linear forwards;
    `;
    document.body.appendChild(heart);

    setTimeout(() => heart.remove(), 13000);
}

// Add the floating animation
const style = document.createElement('style');
style.textContent = `
    @keyframes floatUp {
        to {
            transform: translateY(-120vh) rotate(${Math.random() * 360}deg);
        }
    }
`;
document.head.appendChild(style);

// Create floating hearts periodically
setInterval(createFloatingHeart, 2000);

// Initial hearts
for (let i = 0; i < 5; i++) {
    setTimeout(createFloatingHeart, i * 400);
}
