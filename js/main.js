// Main entry point - initializes the game and handles all events

// Global canvas reference for enemy.js to access
let canvas;

// Game instance
let game;

// Last frame time for delta calculation
let lastTime = 0;

// Burst fire tracking
let isMouseDown = false;
let burstFireTimer = 0; // Cooldown between burst charges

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

    // Mouse down - start charging burst fire
    canvas.addEventListener('mousedown', (e) => {
        if (e.button === 0 && game && game.state === game.STATE_PLAYING) {
            isMouseDown = true;
            // Start charging burst immediately
            game.player.isChargingBurst = true;
        }
    });

    // Mouse up - fire based on charge level
    canvas.addEventListener('mouseup', (e) => {
        if (e.button === 0 && game && game.state === game.STATE_PLAYING) {
            isMouseDown = false;

            // Fire burst bullet if charged, otherwise normal shot
            const chargePct = game.player.getChargePercentage();
            if (chargePct >= 1) {
                game.shoot(true); // burst fire
            } else {
                game.shoot(false); // normal shot
            }

            // Reset charge and apply cooldown before next charge possible
            game.player.resetBurstCharge();
        }
    });

    // Mouse leave - reset charge if mouse leaves canvas
    canvas.addEventListener('mouseleave', () => {
        isMouseDown = false;
        if (game && game.state === game.STATE_PLAYING) {
            game.player.resetBurstCharge();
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
