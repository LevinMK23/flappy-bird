// Game constants
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const GRAVITY = 0.5;
const JUMP_STRENGTH = -9;
const BIRD_SIZE = 30;
const PIPE_WIDTH = 60;
const PIPE_GAP = 180;
const PIPE_SPEED = 2;
const GROUND_HEIGHT = 50;

// Game state
let gameState = 'start'; // 'start', 'playing', 'gameOver'
let score = 0;
let highScore = localStorage.getItem('flappyHighScore') || 0;
let frames = 0;

// Bird object
const bird = {
    x: 100,
    y: canvas.height / 2,
    velocity: 0,
    radius: BIRD_SIZE / 2,

    draw() {
        // Bird body (gradient circle)
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
        gradient.addColorStop(0, '#FFD700');
        gradient.addColorStop(1, '#FFA500');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Bird eye
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(this.x + 8, this.y - 5, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(this.x + 10, this.y - 5, 3, 0, Math.PI * 2);
        ctx.fill();

        // Bird beak
        ctx.fillStyle = '#FF6347';
        ctx.beginPath();
        ctx.moveTo(this.x + this.radius, this.y);
        ctx.lineTo(this.x + this.radius + 10, this.y - 3);
        ctx.lineTo(this.x + this.radius + 10, this.y + 3);
        ctx.closePath();
        ctx.fill();
    },

    update() {
        this.velocity += GRAVITY;
        this.y += this.velocity;

        // Ground collision
        if (this.y + this.radius > canvas.height - GROUND_HEIGHT) {
            this.y = canvas.height - GROUND_HEIGHT - this.radius;
            this.velocity = 0;
            if (gameState === 'playing') {
                endGame();
            }
        }

        // Ceiling collision
        if (this.y - this.radius < 0) {
            this.y = this.radius;
            this.velocity = 0;
        }
    },

    jump() {
        this.velocity = JUMP_STRENGTH;
    },

    reset() {
        this.y = canvas.height / 2;
        this.velocity = 0;
    }
};

// Pipes array
const pipes = [];

function createPipe() {
    const minHeight = 50;
    const maxHeight = canvas.height - GROUND_HEIGHT - PIPE_GAP - 50;
    const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;

    pipes.push({
        x: canvas.width,
        topHeight: topHeight,
        bottomY: topHeight + PIPE_GAP,
        scored: false
    });
}

function drawPipes() {
    pipes.forEach(pipe => {
        // Top pipe with gradient
        const topGradient = ctx.createLinearGradient(pipe.x, 0, pipe.x + PIPE_WIDTH, 0);
        topGradient.addColorStop(0, '#2ECC71');
        topGradient.addColorStop(1, '#27AE60');

        ctx.fillStyle = topGradient;
        ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);

        // Top pipe cap
        ctx.fillStyle = '#229954';
        ctx.fillRect(pipe.x - 5, pipe.topHeight - 20, PIPE_WIDTH + 10, 20);

        // Bottom pipe with gradient
        const bottomGradient = ctx.createLinearGradient(pipe.x, 0, pipe.x + PIPE_WIDTH, 0);
        bottomGradient.addColorStop(0, '#2ECC71');
        bottomGradient.addColorStop(1, '#27AE60');

        ctx.fillStyle = bottomGradient;
        ctx.fillRect(pipe.x, pipe.bottomY, PIPE_WIDTH, canvas.height - pipe.bottomY - GROUND_HEIGHT);

        // Bottom pipe cap
        ctx.fillStyle = '#229954';
        ctx.fillRect(pipe.x - 5, pipe.bottomY, PIPE_WIDTH + 10, 20);
    });
}

function updatePipes() {
    pipes.forEach((pipe, index) => {
        pipe.x -= PIPE_SPEED;

        // Check for scoring
        if (!pipe.scored && pipe.x + PIPE_WIDTH < bird.x) {
            score++;
            pipe.scored = true;
            updateScore();
        }

        // Remove off-screen pipes
        if (pipe.x + PIPE_WIDTH < 0) {
            pipes.splice(index, 1);
        }

        // Check collision
        if (checkCollision(pipe)) {
            endGame();
        }
    });
}

function checkCollision(pipe) {
    if (bird.x + bird.radius > pipe.x && bird.x - bird.radius < pipe.x + PIPE_WIDTH) {
        if (bird.y - bird.radius < pipe.topHeight || bird.y + bird.radius > pipe.bottomY) {
            return true;
        }
    }
    return false;
}

function drawGround() {
    const groundGradient = ctx.createLinearGradient(0, canvas.height - GROUND_HEIGHT, 0, canvas.height);
    groundGradient.addColorStop(0, '#8B4513');
    groundGradient.addColorStop(1, '#654321');

    ctx.fillStyle = groundGradient;
    ctx.fillRect(0, canvas.height - GROUND_HEIGHT, canvas.width, GROUND_HEIGHT);

    // Ground pattern
    ctx.fillStyle = '#5C3317';
    for (let i = 0; i < canvas.width; i += 20) {
        ctx.fillRect(i, canvas.height - GROUND_HEIGHT, 10, 5);
    }
}

function drawBackground() {
    // Sky gradient
    const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    skyGradient.addColorStop(0, '#87CEEB');
    skyGradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    const cloudOffset = (frames * 0.2) % 600;

    drawCloud(100 - cloudOffset, 80);
    drawCloud(300 - cloudOffset, 120);
    drawCloud(500 - cloudOffset, 60);
    drawCloud(700 - cloudOffset, 100);
}

function drawCloud(x, y) {
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.arc(x + 25, y, 25, 0, Math.PI * 2);
    ctx.arc(x + 50, y, 20, 0, Math.PI * 2);
    ctx.fill();
}

function updateScore() {
    document.getElementById('score').textContent = score;
}

function updateHighScore() {
    document.getElementById('highScore').textContent = highScore;
}

function startGame() {
    gameState = 'playing';
    score = 0;
    frames = 0;
    pipes.length = 0;
    bird.reset();
    updateScore();

    document.getElementById('startScreen').classList.add('hidden');
    document.getElementById('gameOverScreen').classList.add('hidden');
}

function endGame() {
    gameState = 'gameOver';

    // Update high score
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('flappyHighScore', highScore);
        updateHighScore();
        document.getElementById('highScoreMessage').textContent = '🎉 Новый рекорд!';
    } else {
        document.getElementById('highScoreMessage').textContent = '';
    }

    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOverScreen').classList.remove('hidden');
}

function gameLoop() {
    frames++;

    // Draw background
    drawBackground();

    if (gameState === 'playing') {
        // Update and draw bird
        bird.update();

        // Create new pipes
        if (frames % 120 === 0) {
            createPipe();
        }

        // Update and draw pipes
        updatePipes();
        drawPipes();
    }

    // Always draw bird and ground
    bird.draw();
    drawGround();

    requestAnimationFrame(gameLoop);
}

// Event listeners
document.getElementById('startButton').addEventListener('click', startGame);
document.getElementById('restartButton').addEventListener('click', startGame);

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (gameState === 'start') {
            startGame();
        }
        if (gameState === 'playing') {
            bird.jump();
        }
    }
});

canvas.addEventListener('click', () => {
    if (gameState === 'start') {
        startGame();
    }
    if (gameState === 'playing') {
        bird.jump();
    }
});

// Initialize
updateHighScore();
gameLoop();
