// Main entry point - initializes the game and handles all events

// Global canvas reference for enemy.js to access
let canvas;

// Game instance
let game;

// Last frame time for delta calculation
let lastTime = 0;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Get canvas element
    canvas = document.getElementById('gameCanvas');

    // Set initial canvas size to window size
    resizeCanvas();

    // Create game instance
    game = new Game(canvas);
    game.init();

    // Set up event listeners
    setupEventListeners();

    // Start the game loop
    requestAnimationFrame(gameLoop);
});

// Resize canvas to fill window
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    if (game) {
        game.resize(canvas.width, canvas.height);
    }
}

// Set up all event listeners
function setupEventListeners() {
    // Window resize
    window.addEventListener('resize', resizeCanvas);

    // Keyboard events
    document.addEventListener('keydown', (e) => {
        if (game) game.handleKeyDown(e);
    });

    document.addEventListener('keyup', (e) => {
        if (game) game.handleKeyUp(e);
    });

    // Mouse movement - track position for aiming
    canvas.addEventListener('mousemove', (e) => {
        if (game) {
            const rect = canvas.getBoundingClientRect();
            game.mouseX = e.clientX - rect.left;
            game.mouseY = e.clientY - rect.top;
        }
    });

    // Mouse click - shooting
    canvas.addEventListener('mousedown', (e) => {
        if (game && game.state === game.STATE_PLAYING) {
            game.shoot();
        }
    });

    // UI Button event listeners
    document.getElementById('start-btn').addEventListener('click', () => {
        if (game) game.start();
    });

    document.getElementById('resume-btn').addEventListener('click', () => {
        if (game) game.resume();
    });

    document.getElementById('quit-btn').addEventListener('click', () => {
        if (game) game.returnToMenu();
    });

    document.getElementById('restart-btn').addEventListener('click', () => {
        if (game) game.start();
    });

    document.getElementById('main-menu-btn').addEventListener('click', () => {
        if (game) game.returnToMenu();
    });
}

// Main game loop using requestAnimationFrame
function gameLoop(currentTime) {
    // Calculate delta time in seconds
    const dt = Math.min((currentTime - lastTime) / 1000, 0.1); // Cap at 0.1s to prevent huge jumps
    lastTime = currentTime;

    // Update game state
    if (game) {
        game.update(dt);
    }

    // Draw everything
    if (game) {
        game.draw();
    }

    // Continue the loop
    requestAnimationFrame(gameLoop);
}
