const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let particlesArray;
let animationId;

// Handle flexible resizing
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    init();
}

window.addEventListener('resize', () => {
    // Debounce resize to prevent too many re-inits
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(resizeCanvas, 100);
});

let resizeTimeout;
resizeCanvas();

// Mouse position
let mouse = {
    x: null,
    y: null,
    radius: 150
}

window.addEventListener('mousemove', (event) => {
    mouse.x = event.x;
    mouse.y = event.y;
});

window.addEventListener('mouseout', () => {
    mouse.x = undefined;
    mouse.y = undefined;
})

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = (Math.random() * 2) + 1; // 1px to 3px
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = (Math.random() * 30) + 1;
        // Random drift velocity
        this.vx = (Math.random() * 0.5) - 0.25;
        this.vy = (Math.random() * 0.5) - 0.25;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#00f2ff';
        ctx.closePath();
        ctx.fill();
    }

    update() {
        // 1. Basic Movement (Drift)
        this.x += this.vx;
        this.y += this.vy;

        // 2. Mouse Interaction (Repulsion/Attraction)
        // If we want a "live" feel, let's do a gentle attraction or repulsion.
        // Let's go with a magnetic attraction for "control", or repulsion for "dispersal".
        // The original code had repulsion. Let's make it smarter.
        
        if (mouse.x != undefined && mouse.y != undefined) {
             let dx = mouse.x - this.x;
             let dy = mouse.y - this.y;
             let distance = Math.sqrt(dx * dx + dy * dy);

             if (distance < mouse.radius) {
                 const forceDirectionX = dx / distance;
                 const forceDirectionY = dy / distance;
                 const force = (mouse.radius - distance) / mouse.radius;
                 const directionX = forceDirectionX * force * this.density;
                 const directionY = forceDirectionY * force * this.density;
                 
                 // Repulsion (move away)
                 this.x -= directionX;
                 this.y -= directionY;
             }
        }

        // 3. Boundary Wrap-around or Bounce
        // Wrap-around looks more "infinite"
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;

        this.draw();
    }
}

function init() {
    particlesArray = [];
    // Adjust density based on screen size
    let numberOfParticles = (canvas.height * canvas.width) / 15000;
    // Cap particles for performance
    numberOfParticles = Math.min(numberOfParticles, 150);
    
    for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle());
    }
}

function connect() {
    let opacityValue = 1;
    for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
            let distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x))
                + ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
            
            // Connect if close enough
            if (distance < (canvas.width/7) * (canvas.height/7) && distance < 20000) {
                opacityValue = 1 - (distance / 20000);
                let ctxColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#00f2ff';
                
                // Parse hex to rgba for opacity
                // Simple heuristic for hex
                if (ctxColor.startsWith('#')) {
                    // This is a rough conversion, ideally we just use the hex
                    // But we need opacity.
                    // Let's hardcode a fallback dynamic color routine or just use globalAlpha
                     ctx.globalAlpha = opacityValue * 0.5;
                     ctx.strokeStyle = ctxColor;
                } else {
                     ctx.strokeStyle = ctxColor; // Fallback
                     ctx.globalAlpha = opacityValue * 0.5;
                }

                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                ctx.stroke();
                ctx.globalAlpha = 1; // Reset
            }
        }
    }
}

function animate() {
    animationId = requestAnimationFrame(animate);
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear canvas

    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
    }
    connect();
}

// Start
init();
animate();
