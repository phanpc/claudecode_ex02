// Enemy class - base class for all enemy types
class Enemy {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.active = true;
        this.animationTime = 0;

        // Default values - overridden by subclasses
        this.radius = 15;
        this.speed = 80;
        this.health = 30;
        this.maxHealth = 30;
        this.damage = 10;
        this.scoreValue = 100;
        this.color = '#f44';

        // Movement
        this.vx = 0;
        this.vy = 0;

        // For shooter enemies
        this.shootCooldown = 0;
        this.shootTimer = 0;
    }

    update(dt, player) {
        this.animationTime += dt;
        // Default behavior - overridden by subclasses
    }

    takeDamage(amount) {
        this.health -= amount;
        return this.health <= 0;
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            radius: this.radius
        };
    }

    draw(ctx) {
        // Default rendering - overridden by subclasses
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;

        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Health indicator
        const healthRatio = this.health / this.maxHealth;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.6, -Math.PI/2, (-Math.PI/2) + (Math.PI * 2 * healthRatio));
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.restore();
    }
}

// Chaser Enemy - directly pursues the player
class Chaser extends Enemy {
    constructor(x, y) {
        super(x, y, 'chaser');
        this.radius = 14;
        this.speed = 90;
        this.health = 30;
        this.maxHealth = 30;
        this.damage = 10;
        this.scoreValue = 100;
        this.color = '#f44';
    }

    update(dt, player) {
        super.update(dt, player);

        // Move directly toward player
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 0) {
            this.vx = (dx / dist) * this.speed;
            this.vy = (dy / dist) * this.speed;
        }

        this.x += this.vx * dt;
        this.y += this.vy * dt;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Calculate angle toward player for rotation effect
        const pulse = Math.sin(this.animationTime * 3) * 0.1 + 1;

        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;

        // Draw triangular shape pointing in movement direction
        const angle = Math.atan2(this.vy, this.vx);
        ctx.rotate(angle);

        ctx.beginPath();
        ctx.moveTo(12 * pulse, 0);
        ctx.lineTo(-8 * pulse, -10 * pulse);
        ctx.lineTo(-6 * pulse, 0);
        ctx.lineTo(-8 * pulse, 10 * pulse);
        ctx.closePath();

        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner detail
        ctx.beginPath();
        ctx.moveTo(4 * pulse, 0);
        ctx.lineTo(-4 * pulse, -5 * pulse);
        ctx.lineTo(-4 * pulse, 5 * pulse);
        ctx.closePath();
        ctx.fillStyle = '#822';
        ctx.fill();

        // Health indicator ring
        const healthRatio = this.health / this.maxHealth;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 3, -Math.PI/2, (-Math.PI/2) + (Math.PI * 2 * healthRatio));
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
    }
}

// Strider Enemy - moves in straight lines, bounces off walls
class Strider extends Enemy {
    constructor(x, y) {
        super(x, y, 'strider');
        this.radius = 16;
        this.speed = 70;
        this.health = 45;
        this.maxHealth = 45;
        this.damage = 15;
        this.scoreValue = 150;
        this.color = '#a0f';

        // Initial random direction
        const angle = Math.random() * Math.PI * 2;
        this.vx = Math.cos(angle) * this.speed;
        this.vy = Math.sin(angle) * this.speed;
    }

    update(dt, player) {
        super.update(dt, player);

        // Move in current direction
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Check wall collisions and bounce
        const margin = 30;
        if (this.x < margin || this.x > canvas.width - margin) {
            this.vx *= -1;
            this.x = Math.max(margin, Math.min(this.x, canvas.width - margin));
        }
        if (this.y < margin || this.y > canvas.height - margin) {
            this.vy *= -1;
            this.y = Math.max(margin, Math.min(this.y, canvas.height - margin));
        }

        // Occasionally change direction toward player
        if (Math.random() < 0.02) {
            const dx = player.x - this.x;
            const dy = player.y - this.y;
            const angle = Math.atan2(dy, dx);
            this.vx = Math.cos(angle) * this.speed;
            this.vy = Math.sin(angle) * this.speed;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Scanning animation
        const scanOffset = Math.sin(this.animationTime * 4) * 3;

        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;

        // Draw diamond shape
        ctx.beginPath();
        ctx.moveTo(0, -this.radius);
        ctx.lineTo(this.radius, 0);
        ctx.lineTo(0, this.radius);
        ctx.lineTo(-this.radius, 0);
        ctx.closePath();

        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner scanning line effect
        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.5, scanOffset);
        ctx.lineTo(this.radius * 0.5, scanOffset);
        ctx.strokeStyle = '#f0f';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Health indicator ring
        const healthRatio = this.health / this.maxHealth;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 4, -Math.PI/2, (-Math.PI/2) + (Math.PI * 2 * healthRatio));
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
    }
}

// Shooter Enemy - stays at distance and fires projectiles
class Shooter extends Enemy {
    constructor(x, y) {
        super(x, y, 'shooter');
        this.radius = 18;
        this.speed = 50;
        this.health = 60;
        this.maxHealth = 60;
        this.damage = 20;
        this.scoreValue = 200;
        this.color = '#fa0';

        // Shooting mechanics
        this.shootCooldown = 1.5;
        this.shootTimer = Math.random() * this.shootCooldown;
        this.fireRange = 300;
    }

    update(dt, player) {
        super.update(dt, player);

        // Update shoot timer
        if (this.shootTimer > 0) {
            this.shootTimer -= dt;
        }

        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Move toward player if too far, stop if in range
        if (dist > this.fireRange) {
            if (dist > 0) {
                this.vx = (dx / dist) * this.speed;
                this.vy = (dy / dist) * this.speed;
            }
        } else if (dist < this.fireRange - 50) {
            // Move away if too close
            if (dist > 0) {
                this.vx = -(dx / dist) * this.speed;
                this.vy = -(dy / dist) * this.speed;
            }
        } else {
            // Stay in position, just rotate toward player
            this.vx = 0;
            this.vy = 0;
        }

        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Keep within bounds
        const margin = 40;
        this.x = Math.max(margin, Math.min(this.x, canvas.width - margin));
        this.y = Math.max(margin, Math.min(this.y, canvas.height - margin));
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Rotate toward player
        const angleToPlayer = Math.atan2(player.y - this.y, player.x - this.x);
        ctx.rotate(angleToPlayer);

        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;

        // Main body (circular turret)
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Rotating barrel indicator
        const barrelPulse = Math.sin(this.animationTime * 6) * 0.2 + 1;
        ctx.beginPath();
        ctx.rect(8, -4 * barrelPulse, 15, 8);
        ctx.fillStyle = '#c70';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Inner detail
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = '#fa0';
        ctx.fill();

        // Health indicator ring
        const healthRatio = this.health / this.maxHealth;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 5, -Math.PI/2, (-Math.PI/2) + (Math.PI * 2 * healthRatio));
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Shooting indicator
        if (this.shootTimer <= 0) {
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 10, 0, Math.PI * 2);
            ctx.strokeStyle = '#ff0';
            ctx.lineWidth = 3;
            ctx.stroke();
        }

        ctx.restore();
    }
}

// Enemy Manager - handles all enemies in the game
class EnemyManager {
    constructor() {
        this.enemies = [];
        this.spawnTimer = 0;
        this.spawnInterval = 2.0; // seconds between spawns
    }

    spawnEnemy(type, x, y) {
        let enemy;
        switch (type) {
            case 'chaser':
                enemy = new Chaser(x, y);
                break;
            case 'strider':
                enemy = new Strider(x, y);
                break;
            case 'shooter':
                enemy = new Shooter(x, y);
                break;
            default:
                enemy = new Chaser(x, y);
        }
        this.enemies.push(enemy);
    }

    spawnAtEdge(type) {
        // Spawn at random edge of screen
        const margin = 50;
        let x, y;

        if (Math.random() < 0.5) {
            // Left or right edge
            x = Math.random() < 0.5 ? -margin : canvas.width + margin;
            y = Math.random() * canvas.height;
        } else {
            // Top or bottom edge
            x = Math.random() * canvas.width;
            y = Math.random() < 0.5 ? -margin : canvas.height + margin;
        }

        this.spawnEnemy(type, x, y);
    }

    update(dt, player) {
        // Update spawn timer
        if (this.spawnTimer > 0) {
            this.spawnTimer -= dt;
        }

        // Update all enemies
        for (const enemy of this.enemies) {
            enemy.update(dt, player);
        }

        // Remove inactive enemies
        this.enemies = this.enemies.filter(e => e.active);
    }

    draw(ctx) {
        for (const enemy of this.enemies) {
            enemy.draw(ctx);
        }
    }

    clear() {
        this.enemies = [];
        this.spawnTimer = 0;
    }

    getEnemyCount() {
        return this.enemies.length;
    }
}
