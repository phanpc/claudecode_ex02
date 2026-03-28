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

| Type | Behavior | HP | Speed | Damage | Score | Shape |
|------|----------|-----|-------|--------|-------|-------|
| **Chaser** | Direct pursuit of player | 30 | 90 | 10 | 100 | Triangle pointing toward movement |
| **Strider** | Moves straight, bounces off walls, occasionally changes direction | 45 | 70 | 15 | 150 | Diamond with scanning line |
| **Shooter** | Maintains 250-300px range, fires projectiles at player | 60 | 50 | 20 | 200 | Circular turret with rotating barrel |

### Level Configuration

`LevelConfig` object in `level.js` defines 3 levels with 3 waves each:

| Level | Wave 1 | Wave 2 | Wave 3 |
|-------|--------|--------|--------|
| **1** (Intro) | 5 Chasers | 6 Chaser + 2 Strider | 4 Chaser + 4 Strider |
| **2** (Harder) | 4 Chaser + 4 Strider | 4 + 6 + 2 Shooter | 3 + 6 + 6 Shooter |
| **3** (Final) | 12 mixed enemies | 6 + 6 + 6 Shooter | 5 + 5 + 15 Shooter |

Wave configs specify enemy counts, types (weighted array for spawning), and spawn intervals that decrease over time for increasing intensity.

### Key Systems

| System | Details |
|--------|---------|
| **Collision detection** | Circle-based distance checks between entity centers |
| **Input handling** | Keyboard state in `game.keys`, mouse position tracked separately for aiming |
| **Game states** | `MENU`, `PLAYING`, `PAUSED`, `GAMEOVER`, `VICTORY` |
| **Burst Fire** | Hold mouse button to charge (1 sec max); fully charged shots deal 75 damage vs 25 normal, with longer cooldown (0.4s vs 0.2s) |
| **Combo system** | Kill streak bonus: +10 points per kill above base, maintained for 2 seconds between kills, resets on taking damage |
| **Visual effects** | Screen shake (intensity varies by event), damage flash overlay, combo indicator with color cycling, particles (explosions, sparks, smoke, health packs) |

### Player Mechanics

- Movement: WASD/Arrow keys with velocity smoothing (0.8 damping factor)
- Aiming: Mouse tracking calculates angle via `Math.atan2(mouseY - y, mouseX - x)`
- Health: 100 max, regenerates 25 between levels
- Visual indicators: Health ring around ship, burst charge ring when charging

### Visual Effects System (ParticleSystem)

Particle types:
- **explosion**: Orange/red particles that grow then shrink (scale with enemy size)
- **spark**: Yellow high-speed particles for bullet hits and explosions
- **smoke**: Gray particles for larger explosions
- **star**: Permanent background stars (infinite lifetime)
- **health**: Green plus-shaped particles for health effects

Max 300 particles simultaneously; oldest removed when limit reached.

## File Dependencies (Load Order)

Scripts are loaded sequentially in index.html:
1. player.js - Player class with movement, shooting, burst charge mechanics
2. bullet.js - Bullet class and BulletManager
3. enemy.js - Enemy base class + Chaser/Strider/Shooter subclasses + EnemyManager
4. particle.js - Particle class and ParticleSystem
5. level.js - LevelConfig object and LevelManager class
6. game.js - Game engine with state machine, collision handling, HUD updates
7. main.js - DOM initialization, event listeners, requestAnimationFrame loop

This order matters - each file depends on previous ones being defined.

## Known Implementation Notes

### Coupling Issue
`EnemyManager.spawnAtEdge()` reads the global `canvas` variable from `main.js`, creating tight coupling between files that should be independent. Consider passing canvas dimensions as a parameter.

### Burst Fire Logic Distribution
Burst charge tracking is split between:
- `Player.isChargingBurst`, `Player.burstChargeTime`, `Player.getChargePercentage()`
- `Game.updateBurstCharge()` (redundant check)

The game loop updates both - could be consolidated in Player.

### Magic Numbers
Movement speeds, health values, spawn intervals are hardcoded without a central tuning configuration. Consider extracting to a `GameConstants` or `Tuning` object for easier balancing.

### Wave Transition Timing
Wave transitions use `setTimeout` inside the update loop for the 2-second delay before next wave. A timer-based approach would be more consistent with the delta-time pattern used elsewhere.
