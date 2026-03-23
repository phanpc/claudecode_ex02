# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Retro Space Shooter - a browser-based top-down shooter game built with vanilla JavaScript and HTML5 Canvas. No frameworks or build tools are used.

## Running the Game

Open `index.html` directly in a web browser, or serve it via a local HTTP server:
```bash
python3 -m http.server 8000
# Then navigate to http://localhost:8000
```

## Architecture

### Core Structure

The game uses a manager-based architecture with the `Game` class as the central coordinator:

- **main.js** - Entry point; initializes canvas, creates Game instance, sets up event listeners, runs the requestAnimationFrame loop
- **game.js** - Main game engine coordinating all systems (player, bullets, enemies, particles, levels)
- **Player/Enemy/Bullet/Particle classes** - Entity classes with update/draw methods following a consistent pattern

### Manager Classes

Each system has a manager that handles collections of entities:
- `BulletManager` - spawns and updates player bullets
- `EnemyManager` - manages all enemy instances
- `ParticleSystem` - visual effects (explosions, sparks, starfield background)
- `LevelManager` - controls level progression and wave spawning

### Game Loop Pattern

All entities follow the same pattern:
```javascript
update(dt) { /* update state based on delta time */ }
draw(ctx) { /* render to canvas context */ }
getBounds() { return { x, y, radius }; } // for collision detection
```

### Enemy Inheritance Hierarchy

`Enemy` (base class) → `Chaser`, `Strider`, `Shooter` (subclasses with unique behaviors)

- **Chaser** - directly pursues player
- **Strider** - moves in straight lines, bounces off walls
- **Shooter** - maintains distance and fires projectiles

### Level Configuration

`LevelConfig` object in `level.js` defines 3 levels with 3 waves each. Wave configs specify enemy counts, types (weighted array for spawning), and spawn intervals.

### Key Systems

- **Collision detection**: Circle-based (distance check between centers)
- **Input handling**: Keyboard state stored in `game.keys`, mouse position tracked separately
- **Game states**: MENU, PLAYING, PAUSED, GAMEOVER, VICTORY
- **Visual effects**: Screen shake, damage flash overlay, combo indicator

## File Dependencies (Load Order)

Scripts are loaded sequentially in index.html:
1. player.js
2. bullet.js
3. enemy.js
4. particle.js
5. level.js
6. game.js
7. main.js

This order matters - each file depends on previous ones being defined.
