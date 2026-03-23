// Level Configuration - defines the structure of each level
const LevelConfig = {
    totalLevels: 3,

    levels: [
        // Level 1 - Introduction
        {
            level: 1,
            waves: 3,
            waveConfigs: [
                { enemies: 5, types: ['chaser'], spawnInterval: 2.0 },
                { enemies: 8, types: ['chaser', 'chaser', 'strider'], spawnInterval: 1.8 },
                { enemies: 10, types: ['chaser', 'chaser', 'strider', 'strider'], spawnInterval: 1.5 }
            ]
        },

        // Level 2 - Getting Tougher
        {
            level: 2,
            waves: 3,
            waveConfigs: [
                { enemies: 8, types: ['chaser', 'strider'], spawnInterval: 1.5 },
                { enemies: 12, types: ['chaser', 'strider', 'strider', 'shooter'], spawnInterval: 1.3 },
                { enemies: 15, types: ['chaser', 'strider', 'shooter', 'shooter'], spawnInterval: 1.0 }
            ]
        },

        // Level 3 - Final Challenge
        {
            level: 3,
            waves: 3,
            waveConfigs: [
                { enemies: 12, types: ['chaser', 'strider', 'shooter'], spawnInterval: 1.2 },
                { enemies: 18, types: ['strider', 'strider', 'shooter', 'shooter'], spawnInterval: 0.9 },
                { enemies: 25, types: ['chaser', 'strider', 'shooter', 'shooter', 'shooter'], spawnInterval: 0.7 }
            ]
        }
    ],

    getLevelConfig(level) {
        return this.levels[level - 1] || null;
    },

    getWaveConfig(level, wave) {
        const levelConfig = this.getLevelConfig(level);
        if (!levelConfig) return null;
        return levelConfig.waveConfigs[wave - 1] || null;
    }
};

// Level Manager - manages current level state and progression
class LevelManager {
    constructor() {
        this.currentLevel = 0;
        this.currentWave = 0;
        this.enemiesToSpawn = 0;
        this.enemiesSpawned = 0;
        this.spawnTimer = 0;
        this.spawnInterval = 2.0;
        this.isSpawningComplete = false;
    }

    startLevel(level) {
        this.currentLevel = level;
        this.startWave(1);
    }

    startWave(wave) {
        this.currentWave = wave;
        const waveConfig = LevelConfig.getWaveConfig(this.currentLevel, this.currentWave);

        if (waveConfig) {
            this.enemiesToSpawn = waveConfig.enemies;
            this.enemiesSpawned = 0;
            this.spawnInterval = waveConfig.spawnInterval;
            this.spawnTimer = 0;
            this.isSpawningComplete = false;

            // Store enemy types for spawning
            this.enemyTypes = waveConfig.types;
        } else {
            // No more waves in this level - level complete!
            this.isSpawningComplete = true;
        }
    }

    update(dt, enemyManager) {
        if (this.isSpawningComplete) return;

        // Check if we've spawned all enemies for this wave
        if (this.enemiesSpawned >= this.enemiesToSpawn) {
            this.isSpawningComplete = true;
            return;
        }

        // Update spawn timer
        this.spawnTimer += dt;

        // Spawn enemy when timer is ready
        if (this.spawnTimer >= this.spawnInterval && enemyManager.getEnemyCount() < 15) {
            const type = this.enemyTypes[this.enemiesSpawned % this.enemyTypes.length];
            enemyManager.spawnAtEdge(type);
            this.enemiesSpawned++;
            this.spawnTimer = 0;

            // Gradually decrease spawn interval for intensity
            if (this.spawnInterval > 0.5) {
                this.spawnInterval *= 0.98;
            }
        }
    }

    isWaveComplete(enemyManager) {
        return this.isSpawningComplete && enemyManager.getEnemyCount() === 0;
    }

    isLevelComplete() {
        const levelConfig = LevelConfig.getLevelConfig(this.currentLevel);
        return this.currentWave >= levelConfig.waves;
    }

    nextWave() {
        const levelConfig = LevelConfig.getLevelConfig(this.currentLevel);
        if (this.currentWave < levelConfig.waves) {
            this.startWave(this.currentWave + 1);
            return true;
        }
        return false;
    }

    nextLevel() {
        if (this.currentLevel < LevelConfig.totalLevels) {
            this.startLevel(this.currentLevel + 1);
            return true;
        }
        return false; // All levels complete - victory!
    }

    reset() {
        this.currentLevel = 0;
        this.currentWave = 0;
        this.enemiesToSpawn = 0;
        this.enemiesSpawned = 0;
        this.spawnTimer = 0;
        this.spawnInterval = 2.0;
        this.isSpawningComplete = false;
    }

    getCurrentLevel() {
        return this.currentLevel;
    }

    getCurrentWave() {
        return this.currentWave;
    }

    getTotalWaves() {
        const levelConfig = LevelConfig.getLevelConfig(this.currentLevel);
        return levelConfig ? levelConfig.waves : 0;
    }

    getProgressText() {
        return `Level: ${this.currentLevel}`;
    }

    getWaveText() {
        return `Wave: ${this.currentWave}/${this.getTotalWaves()}`;
    }
}
