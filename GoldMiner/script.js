class GoldMinerGame {
    constructor() {
        this.score = 0;
        this.target = 1000;
        this.time = 60;
        this.level = 1;
        this.gameState = 'stopped'; // stopped, playing, paused
        this.treasures = [];
        this.rope = null;
        this.hook = null;
        this.isSwinging = true;
        this.isExtending = false;
        this.isRetracting = false;
        this.swingAngle = 0;
        this.swingDirection = 1;
        this.ropeLength = 100;
        this.maxRopeLength = 400;
        this.caughtTreasure = null;
        this.gameTimer = null;
        
        this.treasureTypes = {
            gold: { value: 100, size: 25, weight: 1, color: '#FFD700' },
            diamond: { value: 300, size: 20, weight: 0.5, color: '#87CEEB' },
            ruby: { value: 200, size: 22, weight: 0.8, color: '#FF0000' },
            emerald: { value: 150, size: 24, weight: 0.7, color: '#00FF00' },
            rock: { value: 10, size: 30, weight: 2, color: '#A9A9A9' }
        };
        
        this.init();
    }
    
    init() {
        this.rope = document.getElementById('rope');
        this.hook = document.getElementById('hook');
        this.setupEventListeners();
        this.generateTreasures();
        this.updateDisplay();
    }
    
    setupEventListeners() {
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.pauseGame());
        document.getElementById('restartBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('playAgainBtn').addEventListener('click', () => this.restartGame());
        
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && this.gameState === 'playing') {
                e.preventDefault();
                this.throwHook();
            }
        });
        
        document.querySelector('.game-area').addEventListener('click', (e) => {
            if (this.gameState === 'playing' && this.isSwinging) {
                this.throwHook();
            }
        });
    }
    
    startGame() {
        this.gameState = 'playing';
        this.startTimer();
        this.startSwinging();
        document.getElementById('startBtn').style.display = 'none';
        document.getElementById('pauseBtn').style.display = 'inline-block';
    }
    
    pauseGame() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            clearInterval(this.gameTimer);
            document.getElementById('pauseBtn').textContent = '继续';
        } else if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.startTimer();
            document.getElementById('pauseBtn').textContent = '暂停';
        }
    }
    
    restartGame() {
        this.gameState = 'stopped';
        this.score = 0;
        this.time = 60;
        this.level = 1;
        this.target = 1000;
        this.ropeLength = 100;
        this.isSwinging = true;
        this.isExtending = false;
        this.isRetracting = false;
        this.caughtTreasure = null;
        
        clearInterval(this.gameTimer);
        
        this.rope.style.height = '100px';
        this.rope.classList.remove('pulling');
        this.hook.classList.remove('sparkle');
        
        this.generateTreasures();
        this.updateDisplay();
        this.hideGameOverModal();
        
        document.getElementById('startBtn').style.display = 'inline-block';
        document.getElementById('pauseBtn').style.display = 'none';
        document.getElementById('pauseBtn').textContent = '暂停';
    }
    
    startTimer() {
        this.gameTimer = setInterval(() => {
            this.time--;
            this.updateDisplay();
            
            if (this.time <= 0) {
                this.endGame();
            }
        }, 1000);
    }
    
    startSwinging() {
        const swing = () => {
            if (this.gameState === 'playing' && this.isSwinging) {
                this.swingAngle += this.swingDirection * 2;
                
                if (this.swingAngle >= 45) {
                    this.swingDirection = -1;
                } else if (this.swingAngle <= -45) {
                    this.swingDirection = 1;
                }
                
                this.rope.style.transform = `translateX(-50%) rotate(${this.swingAngle}deg)`;
                requestAnimationFrame(swing);
            }
        };
        swing();
    }
    
    throwHook() {
        if (!this.isSwinging || this.isExtending || this.isRetracting) return;
        
        this.isSwinging = false;
        this.isExtending = true;
        
        const extendRope = () => {
            if (this.ropeLength < this.maxRopeLength && this.isExtending) {
                this.ropeLength += 5;
                this.rope.style.height = this.ropeLength + 'px';
                
                if (this.checkTreasureCollision()) {
                    this.isExtending = false;
                    this.retractRope();
                } else {
                    requestAnimationFrame(extendRope);
                }
            } else {
                this.isExtending = false;
                this.retractRope();
            }
        };
        
        extendRope();
    }
    
    checkTreasureCollision() {
        const hookRect = this.hook.getBoundingClientRect();
        
        for (let i = 0; i < this.treasures.length; i++) {
            const treasure = this.treasures[i];
            const treasureElement = treasure.element;
            const treasureRect = treasureElement.getBoundingClientRect();
            
            if (this.isColliding(hookRect, treasureRect)) {
                this.caughtTreasure = treasure;
                treasureElement.style.display = 'none';
                this.treasures.splice(i, 1);
                this.hook.classList.add('sparkle');
                return true;
            }
        }
        return false;
    }
    
    isColliding(rect1, rect2) {
        return !(rect1.right < rect2.left || 
                rect1.left > rect2.right || 
                rect1.bottom < rect2.top || 
                rect1.top > rect2.bottom);
    }
    
    retractRope() {
        this.isRetracting = true;
        
        const retract = () => {
            if (this.ropeLength > 100 && this.isRetracting) {
                const speed = this.caughtTreasure ? 
                    Math.max(1, 3 / this.treasureTypes[this.caughtTreasure.type].weight) : 3;
                
                this.ropeLength -= speed;
                this.rope.style.height = this.ropeLength + 'px';
                requestAnimationFrame(retract);
            } else {
                this.isRetracting = false;
                this.completeCatch();
            }
        };
        
        retract();
    }
    
    completeCatch() {
        if (this.caughtTreasure) {
            this.score += this.treasureTypes[this.caughtTreasure.type].value;
            this.caughtTreasure = null;
            this.hook.classList.remove('sparkle');
            
            if (this.score >= this.target) {
                this.levelUp();
            }
        }
        
        this.ropeLength = 100;
        this.rope.style.height = '100px';
        this.rope.style.transform = 'translateX(-50%) rotate(0deg)';
        this.swingAngle = 0;
        this.isSwinging = true;
        
        if (this.gameState === 'playing') {
            this.startSwinging();
        }
        
        this.updateDisplay();
    }
    
    levelUp() {
        this.level++;
        this.target += 500;
        this.time += 30;
        this.generateTreasures();
        
        // 添加更多宝石类型在高级关卡
        if (this.level % 3 === 0) {
            this.addBonusTreasures();
        }
    }
    
    addBonusTreasures() {
        for (let i = 0; i < 3; i++) {
            const treasure = this.createTreasure('diamond');
            this.treasures.push(treasure);
            document.getElementById('treasures').appendChild(treasure.element);
        }
    }
    
    generateTreasures() {
        const treasureContainer = document.getElementById('treasures');
        treasureContainer.innerHTML = '';
        this.treasures = [];
        
        const treasureCount = 15 + (this.level * 3);
        const types = Object.keys(this.treasureTypes);
        
        for (let i = 0; i < treasureCount; i++) {
            const randomType = types[Math.floor(Math.random() * types.length)];
            const treasure = this.createTreasure(randomType);
            this.treasures.push(treasure);
            treasureContainer.appendChild(treasure.element);
        }
    }
    
    createTreasure(type) {
        const treasureData = this.treasureTypes[type];
        const element = document.createElement('div');
        element.className = `treasure ${type}`;
        
        const containerWidth = document.querySelector('.underground').offsetWidth;
        const containerHeight = document.querySelector('.underground').offsetHeight;
        
        const x = Math.random() * (containerWidth - treasureData.size);
        const y = Math.random() * (containerHeight - treasureData.size);
        
        element.style.left = x + 'px';
        element.style.top = y + 'px';
        element.style.width = treasureData.size + 'px';
        element.style.height = treasureData.size + 'px';
        
        // 添加价值显示
        const valueLabel = document.createElement('span');
        valueLabel.textContent = treasureData.value;
        valueLabel.style.cssText = `
            position: absolute;
            top: -20px;
            left: 50%;
            transform: translateX(-50%);
            font-size: 10px;
            color: white;
            background: rgba(0,0,0,0.7);
            padding: 2px 6px;
            border-radius: 3px;
            white-space: nowrap;
        `;
        element.appendChild(valueLabel);
        
        return {
            type: type,
            element: element,
            x: x,
            y: y,
            value: treasureData.value,
            weight: treasureData.weight
        };
    }
    
    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('target').textContent = this.target;
        document.getElementById('time').textContent = this.time;
        document.getElementById('level').textContent = this.level;
    }
    
    endGame() {
        this.gameState = 'stopped';
        clearInterval(this.gameTimer);
        
        const isWin = this.score >= this.target;
        const resultText = isWin ? '恭喜通关！' : '时间到了！';
        
        document.getElementById('gameResult').textContent = resultText;
        document.getElementById('finalScore').textContent = this.score;
        this.showGameOverModal();
    }
    
    showGameOverModal() {
        document.getElementById('gameOverModal').style.display = 'flex';
    }
    
    hideGameOverModal() {
        document.getElementById('gameOverModal').style.display = 'none';
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    window.game = new GoldMinerGame();
});