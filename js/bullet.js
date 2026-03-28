// Bullet class - handles projectiles fired by the player
class Bullet {
    constructor(x, y, angle, isBurst = false) {
        this.x = x;
        this.y = y;
        this.radius = isBurst ? 6 : 4;
        this.speed = isBurst ? 800 : 500; // pixels per second

        // Calculate velocity from angle
        this.vx = Math.cos(angle) * this.speed;
        this.vy = Math.sin(angle) * this.speed;

        this.active = true;
        this.damage = isBurst ? 75 : 25;

        // Visual properties
        this.color = isBurst ? '#f0f' : '#ff0';
        this.isBurst = isBurst;
        this.trail = [];
        this.maxTrailLength = 10;
    }

    update(dt, canvasWidth, canvasHeight) {
        // Store trail position
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }

        // Update position
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Check bounds - deactivate if off screen
        const margin = 50;
        if (this.x < -margin || this.x > canvasWidth + margin ||
            this.y < -margin || this.y > canvasHeight + margin) {
            this.active = false;
        }
    }

    draw(ctx) {
        // Draw trail
        for (let i = 0; i < this.trail.length; i++) {
            const alpha = i / this.trail.length * 0.5;
            const size = this.radius * (i / this.trail.length);
            ctx.beginPath();
            ctx.arc(this.trail[i].x, this.trail[i].y, size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 0, ${alpha})`;
            ctx.fill();
        }

        // Draw bullet with glow
        ctx.shadowBlur = this.isBurst ? 20 : 10;
        ctx.shadowColor = this.color;

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();

        // Outer ring - larger for burst bullets
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius + (this.isBurst ? 3 : 1), 0, Math.PI * 2);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.isBurst ? 3 : 2;
        ctx.stroke();

        // Burst bullet special effect - double ring
        if (this.isBurst) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius + 5, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(255, 0, 255, 0.5)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        ctx.shadowBlur = 0;
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            radius: this.radius
        };
    }
}

// Bullet Manager - handles all bullets in the game
class BulletManager {
    constructor() {
        this.bullets = [];
    }

    spawnBullet(x, y, angle) {
        const bullet = new Bullet(x, y, angle);
        // Offset bullet start position to be at gun tip
        bullet.x += Math.cos(angle) * 25;
        bullet.y += Math.sin(angle) * 25;
        this.bullets.push(bullet);
    }

    spawnBurstBullet(x, y, angle) {
        const bullet = new Bullet(x, y, angle, true);
        // Offset bullet start position to be at gun tip
        bullet.x += Math.cos(angle) * 25;
        bullet.y += Math.sin(angle) * 25;
        this.bullets.push(bullet);
    }

    update(dt, canvasWidth, canvasHeight) {
        for (const bullet of this.bullets) {
            bullet.update(dt, canvasWidth, canvasHeight);
        }
        // Remove inactive bullets
        this.bullets = this.bullets.filter(b => b.active);
    }

    draw(ctx) {
        for (const bullet of this.bullets) {
            bullet.draw(ctx);
        }
    }

    clear() {
        this.bullets = [];
    }
}
