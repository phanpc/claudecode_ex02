// Player class - handles player movement, shooting, and rendering
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 15;
        this.speed = 200; // pixels per second
        this.vx = 0;
        this.vy = 0;
        this.angle = 0; // facing angle in radians

        // Combat stats
        this.maxHealth = 100;
        this.health = this.maxHealth;
        this.shootCooldown = 0.2; // seconds between shots
        this.shootTimer = 0;

        // Burst fire mechanics
        this.burstChargeTime = 0;
        this.maxBurstChargeTime = 1.0; // seconds to fully charge burst
        this.isChargingBurst = false;

        // Animation
        this.animationTime = 0;
        this.recoilAmount = 0;

        // Visual properties
        this.color = '#0ff';
        this.gunColor = '#0aa';
    }

    update(dt, keys, mouseX, mouseY) {
        // Update shoot cooldown
        if (this.shootTimer > 0) {
            this.shootTimer -= dt;
        }

        // Update recoil recovery
        if (this.recoilAmount > 0) {
            this.recoilAmount = Math.max(0, this.recoilAmount - dt * 15);
        }

        // Calculate movement direction from keys
        let moveX = 0;
        let moveY = 0;

        if (keys['ArrowUp'] || keys['w'] || keys['W']) moveY -= 1;
        if (keys['ArrowDown'] || keys['s'] || keys['S']) moveY += 1;
        if (keys['ArrowLeft'] || keys['a'] || keys['A']) moveX -= 1;
        if (keys['ArrowRight'] || keys['d'] || keys['D']) moveX += 1;

        // Normalize diagonal movement
        if (moveX !== 0 || moveY !== 0) {
            const length = Math.sqrt(moveX * moveX + moveY * moveY);
            moveX /= length;
            moveY /= length;
        }

        // Apply velocity with smoothing
        this.vx = this.vx * 0.8 + moveX * this.speed * dt;
        this.vy = this.vy * 0.8 + moveY * this.speed * dt;

        // Update position
        this.x += this.vx;
        this.y += this.vy;

        // Calculate angle toward mouse for aiming
        this.angle = Math.atan2(mouseY - this.y, mouseX - this.x);

        // Animation timer
        this.animationTime += dt;
    }

    updateBurstCharge(dt) {
        if (this.isChargingBurst) {
            this.burstChargeTime += dt;
            // Visual feedback for charging
            return true;
        }
        return false;
    }

    resetBurstCharge() {
        this.isChargingBurst = false;
        this.burstChargeTime = 0;
    }

    getChargePercentage() {
        if (!this.isChargingBurst) return 0;
        return Math.min(1, this.burstChargeTime / this.maxBurstChargeTime);
    }

    shoot(isBurst = false) {
        if (this.shootTimer <= 0) {
            this.shootTimer = isBurst ? 0.4 : this.shootCooldown; // Longer cooldown for burst
            this.recoilAmount = isBurst ? 10 : 5; // More recoil for burst
            return true; // Shot fired
        }
        return false; // Cooldown active
    }

    takeDamage(amount) {
        this.health -= amount;
        return this.health <= 0;
    }

    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // Bobbing animation based on movement
        const bobY = Math.sin(this.animationTime * 5) * (Math.abs(this.vx) + Math.abs(this.vy)) * 0.1;

        // Draw body with glow effect
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;

        // Main body circle
        ctx.beginPath();
        ctx.arc(0, bobY, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner detail
        ctx.beginPath();
        ctx.arc(0, bobY, this.radius * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = '#8ff';
        ctx.fill();

        // Draw gun barrel (extends in facing direction)
        const recoilOffset = -this.recoilAmount;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.gunColor;

        ctx.beginPath();
        ctx.rect(5 + recoilOffset, bobY - 4, 20, 8);
        ctx.fillStyle = this.gunColor;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Gun detail
        ctx.beginPath();
        ctx.rect(15 + recoilOffset, bobY - 2, 8, 4);
        ctx.fillStyle = '#0ff';
        ctx.fill();

        // Draw directional indicator (shoulders)
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(-8, bobY - 12, 5, 0, Math.PI * 2);
        ctx.arc(-8, bobY + 12, 5, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();

        // Health indicator ring when damaged
        if (this.health < this.maxHealth) {
            const healthRatio = this.health / this.maxHealth;
            ctx.beginPath();
            ctx.arc(0, bobY, this.radius + 5, -Math.PI/2, (-Math.PI/2) + (Math.PI * 2 * healthRatio));
            ctx.strokeStyle = healthRatio > 0.5 ? '#0f0' : '#f80';
            ctx.lineWidth = 3;
            ctx.stroke();
        }

        // Burst charge indicator ring
        if (this.isChargingBurst) {
            const chargePct = this.getChargePercentage();
            ctx.beginPath();
            ctx.arc(0, bobY, this.radius + 8, -Math.PI/2, (-Math.PI/2) + (Math.PI * 2 * chargePct));
            ctx.strokeStyle = `hsl(${chargePct * 360}, 100%, 50%)`;
            ctx.lineWidth = 4;
            ctx.stroke();

            // Glow effect when fully charged
            if (chargePct >= 1) {
                ctx.shadowBlur = 20;
                ctx.shadowColor = '#f0f';
                ctx.beginPath();
                ctx.arc(0, bobY, this.radius + 8, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(255, 0, 255, 0.5)';
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        }

        ctx.restore();
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            radius: this.radius
        };
    }
}
