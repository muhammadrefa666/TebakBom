const game = {
    level: 1,
    score: 0,
    lives: 3,
    combo: 0,
    isHardcore: false,
    bombIndex: null,
    isPlaying: false,
    timer: 10,
    timerId: null,

    init() {
        this.board = document.getElementById('board');
        this.timerFill = document.getElementById('timer-fill');
        this.canvas = document.getElementById('particle-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    },

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    },

    toggleHardcore() {
        this.isHardcore = !this.isHardcore;
        document.getElementById('mode-toggle').innerText = `MODE: ${this.isHardcore ? 'HARDCORE' : 'NORMAL'}`;
    },

    start() {
        document.getElementById('overlay').classList.add('hidden');
        this.resetStats();
        this.nextLevel();
    },

    resetStats() {
        this.level = 1;
        this.score = 0;
        this.lives = 3;
        this.combo = 0;
        this.updateHUD();
    },

    nextLevel() {
        this.isPlaying = true;
        this.board.innerHTML = '';
        const count = Math.min(12, 3 + Math.floor(this.level / 2));
        const cols = count <= 4 ? 2 : (count <= 9 ? 3 : 4);
        
        this.board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        this.bombIndex = Math.floor(Math.random() * count);

        for(let i=0; i<count; i++) {
            const btn = document.createElement('div');
            btn.className = 'box';
            btn.onclick = () => this.check(i, btn);
            this.board.appendChild(btn);
        }

        this.startTimer();
    },

    startTimer() {
        clearInterval(this.timerId);
        this.timer = Math.max(2, 10 - (this.level * 0.5));
        const max = this.timer;
        
        this.timerId = setInterval(() => {
            this.timer -= 0.1;
            this.timerFill.style.width = `${(this.timer / max) * 100}%`;
            document.getElementById('timer-text').innerText = `${Math.abs(this.timer).toFixed(1)}s`;
            
            if(this.timer <= 0) this.handleExplosion();
        }, 100);
    },

    check(index, el) {
        if(!this.isPlaying) return;
        this.isPlaying = false;
        clearInterval(this.timerId);

        el.classList.add('suspense');
        document.getElementById('sfx-tick').play();

        setTimeout(() => {
            el.classList.remove('suspense');
            if(index === this.bombIndex) {
                this.handleExplosion(el);
            } else {
                this.handleSafe(el);
            }
        }, 1000);
    },

    handleSafe(el) {
        el.classList.add('safe');
        el.innerHTML = '💎';
        this.combo++;
        this.score += 100 * this.combo;
        this.level++;
        this.updateHUD();
        setTimeout(() => this.nextLevel(), 800);
    },

    handleExplosion(el) {
        if(el) el.classList.add('bomb');
        if(el) el.innerHTML = '💥';
        
        document.getElementById('game-container').classList.add('shake');
        document.getElementById('sfx-boom').play();
        
        this.createParticles(window.innerWidth/2, window.innerHeight/2);

        setTimeout(() => {
            document.getElementById('game-container').classList.remove('shake');
            if(this.isHardcore) this.lives = 0;
            else this.lives--;
            
            this.combo = 0;
            this.updateHUD();

            if(this.lives <= 0) this.gameOver();
            else this.nextLevel();
        }, 1000);
    },

    updateHUD() {
        document.getElementById('level').innerText = this.level;
        document.getElementById('score').innerText = this.score;
        document.getElementById('combo').innerText = `x${this.combo || 1}`;
        document.getElementById('lives-container').innerText = '❤️'.repeat(Math.max(0, this.lives));
    },

    gameOver() {
        const hi = localStorage.getItem('bomb_hi') || 0;
        if(this.score > hi) localStorage.setItem('bomb_hi', this.score);
        
        document.getElementById('final-score').innerText = this.score;
        document.getElementById('high-score').innerText = localStorage.getItem('bomb_hi');
        document.getElementById('game-over').classList.remove('hidden');
    },

    restart() {
        document.getElementById('game-over').classList.add('hidden');
        this.start();
    },

    createParticles(x, y) {
        const particles = [];
        for(let i=0; i<30; i++) {
            particles.push({
                x, y,
                vx: (Math.random() - 0.5) * 20,
                vy: (Math.random() - 0.5) * 20,
                life: 1,
                color: Math.random() > 0.5 ? '#ff003c' : '#f39c12'
            });
        }

        const animate = () => {
            this.ctx.clearRect(0,0,this.canvas.width, this.canvas.height);
            particles.forEach((p, i) => {
                p.x += p.vx; p.y += p.vy; p.life -= 0.02;
                this.ctx.fillStyle = p.color;
                this.ctx.globalAlpha = p.life;
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, 5, 0, Math.PI*2);
                this.ctx.fill();
                if(p.life <= 0) particles.splice(i, 1);
            });
            if(particles.length > 0) requestAnimationFrame(animate);
        };
        animate();
    }
};

window.onload = () => game.init();