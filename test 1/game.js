// ============================================
// SPACE SHOOTER - JOGO DE NAVES
// ============================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// ============================================
// VARIÁVEIS DO JOGO
// ============================================
let gameRunning = true;
let score = 0;
let lives = 3;
let level = 1;
let enemiesKilled = 0;

// ============================================
// CLASSE DO JOGADOR (NAVE)
// ============================================
class Player {
    constructor() {
        this.x = canvas.width / 2;
        this.y = canvas.height - 60;
        this.width = 30;
        this.height = 40;
        this.speed = 5;
        this.velX = 0;
    }

    update() {
        this.x += this.velX;

        // Limitar aos limites da tela
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > canvas.width) this.x = canvas.width - this.width;
    }

    draw() {
        ctx.save();
        ctx.fillStyle = '#00ff00';
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 2;

        // Corpo da nave
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y);
        ctx.lineTo(this.x + this.width, this.y + this.height);
        ctx.lineTo(this.x + this.width - 8, this.y + this.height - 10);
        ctx.lineTo(this.x + this.width / 2, this.y + this.height - 5);
        ctx.lineTo(this.x + 8, this.y + this.height - 10);
        ctx.lineTo(this.x, this.y + this.height);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Cabine
        ctx.fillStyle = '#00aa00';
        ctx.fillRect(this.x + 10, this.y + 5, 10, 8);

        // Motor (glow)
        ctx.fillStyle = 'rgba(255, 255, 0, 0.7)';
        ctx.fillRect(this.x + 8, this.y + this.height - 8, 14, 5);

        ctx.restore();
    }

    getCollisionBox() {
        return { x: this.x, y: this.y, width: this.width, height: this.height };
    }
}

// ============================================
// CLASSE DE PROJÉTIL
// ============================================
class Bullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 4;
        this.height = 15;
        this.speed = 8;
    }

    update() {
        this.y -= this.speed;
    }

    draw() {
        ctx.fillStyle = '#ffff00';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(this.x, this.y, this.width, 3);
    }

    getCollisionBox() {
        return { x: this.x, y: this.y, width: this.width, height: this.height };
    }

    isOffScreen() {
        return this.y < 0;
    }
}

// ============================================
// CLASSE DE INIMIGO
// ============================================
class Enemy {
    constructor(x, y, type = 1) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.width = 25;
        this.height = 25;
        this.speed = 2 + (level * 0.5);
        this.velX = Math.random() > 0.5 ? 2 : -2;
        this.velY = 1 + (level * 0.3);
        this.health = type === 1 ? 1 : 2;
        this.maxHealth = this.health;
        this.shootTimer = Math.random() * 100;
    }

    update() {
        this.x += this.velX;
        this.y += this.velY;

        // Bouncing nas laterais
        if (this.x < 0 || this.x + this.width > canvas.width) {
            this.velX *= -1;
        }

        this.shootTimer--;
    }

    draw() {
        ctx.save();

        // Cor baseada no tipo
        if (this.type === 1) {
            ctx.fillStyle = '#ff0000';
        } else {
            ctx.fillStyle = '#ff6600';
        }

        ctx.strokeStyle = '#ffff00';
        ctx.lineWidth = 1;

        // Corpo do inimigo
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y);
        ctx.lineTo(this.x + this.width, this.y + this.height / 2);
        ctx.lineTo(this.x + this.width / 2, this.y + this.height);
        ctx.lineTo(this.x, this.y + this.height / 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Barra de vida para inimigos resistentes
        if (this.maxHealth > 1) {
            ctx.fillStyle = '#00ff00';
            ctx.fillRect(this.x, this.y - 5, this.width, 2);
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(this.x, this.y - 5, (this.width * this.health) / this.maxHealth, 2);
        }

        ctx.restore();
    }

    getCollisionBox() {
        return { x: this.x, y: this.y, width: this.width, height: this.height };
    }

    isOffScreen() {
        return this.y > canvas.height;
    }

    takeDamage(amount = 1) {
        this.health -= amount;
        return this.health <= 0;
    }
}

// ============================================
// CLASSE DE PROJÉTIL INIMIGO
// ============================================
class EnemyBullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 5;
        this.height = 12;
        this.speed = 5;
    }

    update() {
        this.y += this.speed;
    }

    draw() {
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.fillStyle = '#ffff00';
        ctx.fillRect(this.x + 1, this.y + 1, 3, 3);
    }

    getCollisionBox() {
        return { x: this.x, y: this.y, width: this.width, height: this.height };
    }

    isOffScreen() {
        return this.y > canvas.height;
    }
}

// ============================================
// CLASSE DE PARTÍCULA (EXPLOSÃO)
// ============================================
class Particle {
    constructor(x, y, color = '#ffff00') {
        this.x = x;
        this.y = y;
        this.velX = (Math.random() - 0.5) * 6;
        this.velY = (Math.random() - 0.5) * 6;
        this.life = 30;
        this.maxLife = 30;
        this.color = color;
        this.size = Math.random() * 3 + 1;
    }

    update() {
        this.x += this.velX;
        this.y += this.velY;
        this.life--;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.life / this.maxLife;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    isDead() {
        return this.life <= 0;
    }
}

// ============================================
// INICIALIZAÇÃO DO JOGO
// ============================================
const player = new Player();
let bullets = [];
let enemies = [];
let enemyBullets = [];
let particles = [];
let spawnTimer = 0;
let spawnRate = 80;

// Spawn de inimigos iniciais
function spawnEnemies() {
    for (let i = 0; i < 3 + level; i++) {
        const x = Math.random() * (canvas.width - 30);
        const type = Math.random() > 0.7 ? 2 : 1;
        enemies.push(new Enemy(x, -30, type));
    }
}

spawnEnemies();

// ============================================
// CONTROLES
// ============================================
const keys = {};

document.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    keys[e.key] = true;

    if (e.key === ' ') {
        e.preventDefault();
        shoot();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
    keys[e.key] = false;
});

// ============================================
// FUNÇÕES
// ============================================
function shoot() {
    if (!gameRunning) return;
    bullets.push(new Bullet(player.x + player.width / 2 - 2, player.y));
}

function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

function createExplosion(x, y, color = '#ffff00') {
    for (let i = 0; i < 10; i++) {
        particles.push(new Particle(x, y, color));
    }
}

function update() {
    if (!gameRunning) return;

    // Atualizar movimento do jogador
    player.velX = 0;
    if (keys['arrowleft'] || keys['a']) player.velX = -player.speed;
    if (keys['arrowright'] || keys['d']) player.velX = player.speed;
    player.update();

    // Atualizar projéteis do jogador
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].update();
        if (bullets[i].isOffScreen()) {
            bullets.splice(i, 1);
            continue;
        }
    }

    // Atualizar inimigos
    for (let i = enemies.length - 1; i >= 0; i--) {
        enemies[i].update();

        // Inimigos atiram
        if (enemies[i].shootTimer <= 0) {
            enemyBullets.push(new EnemyBullet(enemies[i].x + enemies[i].width / 2, enemies[i].y + enemies[i].height));
            enemies[i].shootTimer = 60 + Math.random() * 40;
        }

        // Colisão com projéteis do jogador
        for (let j = bullets.length - 1; j >= 0; j--) {
            if (checkCollision(bullets[j].getCollisionBox(), enemies[i].getCollisionBox())) {
                if (enemies[i].takeDamage()) {
                    score += 10 * enemies[i].type;
                    enemiesKilled++;
                    createExplosion(enemies[i].x + enemies[i].width / 2, enemies[i].y + enemies[i].height / 2, '#ff6600');
                    enemies.splice(i, 1);
                } else {
                    createExplosion(bullets[j].x, bullets[j].y, '#ffaa00');
                }
                bullets.splice(j, 1);
                break;
            }
        }
    }

    // Atualizar projéteis inimigos
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
        enemyBullets[i].update();

        // Colisão com jogador
        if (checkCollision(enemyBullets[i].getCollisionBox(), player.getCollisionBox())) {
            lives--;
            createExplosion(player.x + player.width / 2, player.y + player.height / 2, '#ff0000');
            enemyBullets.splice(i, 1);

            if (lives <= 0) {
                gameRunning = false;
                showGameOver();
            }
            continue;
        }

        if (enemyBullets[i].isOffScreen()) {
            enemyBullets.splice(i, 1);
        }
    }

    // Atualizar partículas
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        if (particles[i].isDead()) {
            particles.splice(i, 1);
        }
    }

    // Spawn de novos inimigos
    spawnTimer++;
    if (spawnTimer > spawnRate && enemies.length < 5 + level * 2) {
        const x = Math.random() * (canvas.width - 30);
        const type = Math.random() > 0.8 - (level * 0.05) ? 2 : 1;
        enemies.push(new Enemy(x, -30, type));
        spawnTimer = 0;
        if (spawnRate > 40) spawnRate -= 0.5;
    }

    // Aumentar dificuldade
    if (enemiesKilled % 20 === 0 && enemiesKilled > 0 && level === Math.floor(enemiesKilled / 20)) {
        level++;
    }

    // Atualizar UI
    document.getElementById('score').textContent = score;
    document.getElementById('enemies').textContent = enemies.length;
    document.getElementById('lives').textContent = lives;
}

function draw() {
    // Fundo com efeito de stars
    ctx.fillStyle = '#0a0e27';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Gradiente
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, 'rgba(0, 0, 50, 0.1)');
    gradient.addColorStop(1, 'rgba(0, 100, 50, 0.1)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Desenhar jogador
    player.draw();

    // Desenhar projéteis do jogador
    bullets.forEach(bullet => bullet.draw());

    // Desenhar inimigos
    enemies.forEach(enemy => enemy.draw());

    // Desenhar projéteis inimigos
    enemyBullets.forEach(bullet => bullet.draw());

    // Desenhar partículas
    particles.forEach(particle => particle.draw());
}

function showGameOver() {
    document.getElementById('gameOverModal').classList.add('active');
    document.getElementById('finalScore').textContent = score;
    document.getElementById('enemiesKilled').textContent = enemiesKilled;
}

// ============================================
// LOOP PRINCIPAL
// ============================================
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();