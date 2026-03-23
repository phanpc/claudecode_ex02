// Particle class - individual particle for visual effects
class Particle {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.active = true;

        // Type-specific properties
        switch (type) {
            case 'explosion':
                this.vx = (Math.random() - 0.5) * 300;
                this.vy = (Math.random() - 0.5) * 300;
                this.size = Math.random() * 4 + 2;
                this.maxSize = this.size;
                this.color = `hsl(${Math.random() * 60 + 10}, 100%, 50%)`; // Orange to red hues
                this.lifetime = Math.random() * 0.3 + 0.2;
                this.maxLifetime = this.lifetime;
                this.decayRate = 1;
                this.alpha = 1;
                break;

            case 'spark':
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 200 + 100;
                this.vx = Math.cos(angle) * speed;
                this.vy = Math.sin(angle) * speed;
                this.size = Math.random() * 2 + 1;
                this.maxSize = this.size;
                this.color = '#ff0'; // Yellow sparks
                this.lifetime = Math.random() * 0.2 + 0.1;
                this.maxLifetime = this.lifetime;
                this.decayRate = 1;
                this.alpha = 1;
                break;

            case 'smoke':
                const smokeAngle = Math.random() * Math.PI * 2;
                const smokeSpeed = Math.random() * 50 + 20;
                this.vx = Math.cos(smokeAngle) * smokeSpeed;
                this.vy = Math.sin(smokeAngle) * smokeSpeed;
                this.size = Math.random() * 6 + 4;
                this.maxSize = this.size;
                this.color = '#888'; // Gray smoke
                this.lifetime = Math.random() * 0.5 + 0.3;
                this.maxLifetime = this.lifetime;
                this.decayRate = 1;
                this.alpha = 0.6;
                break;

            case 'star':
                this.vx = (Math.random() - 0.5) * 20;
                this.vy = (Math.random() - 0.5) * 20;
                this.size = Math.random() * 1.5 + 0.5;
                this.maxSize = this.size;
                this.color = '#fff';
                this.lifetime = Infinity; // Stars don't die
                this.maxLifetime = Infinity;
                this.decayRate = 0;
                this.alpha = Math.random() * 0.5 + 0.3;
                break;

            case 'health':
                this.vx = (Math.random() - 0.5) * 100;
                this.vy = (Math.random() - 0.5) * 100;
                this.size = 6;
                this.maxSize = this.size;
                this.color = '#0f0'; // Green for health
                this.lifetime = 3;
                this.maxLifetime = this.lifetime;
                this.decayRate = 1;
                this.alpha = 1;
                break;

            default:
                this.vx = (Math.random() - 0.5) * 200;
                this.vy = (Math.random() - 0.5) * 200;
                this.size = Math.random() * 3 + 1;
                this.maxSize = this.size;
                this.color = '#fff';
                this.lifetime = 0.5;
                this.maxLifetime = this.lifetime;
                this.decayRate = 1;
                this.alpha = 1;
        }

        // For pulsing effects
        this.pulsePhase = Math.random() * Math.PI * 2;
    }

    update(dt) {
        // Update lifetime
        if (this.lifetime !== Infinity) {
            this.lifetime -= dt * this.decayRate;
            if (this.lifetime <= 0) {
                this.active = false;
                return;
            }

            // Fade out based on remaining lifetime
            this.alpha = this.lifetime / this.maxLifetime;
        }

        // Update position
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Apply friction to slow particles over time
        if (this.type !== 'star') {
            this.vx *= 0.98;
            this.vy *= 0.98;
        }

        // Pulse effect for some particle types
        if (this.type === 'explosion' || this.type === 'health') {
            this.pulsePhase += dt * 10;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Calculate current size with pulse effect
        let currentSize = this.size;
        if (this.type === 'explosion') {
            // Explosion particles grow then shrink
            const progress = 1 - (this.lifetime / this.maxLifetime);
            currentSize = this.size * (progress < 0.5 ? progress * 2 : (1 - progress) * 2 + 1);
        } else if (this.type === 'health') {
            // Health particles pulse
            currentSize = this.size * (Math.sin(this.pulsePhase) * 0.3 + 1);
        }

        ctx.globalAlpha = this.alpha;

        if (this.type === 'star') {
            // Draw star as a small twinkling point
            const twinkle = Math.sin(this.pulsePhase) * 0.2 + 1;
            ctx.beginPath();
            ctx.arc(0, 0, currentSize * twinkle, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        } else if (this.type === 'health') {
            // Draw health particle as a plus sign or heart shape
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;

            // Simple cross/plus shape for health
            const size = currentSize * 2;
            ctx.fillStyle = this.color;
            ctx.fillRect(-size/6, -size/2, size/3, size);
            ctx.fillRect(-size/2, -size/6, size, size/3);
        } else {
            // Standard particle rendering
            if (this.type === 'explosion') {
                ctx.shadowBlur = 8;
                ctx.shadowColor = this.color;
            }

            ctx.beginPath();
            ctx.arc(0, 0, currentSize, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();

            // Add glow for sparks
            if (this.type === 'spark') {
                ctx.shadowBlur = 5;
                ctx.shadowColor = '#ff0';
                ctx.beginPath();
                ctx.arc(0, 0, currentSize * 0.6, 0, Math.PI * 2);
                ctx.fillStyle = '#fff';
                ctx.fill();
            }
        }

        ctx.restore();
    }
}

// Particle System - manages all particles in the game
class ParticleSystem {
    constructor() {
        this.particles = [];
        this.maxParticles = 300; // Limit total particles for performance
    }

    emit(x, y, type, count = 1) {
        for (let i = 0; i < count; i++) {
            if (this.particles.length >= this.maxParticles) {
                // Remove oldest particle to make room
                this.particles.shift();
            }
            this.particles.push(new Particle(x, y, type));
        }
    }

    emitExplosion(x, y, scale = 1) {
        // Main explosion particles
        const explosionCount = Math.floor(10 * scale);
        this.emit(x, y, 'explosion', explosionCount);

        // Add some sparks
        const sparkCount = Math.floor(5 * scale);
        this.emit(x, y, 'spark', sparkCount);

        // Add smoke for larger explosions
        if (scale > 1) {
            const smokeCount = Math.floor(3 * scale);
            this.emit(x, y, 'smoke', smokeCount);
        }
    }

    emitHit(x, y) {
        // Small spark burst for bullet hits
        this.emit(x, y, 'spark', 5);
    }

    emitHealthPack(x, y) {
        // Special effect when health pack spawns or is collected
        this.emit(x, y, 'health', 8);
    }

    initStarfield(canvasWidth, canvasHeight) {
        // Create background starfield
        const starCount = Math.floor((canvasWidth * canvasHeight) / 10000);
        for (let i = 0; i < starCount; i++) {
            const x = Math.random() * canvasWidth;
            const y = Math.random() * canvasHeight;
            this.particles.push(new Particle(x, y, 'star'));
        }
    }

    update(dt) {
        for (const particle of this.particles) {
            particle.update(dt);
        }

        // Remove inactive particles (but keep stars)
        this.particles = this.particles.filter(p => p.active || p.type === 'star');
    }

    draw(ctx) {
        // Draw stars first (background)
        for (const particle of this.particles) {
            if (particle.type === 'star') {
                particle.draw(ctx);
            }
        }

        // Then draw other particles
        for (const particle of this.particles) {
            if (particle.type !== 'star') {
                particle.draw(ctx);
            }
        }
    }

    clear() {
        this.particles = [];
    }

    getParticleCount() {
        return this.particles.length;
    }
}
