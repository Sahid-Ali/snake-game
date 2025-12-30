const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const speedDisplayElement = document.getElementById('speedDisplay');

const gridSize = 20;
let tileCount = canvas.width / gridSize;

// Function to resize canvas for mobile
function resizeCanvas() {
    const container = document.querySelector('.game-container');
    const containerWidth = container.clientWidth - 60; // Account for padding
    const maxCanvasSize = Math.min(400, containerWidth);
    
    // Calculate size that's divisible by gridSize
    const newSize = Math.floor(maxCanvasSize / gridSize) * gridSize;
    
    canvas.width = newSize;
    canvas.height = newSize;
    canvas.style.width = newSize + 'px';
    canvas.style.height = newSize + 'px';
    
    tileCount = canvas.width / gridSize;
    
    // Redraw if game elements exist
    if (food.x !== undefined) {
        draw();
    }
}

// Resize on window resize
window.addEventListener('resize', resizeCanvas);

let snake = [];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let gameRunning = false;
let gamePaused = false;
let gameLoop = null;
let gameSpeed = 200; // Default speed in milliseconds
const speedLevels = [
    { ms: 300, name: 'Slow' },
    { ms: 200, name: 'Normal' },
    { ms: 150, name: 'Fast' },
    { ms: 100, name: 'Very Fast' },
    { ms: 70, name: 'Extreme' }
];
let currentSpeedIndex = 1; // Start at Normal speed

// Load high score from localStorage
let highScore = localStorage.getItem('snakeHighScore') || 0;
highScoreElement.textContent = highScore;

// Generate random food position
function generateFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    // Make sure food doesn't spawn on snake
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            return;
        }
    }
}

// Draw game
function draw() {
    clearCanvas();
    drawSnake();
    drawFood();
}

function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    const radius = (gridSize - 2) / 2;
    const centerOffset = gridSize / 2;
    
    // Draw body segments with realistic gradients and shadows
    for (let i = 1; i < snake.length; i++) {
        const x = snake[i].x * gridSize + centerOffset;
        const y = snake[i].y * gridSize + centerOffset;
        
        // Create gradient for body segment
        const gradient = ctx.createRadialGradient(x - 2, y - 2, 0, x, y, radius);
        gradient.addColorStop(0, '#8B7EC8');
        gradient.addColorStop(0.5, '#667eea');
        gradient.addColorStop(1, '#4A5C9E');
        
        // Draw shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.arc(x + 1, y + 1, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw body segment with gradient
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Add scale texture
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.arc(x - 2, y - 2, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Add dark border for definition
        ctx.strokeStyle = '#4A5C9E';
        ctx.lineWidth = 1;
        ctx.stroke();
    }
    
    // Draw head with more realistic appearance
    const headX = snake[0].x * gridSize + centerOffset;
    const headY = snake[0].y * gridSize + centerOffset;
    const headRadius = radius + 2;
    
    // Head shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.arc(headX + 1, headY + 1, headRadius, 0, Math.PI * 2);
    ctx.fill();
    
    // Head gradient (darker/more distinct)
    const headGradient = ctx.createRadialGradient(headX - 2, headY - 2, 0, headX, headY, headRadius);
    headGradient.addColorStop(0, '#A893D9');
    headGradient.addColorStop(0.4, '#764ba2');
    headGradient.addColorStop(1, '#5A3F7A');
    
    ctx.fillStyle = headGradient;
    ctx.beginPath();
    ctx.arc(headX, headY, headRadius, 0, Math.PI * 2);
    ctx.fill();
    
    // Head border
    ctx.strokeStyle = '#5A3F7A';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    
    // Draw realistic eyes with pupils
    const eyeSize = 4;
    const pupilSize = 2;
    const eyeOffset = 5;
    let eye1X, eye1Y, eye2X, eye2Y;
    
    // Determine eye positions based on direction
    if (dx === 1) { // Moving right
        eye1X = headX + eyeOffset; eye1Y = headY - eyeOffset;
        eye2X = headX + eyeOffset; eye2Y = headY + eyeOffset;
    } else if (dx === -1) { // Moving left
        eye1X = headX - eyeOffset; eye1Y = headY - eyeOffset;
        eye2X = headX - eyeOffset; eye2Y = headY + eyeOffset;
    } else if (dy === -1) { // Moving up
        eye1X = headX - eyeOffset; eye1Y = headY - eyeOffset;
        eye2X = headX + eyeOffset; eye2Y = headY - eyeOffset;
    } else if (dy === 1) { // Moving down
        eye1X = headX - eyeOffset; eye1Y = headY + eyeOffset;
        eye2X = headX + eyeOffset; eye2Y = headY + eyeOffset;
    } else { // Default position
        eye1X = headX + eyeOffset; eye1Y = headY - eyeOffset;
        eye2X = headX + eyeOffset; eye2Y = headY + eyeOffset;
    }
    
    // Draw eyes with highlights
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(eye1X, eye1Y, eyeSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(eye2X, eye2Y, eyeSize, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw pupils
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(eye1X, eye1Y, pupilSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(eye2X, eye2Y, pupilSize, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye highlights
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(eye1X - 1, eye1Y - 1, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(eye2X - 1, eye2Y - 1, 1, 0, Math.PI * 2);
    ctx.fill();
}

function drawFood() {
    const radius = (gridSize - 2) / 2;
    const centerOffset = gridSize / 2;
    const x = food.x * gridSize + centerOffset;
    const y = food.y * gridSize + centerOffset;
    
    // Draw shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(x + 1, y + 1, radius, radius * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Create gradient for apple-like appearance
    const foodGradient = ctx.createRadialGradient(x - 3, y - 3, 0, x, y, radius);
    foodGradient.addColorStop(0, '#ff6b6b');
    foodGradient.addColorStop(0.5, '#e74c3c');
    foodGradient.addColorStop(1, '#c0392b');
    
    // Draw main body of food
    ctx.fillStyle = foodGradient;
    ctx.beginPath();
    ctx.ellipse(x, y, radius, radius * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Add highlight shine
    const highlightGradient = ctx.createRadialGradient(x - 4, y - 4, 0, x - 4, y - 4, radius / 2);
    highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
    highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    
    ctx.fillStyle = highlightGradient;
    ctx.beginPath();
    ctx.arc(x - 3, y - 3, radius / 2.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Add small stem on top
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(x - 1, y - radius - 2, 2, 3);
    
    // Add border for definition
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y, radius, radius * 0.85, 0, 0, Math.PI * 2);
    ctx.stroke();
}

// Move snake
function moveSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Check wall collision
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }

    // Check self collision (skip the tail since it will be removed)
    for (let i = 0; i < snake.length - 1; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    // Check food collision
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        generateFood();
        // Update high score
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
    } else {
        snake.pop();
    }
}

function gameOver() {
    gameRunning = false;
    gamePaused = false;
    clearInterval(gameLoop);
    finalScoreElement.textContent = score;
    gameOverElement.classList.add('show');
}

function startGame() {
    if (gameRunning && !gamePaused) return;
    
    if (gamePaused) {
        gamePaused = false;
        gameLoop = setInterval(gameStep, gameSpeed);
        return;
    }

    // Reset game state
    initSnake();
    dx = 1;  // Start moving right by default
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    gameOverElement.classList.remove('show');
    generateFood();
    gameRunning = true;
    gamePaused = false;
    gameLoop = setInterval(gameStep, gameSpeed);
}

function pauseGame() {
    if (!gameRunning) return;
    if (gamePaused) {
        gamePaused = false;
        gameLoop = setInterval(gameStep, gameSpeed);
    } else {
        gamePaused = true;
        clearInterval(gameLoop);
    }
}

function resetGame() {
    gameRunning = false;
    gamePaused = false;
    clearInterval(gameLoop);
    initSnake();
    dx = 1;  // Start moving right by default
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    gameOverElement.classList.remove('show');
    generateFood();
    draw();
    // Automatically start the game after reset
    startGame();
}

function exitGame() {
    gameRunning = false;
    gamePaused = false;
    clearInterval(gameLoop);
    initSnake();
    dx = 0;  // No movement when exited
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    gameOverElement.classList.remove('show');
    generateFood();
    draw();
}

function gameStep() {
    moveSnake();
    draw();
}

function changeDirection(direction) {
    if (!gameRunning || gamePaused) return;

    switch(direction) {
        case 'up':
            if (dy !== 1) { dx = 0; dy = -1; }
            break;
        case 'down':
            if (dy !== -1) { dx = 0; dy = 1; }
            break;
        case 'left':
            if (dx !== 1) { dx = -1; dy = 0; }
            break;
        case 'right':
            if (dx !== -1) { dx = 1; dy = 0; }
            break;
    }
}

// Keyboard controls
document.addEventListener('keydown', (e) => {
    if (!gameRunning && e.key !== ' ') return;

    switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            e.preventDefault();
            changeDirection('up');
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            e.preventDefault();
            changeDirection('down');
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            e.preventDefault();
            changeDirection('left');
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            e.preventDefault();
            changeDirection('right');
            break;
        case ' ':
            e.preventDefault();
            if (!gameRunning) {
                startGame();
            } else {
                pauseGame();
            }
            break;
    }
});

function updateSpeed() {
    gameSpeed = speedLevels[currentSpeedIndex].ms;
    speedDisplayElement.textContent = speedLevels[currentSpeedIndex].name;
    
    // Update the game loop if game is running
    if (gameRunning && !gamePaused) {
        clearInterval(gameLoop);
        gameLoop = setInterval(gameStep, gameSpeed);
    }
}

function increaseSpeed() {
    if (currentSpeedIndex < speedLevels.length - 1) {
        currentSpeedIndex++;
        updateSpeed();
    }
}

function decreaseSpeed() {
    if (currentSpeedIndex > 0) {
        currentSpeedIndex--;
        updateSpeed();
    }
}

// Initialize snake position after canvas is resized
function initSnake() {
    const centerX = Math.floor(tileCount / 2);
    const centerY = Math.floor(tileCount / 2);
    snake = [{ x: centerX, y: centerY }];
}

// Initialize
resizeCanvas();
initSnake();
generateFood();
draw();
updateSpeed();

