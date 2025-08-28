class MemoryGame {
    constructor() {
        this.gameGrid = document.getElementById('game-grid');
        this.scoreElement = document.getElementById('score');
        this.movesElement = document.getElementById('moves');
        this.timerElement = document.getElementById('timer');
        this.winModal = document.getElementById('win-modal');
        this.finalMovesElement = document.getElementById('final-moves');
        this.finalTimeElement = document.getElementById('final-time');
        this.starsElement = document.getElementById('stars');
        
        this.restartBtn = document.getElementById('restart-btn');
        this.playAgainBtn = document.getElementById('play-again-btn');
        this.difficultyBtns = document.querySelectorAll('.difficulty-btn');
        
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.score = 0;
        this.timer = 0;
        this.timerInterval = null;
        this.gameStarted = false;
        this.difficulty = 'easy';
        
        // Fun emojis for the cards
        this.emojis = [
            '🐶', '🐱', '🐭', '🐹', '🐰', '🦊',
            '🐻', '🐼', '🐨', '🐯', '🦁', '🐸',
            '🐵', '🐔', '🐧', '🦆', '🦋', '🐝',
            '🐠', '🐙', '🦀', '🐳', '🦄', '🐷'
        ];
        
        this.difficulties = {
            easy: { rows: 3, cols: 4, pairs: 6 },
            medium: { rows: 4, cols: 4, pairs: 8 },
            hard: { rows: 4, cols: 6, pairs: 12 }
        };
        
        this.initializeGame();
        this.bindEvents();
    }
    
    initializeGame() {
        this.resetGame();
        this.createCards();
        this.updateDisplay();
    }
    
    resetGame() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.score = 0;
        this.timer = 0;
        this.gameStarted = false;
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        this.winModal.classList.add('hidden');
        this.gameGrid.innerHTML = '';
    }
    
    createCards() {
        const { pairs } = this.difficulties[this.difficulty];
        const selectedEmojis = this.shuffleArray(this.emojis).slice(0, pairs);
        const cardPairs = [...selectedEmojis, ...selectedEmojis];
        const shuffledCards = this.shuffleArray(cardPairs);
        
        this.gameGrid.className = `grid ${this.difficulty}`;
        
        shuffledCards.forEach((emoji, index) => {
            const card = this.createCard(emoji, index);
            this.cards.push(card);
            this.gameGrid.appendChild(card.element);
        });
    }
    
    createCard(emoji, index) {
        const cardElement = document.createElement('div');
        cardElement.className = 'card';
        cardElement.dataset.index = index;
        
        cardElement.innerHTML = `
            <div class="card-face card-front">${emoji}</div>
            <div class="card-face card-back"></div>
        `;
        
        const card = {
            element: cardElement,
            emoji: emoji,
            index: index,
            isFlipped: false,
            isMatched: false
        };
        
        cardElement.addEventListener('click', () => this.flipCard(card));
        
        return card;
    }
    
    flipCard(card) {
        if (!this.gameStarted) {
            this.startTimer();
            this.gameStarted = true;
        }
        
        if (card.isFlipped || card.isMatched || this.flippedCards.length >= 2) {
            return;
        }
        
        card.isFlipped = true;
        card.element.classList.add('flipped');
        this.flippedCards.push(card);
        
        this.playFlipSound();
        
        if (this.flippedCards.length === 2) {
            this.moves++;
            this.updateDisplay();
            setTimeout(() => this.checkMatch(), 800);
        }
    }
    
    checkMatch() {
        const [card1, card2] = this.flippedCards;
        
        if (card1.emoji === card2.emoji) {
            // Match found!
            card1.isMatched = true;
            card2.isMatched = true;
            card1.element.classList.add('matched');
            card2.element.classList.add('matched');
            
            this.matchedPairs++;
            this.score += 100;
            this.playMatchSound();
            
            // Add bonus points for fewer moves
            if (this.moves <= this.matchedPairs * 1.5) {
                this.score += 50;
            }
            
            if (this.matchedPairs === this.difficulties[this.difficulty].pairs) {
                setTimeout(() => this.gameWon(), 500);
            }
        } else {
            // No match
            setTimeout(() => {
                card1.isFlipped = false;
                card2.isFlipped = false;
                card1.element.classList.remove('flipped');
                card2.element.classList.remove('flipped');
            }, 500);
        }
        
        this.flippedCards = [];
        this.updateDisplay();
    }
    
    gameWon() {
        clearInterval(this.timerInterval);
        this.playWinSound();
        
        // Calculate star rating
        const totalPairs = this.difficulties[this.difficulty].pairs;
        const perfectMoves = totalPairs;
        const goodMoves = totalPairs * 1.5;
        
        let stars = 1;
        if (this.moves <= perfectMoves) {
            stars = 3;
        } else if (this.moves <= goodMoves) {
            stars = 2;
        }
        
        // Update final stats
        this.finalMovesElement.textContent = this.moves;
        this.finalTimeElement.textContent = this.formatTime(this.timer);
        this.starsElement.textContent = '⭐'.repeat(stars);
        
        // Show win modal
        this.winModal.classList.remove('hidden');
    }
    
    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateDisplay();
        }, 1000);
    }
    
    updateDisplay() {
        this.scoreElement.textContent = this.score;
        this.movesElement.textContent = this.moves;
        this.timerElement.textContent = this.formatTime(this.timer);
    }
    
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
    
    setDifficulty(newDifficulty) {
        this.difficulty = newDifficulty;
        
        // Update active difficulty button
        this.difficultyBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.level === newDifficulty) {
                btn.classList.add('active');
            }
        });
        
        this.initializeGame();
    }
    
    bindEvents() {
        this.restartBtn.addEventListener('click', () => {
            this.initializeGame();
        });
        
        this.playAgainBtn.addEventListener('click', () => {
            this.initializeGame();
        });
        
        this.difficultyBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.setDifficulty(btn.dataset.level);
            });
        });
        
        // Close modal when clicking outside
        this.winModal.addEventListener('click', (e) => {
            if (e.target === this.winModal) {
                this.winModal.classList.add('hidden');
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.winModal.classList.add('hidden');
            } else if (e.key === 'r' || e.key === 'R') {
                this.initializeGame();
            }
        });
    }
    
    // Sound effects (using Web Audio API for fun sounds)
    playFlipSound() {
        this.playTone(800, 100, 'sine');
    }
    
    playMatchSound() {
        // Play a happy chord
        this.playTone(523.25, 200, 'sine'); // C
        setTimeout(() => this.playTone(659.25, 200, 'sine'), 100); // E
        setTimeout(() => this.playTone(783.99, 200, 'sine'), 200); // G
    }
    
    playWinSound() {
        // Play victory fanfare
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C, E, G, C
        notes.forEach((note, index) => {
            setTimeout(() => this.playTone(note, 300, 'sine'), index * 150);
        });
    }
    
    playTone(frequency, duration, type = 'sine') {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = type;
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + duration / 1000);
        } catch (error) {
            // Audio context not supported, fail silently
            console.log('Audio not supported');
        }
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});

// Add some fun console messages for curious kids!
console.log('🎮 Welcome to Memory Match Game!');
console.log('🔍 Can you find all the matching pairs?');
console.log('💡 Tip: Try to remember where you saw each emoji!');
console.log('⌨️  Keyboard shortcuts: R = Restart, ESC = Close modal');
