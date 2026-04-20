const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let score = 0;
const keys = { w: false, a: false, s: false, d: false };

class Player {
    constructor(x, y, radius, color) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.speed = 5;
    }

    draw() {
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }

    update() {
        if (keys.w && this.y > this.radius) this.y -= this.speed;
        if (keys.s && this.y < canvas.height - this.radius) this.y += this.speed;
        if (keys.a && this.x > this.radius) this.x -= this.speed;
        if (keys.d && this.x < canvas.width - this.radius) this.x += this.speed;
        this.draw();
    }
}

class Projectile {
    constructor(x, y, radius, color, velocity) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.velocity = velocity;
    }
    draw() {
        ctx.save();
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }
    update() {
        this.draw();
        this.x += this.velocity.x;
        this.y += this.velocity.y;
    }
}

class Enemy {
    constructor(x, y, radius, color, velocity) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.velocity = velocity;
    }
    draw() {
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 3;
        ctx.stroke(); // Hollow circles for enemies look cooler
        ctx.restore();
    }
    update() {
        this.draw();
        // Move towards the player's current position
        const angle = Math.atan2(player.y - this.y, player.x - this.x);
        this.x += Math.cos(angle) * 1.5; 
        this.y += Math.sin(angle) * 1.5;
    }
}

const player = new Player(canvas.width / 2, canvas.height / 2, 12, '#00ffcc');
const projectiles = [];
const enemies = [];

// Input Listeners
window.addEventListener('keydown', (e) => { if (keys.hasOwnProperty(e.key.toLowerCase())) keys[e.key.toLowerCase()] = true; });
window.addEventListener('keyup', (e) => { if (keys.hasOwnProperty(e.key.toLowerCase())) keys[e.key.toLowerCase()] = false; });

window.addEventListener('click', (event) => {
    const angle = Math.atan2(event.clientY - player.y, event.clientX - player.x);
    const velocity = { x: Math.cos(angle) * 8, y: Math.sin(angle) * 8 };
    projectiles.push(new Projectile(player.x, player.y, 4, '#fff', velocity));
});

function spawnEnemies() {
    setInterval(() => {
        const radius = Math.random() * 20 + 10;
        let x = Math.random() < 0.5 ? -radius : canvas.width + radius;
        let y = Math.random() * canvas.height;
        enemies.push(new Enemy(x, y, radius, `hsl(${Math.random() * 360}, 70%, 60%)`, {x: 0, y: 0}));
    }, 1500);
}

function animate() {
    requestAnimationFrame(animate);
    ctx.fillStyle = 'rgba(10, 10, 10, 0.2)'; // Faded background for trails
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    player.update();

    projectiles.forEach((p, i) => {
        p.update();
        if (p.x < 0 || p.x > canvas.width || p.y < 0 || p.y > canvas.height) projectiles.splice(i, 1);
    });

    enemies.forEach((enemy, ei) => {
        enemy.update();
        
        // Collision: Enemy vs Player
        if (Math.hypot(player.x - enemy.x, player.y - enemy.y) < enemy.radius + player.radius) {
            alert("GAME OVER! Score: " + score);
            document.location.reload();
        }

        // Collision: Enemy vs Projectile
        projectiles.forEach((p, pi) => {
            if (Math.hypot(p.x - enemy.x, p.y - enemy.y) < enemy.radius + p.radius) {
                score += 10;
                scoreEl.innerText = score;
                enemies.splice(ei, 1);
                projectiles.splice(pi, 1);
            }
        });
    });
}

animate();
spawnEnemies();