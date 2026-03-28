// Game class - main game engine coordinating all systems
class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        // Game state constants
        this.STATE_MENU = 'MENU';
        this.STATE_PLAYING = 'PLAYING';
        this.STATE_PAUSED = 'PAUSED';
        this.STATE_GAMEOVER = 'GAMEOVER';
        this.STATE_VICTORY = 'VICTORY';

        // Current game state
        this.state = this.STATE_MENU;

        // Score tracking
        this.score = 0;
        this.highScore = localStorage.getItem('retroShooterHighScore') || 0;

        // Input state
        this.keys = {};
        this.mouseX = canvas.width / 2;
        this.mouseY = canvas.height / 2;

        // Screen shake effect
        this.shakeIntensity = 0;
        this.shakeDuration = 0;

        // Damage flash effect
        this.damageFlashTimer = 0;

        // Combo system
        this.comboCount = 0;
        this.comboTimer = 0;
        this.maxComboTime = 2.0; // seconds to maintain combo

        // Initialize all systems
        this.player = null;
        this.bulletManager = new BulletManager();
        this.enemyManager = new EnemyManager();
        this.particleSystem = new ParticleSystem();
        this.levelManager = new LevelManager();

        // Bind methods for event listeners
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleKeyUp = this.handleKeyUp.bind(this);
    }

    init() {
        // Initialize starfield background
        this.particleSystem.initStarfield(this.canvas.width, this.canvas.height);

        // Set up initial player position
        this.resetPlayer();
    }

    resetPlayer() {
        const padding = 100;
        this.player = new Player(
            padding + Math.random() * (this.canvas.width - padding * 2),
            padding + Math.random() * (this.canvas.height - padding * 2)
        );
    }

    start() {
        // Reset all game systems
        this.score = 0;
        this.comboCount = 0;
        this.comboTimer = 0;
        this.shakeIntensity = 0;
        this.damageFlashTimer = 0;

        // Reset managers
        this.bulletManager.clear();
        this.enemyManager.clear();
        this.particleSystem.clear();
        this.particleSystem.initStarfield(this.canvas.width, this.canvas.height);

        // Start first level
        this.levelManager.reset();
        this.levelManager.startLevel(1);

        // Reset player position
        this.resetPlayer();

        // Set game state
        this.state = this.STATE_PLAYING;

        // Hide menu overlay
        document.getElementById('menu-overlay').classList.add('hidden');
        document.getElementById('hud').classList.remove('hidden');

        // Update HUD
        this.updateHUD();
    }

    pause() {
        if (this.state === this.STATE_PLAYING) {
            this.state = this.STATE_PAUSED;
            document.getElementById('pause-screen').classList.add('active');
            document.getElementById('menu-overlay').classList.remove('hidden');
        }
    }

    resume() {
        if (this.state === this.STATE_PAUSED) {
            this.state = this.STATE_PLAYING;
            document.getElementById('pause-screen').classList.remove('active');
            document.getElementById('menu-overlay').classList.add('hidden');
        }
    }

    gameOver() {
        this.state = this.STATE_GAMEOVER;

        // Update high score if needed
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('retroShooterHighScore', this.highScore);
        }

        // Show game over screen
        document.getElementById('final-score').textContent = `Score: ${this.score}`;
        document.getElementById('level-reached').textContent = `Level Reached: ${this.levelManager.getCurrentLevel()}`;
        document.getElementById('game-over-screen').classList.add('active');
        document.getElementById('menu-overlay').classList.remove('hidden');
    }

    victory() {
        this.state = this.STATE_VICTORY;

        // Update high score if needed
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('retroShooterHighScore', this.highScore);
        }

        // Show victory screen
        document.getElementById('victory-score').textContent = `Final Score: ${this.score}`;
        document.getElementById('victory-screen').classList.add('active');
        document.getElementById('menu-overlay').classList.remove('hidden');
    }

    returnToMenu() {
        this.state = this.STATE_MENU;

        // Hide all screens except start screen
        document.querySelectorAll('.menu-screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById('start-screen').classList.add('active');
        document.getElementById('menu-overlay').classList.remove('hidden');
        document.getElementById('hud').classList.add('hidden');
    }

    handleKeyDown(e) {
        this.keys[e.key] = true;

        // Pause with Escape key
        if (e.key === 'Escape' && this.state === this.STATE_PLAYING) {
            this.pause();
        }
    }

    handleKeyUp(e) {
        this.keys[e.key] = false;
    }

    shoot(isBurst = false) {
        if (this.player.shoot(isBurst)) {
            // Spawn bullet at gun tip position
            const gunTipX = this.player.x + Math.cos(this.player.angle) * 25;
            const gunTipY = this.player.y + Math.sin(this.player.angle) * 25;

            if (isBurst) {
                this.bulletManager.spawnBurstBullet(gunTipX, gunTipY, this.player.angle);
                // More screen shake for burst shot
                this.shakeIntensity = 5;
                this.shakeDuration = 0.1;
            } else {
                this.bulletManager.spawnBullet(gunTipX, gunTipY, this.player.angle);
                // Small screen shake on normal shot
                this.shakeIntensity = 2;
                this.shakeDuration = 0.05;
            }
        }
    }

    updateBurstCharge(dt) {
        if (this.player.isChargingBurst) {
            this.player.burstChargeTime += dt;
            // Visual feedback when fully charged
            return this.player.getChargePercentage() >= 1;
        }
        return false;
    }

    handleCollisions() {
        // Bullet vs Enemy collisions
        for (const bullet of this.bulletManager.bullets) {
            if (!bullet.active) continue;

            for (const enemy of this.enemyManager.enemies) {
                if (!enemy.active) continue;

                const dx = bullet.x - enemy.x;
                const dy = bullet.y - enemy.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const combinedRadius = bullet.radius + enemy.radius;

                if (dist < combinedRadius) {
                    // Hit! Deactivate bullet and damage enemy
                    bullet.active = false;

                    // Create hit effect
                    this.particleSystem.emitHit(bullet.x, bullet.y);

                    // Damage enemy
                    if (enemy.takeDamage(bullet.damage)) {
                        // Enemy destroyed
                        enemy.active = false;

                        // Add score with combo bonus
                        const comboBonus = Math.floor(this.comboCount * 10);
                        this.score += enemy.scoreValue + comboBonus;

                        // Increase combo
                        this.comboCount++;
                        this.comboTimer = this.maxComboTime;

                        // Create explosion effect based on enemy type
                        let scale = 1;
                        if (enemy.type === 'strider') scale = 1.5;
                        if (enemy.type === 'shooter') scale = 2;
                        this.particleSystem.emitExplosion(enemy.x, enemy.y, scale);

                        // Screen shake based on enemy type
                        this.shakeIntensity = 3 + scale * 2;
                        this.shakeDuration = 0.1;
                    }
                }
            }
        }

        // Enemy vs Player collisions
        for (const enemy of this.enemyManager.enemies) {
            if (!enemy.active) continue;

            const dx = this.player.x - enemy.x;
            const dy = this.player.y - enemy.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const combinedRadius = this.player.radius + enemy.radius;

            if (dist < combinedRadius) {
                // Player takes damage
                if (this.player.takeDamage(enemy.damage)) {
                    // Player died
                    this.particleSystem.emitExplosion(this.player.x, this.player.y, 3);
                    this.shakeIntensity = 15;
                    this.shakeDuration = 0.3;
                    this.gameOver();
                } else {
                    // Push enemy away
                    const pushAngle = Math.atan2(dy, dx);
                    const pushDist = 30;
                    enemy.x += Math.cos(pushAngle) * pushDist;
                    enemy.y += Math.sin(pushAngle) * pushDist;

                    // Damage flash effect
                    this.damageFlashTimer = 0.15;

                    // Reset combo on damage
                    this.comboCount = 0;
                }
            }
        }
    }

    update(dt) {
        if (this.state !== this.STATE_PLAYING) return;

        // Update player and burst charge
        this.player.update(dt, this.keys, this.mouseX, this.mouseY);
        this.updateBurstCharge(dt);

        // Update bullet manager
        this.bulletManager.update(dt, this.canvas.width, this.canvas.height);

        // Update enemy manager
        this.enemyManager.update(dt, this.player);

        // Update level manager (spawning)
        this.levelManager.update(dt, this.enemyManager);

        // Update particle system
        this.particleSystem.update(dt);

        // Handle collisions
        this.handleCollisions();

        // Update combo timer
        if (this.comboTimer > 0) {
            this.comboTimer -= dt;
            if (this.comboTimer <= 0) {
                this.comboCount = 0;
            }
        }

        // Update screen shake
        if (this.shakeDuration > 0) {
            this.shakeDuration -= dt;
            if (this.shakeDuration <= 0) {
                this.shakeIntensity = 0;
            }
        }

        // Update damage flash
        if (this.damageFlashTimer > 0) {
            this.damageFlashTimer -= dt;
        }

        // Check wave completion
        if (this.levelManager.isWaveComplete(this.enemyManager)) {
            if (this.levelManager.isLevelComplete()) {
                if (this.levelManager.nextLevel()) {
                    // Level transition - clear enemies and particles
                    this.enemyManager.clear();
                    this.bulletManager.clear();

                    // Heal player slightly between levels
                    this.player.heal(25);

                    // Visual feedback for level up
                    this.shakeIntensity = 10;
                    this.shakeDuration = 0.2;
                } else {
                    // All levels complete - victory!
                    this.victory();
                }
            } else {
                // Small delay before next wave
                setTimeout(() => {
                    if (this.state === this.STATE_PLAYING) {
                        this.levelManager.nextWave();
                    }
                }, 2000);
            }
        }

        // Update HUD
        this.updateHUD();
    }

    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#0a0a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Apply screen shake
        this.ctx.save();
        if (this.shakeIntensity > 0) {
            const dx = (Math.random() - 0.5) * this.shakeIntensity;
            const dy = (Math.random() - 0.5) * this.shakeIntensity;
            this.ctx.translate(dx, dy);
        }

        // Draw all game objects
        this.particleSystem.draw(this.ctx);
        this.bulletManager.draw(this.ctx);
        this.enemyManager.draw(this.ctx);

        if (this.state === this.STATE_PLAYING || this.state === this.STATE_PAUSED) {
            this.player.draw(this.ctx);
        }

        // Draw combo indicator
        if (this.comboCount > 1 && this.state === this.STATE_PLAYING) {
            this.ctx.save();
            this.ctx.font = 'bold 24px "Courier New"';
            this.ctx.textAlign = 'center';
            this.ctx.fillStyle = `hsl(${this.comboCount * 10}, 100%, 50%)`;
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = '#ff0';
            this.ctx.fillText(`${this.comboCount}x COMBO!`, this.canvas.width / 2, 80);
            this.ctx.restore();
        }

        // Damage flash overlay
        if (this.damageFlashTimer > 0) {
            this.ctx.save();
            this.ctx.fillStyle = `rgba(255, 0, 0, ${this.damageFlashTimer * 3})`;
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.restore();
        }

        this.ctx.restore(); // Restore from screen shake
    }

    updateHUD() {
        // Update health bar
        const healthPercent = (this.player.health / this.player.maxHealth) * 100;
        document.getElementById('health-bar').style.width = `${healthPercent}%`;

        // Score display
        document.getElementById('score-display').textContent = `Score: ${this.score}`;

        // Update level and wave displays
        if (this.levelManager.getCurrentLevel() > 0) {
            document.getElementById('level-display').textContent = this.levelManager.getProgressText();
            document.getElementById('wave-display').textContent = this.levelManager.getWaveText();
        }

        // Burst charge indicator - show when charging
        const burstContainer = document.getElementById('burst-charge-container');
        if (this.player.isChargingBurst) {
            const chargePct = this.player.getChargePercentage();
            const bar = document.getElementById('burst-charge-bar');

            if (bar && burstContainer) {
                bar.style.width = `${chargePct * 100}%`;
                bar.style.background = `linear-gradient(90deg, hsl(${chargePct * 360}, 100%, 50%) 0%, #f0f 100%)`;

                // Show when fully charged
                if (chargePct >= 1) {
                    burstContainer.classList.add('burst-ready');
                } else {
                    burstContainer.classList.remove('burst-ready');
                }
            }
        } else {
            document.getElementById('burst-charge-container').classList.remove('burst-ready');
        }
    }

    resize(width, height) {
        this.canvas.width = width;
        this.canvas.height = height;

        // Reinitialize starfield on resize
        if (this.particleSystem.getParticleCount() === 0) {
            this.particleSystem.initStarfield(width, height);
        }
    }
}
