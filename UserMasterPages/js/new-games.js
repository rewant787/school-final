// New Games - Added separately without modifying existing code

// Checkers Game
const checkers = {
    board: [],
    currentPlayer: 'red',
    selectedPiece: null,

    init: function() {
        const board = document.getElementById('checkers-board');
        if (!board) return;
        
        this.board = [];
        this.currentPlayer = 'red';
        this.selectedPiece = null;
        board.innerHTML = '';
        
        // Create board
        for (let row = 0; row < 8; row++) {
            this.board[row] = [];
            for (let col = 0; col < 8; col++) {
                const cell = document.createElement('div');
                cell.className = `checkers-cell ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                
                if ((row + col) % 2 === 1) {
                    if (row < 3) {
                        cell.innerHTML = '<div class="checker black"></div>';
                        this.board[row][col] = 'black';
                    } else if (row > 4) {
                        cell.innerHTML = '<div class="checker red"></div>';
                        this.board[row][col] = 'red';
                    } else {
                        this.board[row][col] = null;
                    }
                }
                
                cell.dataset.row = row;
                cell.dataset.col = col;
                cell.onclick = () => this.handleClick(cell);
                board.appendChild(cell);
            }
        }
        
        document.getElementById('checkersPlayer').textContent = this.currentPlayer.toUpperCase();
    },

    handleClick: function(cell) {
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        
        if (this.selectedPiece) {
            if (this.isValidMove(this.selectedPiece, cell)) {
                this.movePiece(this.selectedPiece, cell);
                this.selectedPiece.classList.remove('selected');
                this.selectedPiece = null;
                this.currentPlayer = this.currentPlayer === 'red' ? 'black' : 'red';
                document.getElementById('checkersPlayer').textContent = this.currentPlayer.toUpperCase();
                if (this.checkWin()) {
                    setTimeout(() => {
                        alert(`Player ${this.currentPlayer.toUpperCase()} wins!`);
                    }, 100);
                }
            } else {
                this.selectedPiece.classList.remove('selected');
                this.selectedPiece = null;
            }
        } else {
            const piece = cell.querySelector('.checker');
            if (piece && piece.classList.contains(this.currentPlayer)) {
                this.selectedPiece = cell;
                cell.classList.add('selected');
            }
        }
    },

    isValidMove: function(from, to) {
        const fromRow = parseInt(from.dataset.row);
        const fromCol = parseInt(from.dataset.col);
        const toRow = parseInt(to.dataset.row);
        const toCol = parseInt(to.dataset.col);
        
        if (this.board[toRow][toCol]) return false;
        
        const rowDiff = toRow - fromRow;
        const colDiff = Math.abs(toCol - fromCol);
        
        if (this.currentPlayer === 'red' && rowDiff > 0) return false;
        if (this.currentPlayer === 'black' && rowDiff < 0) return false;
        
        if (Math.abs(rowDiff) === 1 && colDiff === 1) return true;
        
        if (Math.abs(rowDiff) === 2 && colDiff === 2) {
            const jumpedRow = (fromRow + toRow) / 2;
            const jumpedCol = (fromCol + toCol) / 2;
            return this.board[jumpedRow][jumpedCol] && 
                   this.board[jumpedRow][jumpedCol] !== this.currentPlayer;
        }
        
        return false;
    },

    movePiece: function(from, to) {
        const fromRow = parseInt(from.dataset.row);
        const fromCol = parseInt(from.dataset.col);
        const toRow = parseInt(to.dataset.row);
        const toCol = parseInt(to.dataset.col);
        
        to.innerHTML = from.innerHTML;
        from.innerHTML = '';
        this.board[toRow][toCol] = this.board[fromRow][fromCol];
        this.board[fromRow][fromCol] = null;
        
        if (Math.abs(toRow - fromRow) === 2) {
            const jumpedRow = (fromRow + toRow) / 2;
            const jumpedCol = (fromCol + toCol) / 2;
            const jumpedCell = document.querySelector(`[data-row="${jumpedRow}"][data-col="${jumpedCol}"]`);
            jumpedCell.innerHTML = '';
            this.board[jumpedRow][jumpedCol] = null;
        }
        
        const piece = to.querySelector('.checker');
        if ((this.currentPlayer === 'red' && toRow === 0) || 
            (this.currentPlayer === 'black' && toRow === 7)) {
            piece.classList.add('king');
        }
    },

    checkWin: function() {
        let redPieces = 0;
        let blackPieces = 0;
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (this.board[row][col] === 'red') {
                    redPieces++;
                } else if (this.board[row][col] === 'black') {
                    blackPieces++;
                }
            }
        }
        return redPieces === 0 || blackPieces === 0;
    }
};

// 15 Puzzle Game
const puzzle = {
    board: [],
    moves: 0,

    init: function() {
        const board = document.getElementById('puzzle-board');
        if (!board) return;
        
        this.board = [];
        this.moves = 0;
        board.innerHTML = '';
        document.getElementById('puzzleMoves').textContent = this.moves;
        
        // Create shuffled numbers
        const numbers = Array.from({length: 15}, (_, i) => i + 1);
        numbers.push(null);
        this.shuffleArray(numbers);
        
        // Create board
        numbers.forEach((num, i) => {
            const tile = document.createElement('div');
            tile.className = `puzzle-tile ${!num ? 'empty' : ''}`;
            tile.textContent = num || '';
            tile.onclick = () => this.handleClick(i);
            board.appendChild(tile);
            this.board[i] = num;
        });
    },

    handleClick: function(index) {
        const emptyIndex = this.board.indexOf(null);
        if (!this.isAdjacent(index, emptyIndex)) return;
        
        // Swap tiles
        const tiles = document.querySelectorAll('.puzzle-tile');
        tiles[emptyIndex].textContent = tiles[index].textContent;
        tiles[emptyIndex].classList.remove('empty');
        tiles[index].textContent = '';
        tiles[index].classList.add('empty');
        
        // Update board state
        this.board[emptyIndex] = this.board[index];
        this.board[index] = null;
        
        // Update moves
        this.moves++;
        document.getElementById('puzzleMoves').textContent = this.moves;
        
        // Check win
        if (this.checkWin()) {
            setTimeout(() => {
                alert(`Congratulations! You solved the puzzle in ${this.moves} moves!`);
            }, 300);
        }
    },

    isAdjacent: function(index1, index2) {
        const row1 = Math.floor(index1 / 4);
        const col1 = index1 % 4;
        const row2 = Math.floor(index2 / 4);
        const col2 = index2 % 4;
        
        return Math.abs(row1 - row2) + Math.abs(col1 - col2) === 1;
    },

    checkWin: function() {
        return this.board.every((num, index) => 
            index === 15 ? num === null : num === index + 1
        );
    },

    shuffleArray: function(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
};

// Hangman Game
const hangman = {
    words: ['javascript', 'programming', 'hangman', 'challenge', 'developer', 'mathematics', 'python', 'learning', 'computer'],
    currentWord: '',
    remainingGuesses: 6,
    guessedLetters: new Set(),
    isActive: false,

    start: function() {
        if (this.isActive) return;
        
        this.isActive = true;
        this.currentWord = this.words[Math.floor(Math.random() * this.words.length)];
        this.remainingGuesses = 6;
        this.guessedLetters.clear();
        
        document.getElementById('guessesLeft').textContent = this.remainingGuesses;
        this.updateWordDisplay();
        this.drawHangman();
        this.setupLetterButtons();
    },

    updateWordDisplay: function() {
        const display = this.currentWord
            .split('')
            .map(letter => this.guessedLetters.has(letter) ? letter : '_')
            .join(' ');
        document.getElementById('word-display').textContent = display;
    },

    setupLetterButtons: function() {
        const letterButtons = document.getElementById('letter-buttons');
        letterButtons.innerHTML = '';
        
        'abcdefghijklmnopqrstuvwxyz'.split('').forEach(letter => {
            const button = document.createElement('button');
            button.textContent = letter;
            button.className = 'letter-btn';
            button.onclick = () => this.guessLetter(letter, button);
            letterButtons.appendChild(button);
        });
    },

    guessLetter: function(letter, button) {
        if (!this.isActive || this.guessedLetters.has(letter)) return;
        
        this.guessedLetters.add(letter);
        button.classList.add('used');
        button.disabled = true;
        
        if (!this.currentWord.includes(letter)) {
            this.remainingGuesses--;
            document.getElementById('guessesLeft').textContent = this.remainingGuesses;
            this.drawHangman();
            
            if (this.remainingGuesses <= 0) {
                this.isActive = false;
                setTimeout(() => {
                    alert(`Game Over! The word was: ${this.currentWord}`);
                    this.isActive = false;
                }, 500);
                return;
            }
        }
        
        this.updateWordDisplay();
        
        // Check for win
        if (!this.currentWord.split('').some(l => !this.guessedLetters.has(l))) {
            this.isActive = false;
            setTimeout(() => {
                alert('Congratulations! You won!');
                this.isActive = false;
            }, 500);
        }
    },

    drawHangman: function() {
        const canvas = document.getElementById('hangmanCanvas');
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        
        // Draw gallows
        ctx.beginPath();
        ctx.moveTo(20, 180);
        ctx.lineTo(180, 180);
        ctx.moveTo(60, 180);
        ctx.lineTo(60, 20);
        ctx.lineTo(140, 20);
        ctx.lineTo(140, 40);
        ctx.stroke();
        
        const parts = [
            // Head
            () => {
                ctx.beginPath();
                ctx.arc(140, 55, 15, 0, Math.PI * 2);
                ctx.stroke();
            },
            // Body
            () => {
                ctx.beginPath();
                ctx.moveTo(140, 70);
                ctx.lineTo(140, 120);
                ctx.stroke();
            },
            // Left arm
            () => {
                ctx.beginPath();
                ctx.moveTo(140, 85);
                ctx.lineTo(110, 100);
                ctx.stroke();
            },
            // Right arm
            () => {
                ctx.beginPath();
                ctx.moveTo(140, 85);
                ctx.lineTo(170, 100);
                ctx.stroke();
            },
            // Left leg
            () => {
                ctx.beginPath();
                ctx.moveTo(140, 120);
                ctx.lineTo(110, 150);
                ctx.stroke();
            },
            // Right leg
            () => {
                ctx.beginPath();
                ctx.moveTo(140, 120);
                ctx.lineTo(170, 150);
                ctx.stroke();
            }
        ];
        
        // Draw parts based on remaining guesses
        for (let i = 0; i < 6 - this.remainingGuesses; i++) {
            parts[i]();
        }
    }
};

// Bubble Pop Game
const bubblePop = {
    bubbles: [],
    score: 0,
    level: 1,
    gameStarted: false,
    animationId: null,
    timer: 15, // Timer starts at 15 seconds

    init: function() {
        const canvas = document.getElementById('bubbleCanvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        canvas.width = 320;
        canvas.height = 480;
        
        this.bubbles = [];
        this.score = 0;
        this.level = 1; // Initialize level
        this.gameStarted = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }

        const scoreDisplay = document.getElementById('bubbleScore');
        const levelDisplay = document.getElementById('bubbleLevel'); // Get level display
        if (scoreDisplay) {
            scoreDisplay.textContent = this.score;
        }
        if (levelDisplay) {
            levelDisplay.textContent = this.level; // Initialize level display
        }

        // Draw initial "Click Start to Play" message
        this.drawMessage(ctx, 'Click Start to Play!');
    },

    start: function() {
        this.gameStarted = true;
        this.score = 0;
        this.level = 1; // Reset level
        this.bubbles = [];
        this.timer = 15; // Reset timer
        const scoreDisplay = document.getElementById('bubbleScore');
        const levelDisplay = document.getElementById('bubbleLevel'); // Get level display
        if (scoreDisplay) {
            scoreDisplay.textContent = this.score;
        }
        if (levelDisplay) {
            levelDisplay.textContent = this.level; // Initialize level display
        }
        this.update();
        this.startTimer(); // Start the timer
    },

    startTimer: function() {
        const timerDisplay = document.getElementById('bubbleTimer'); // Get timer display
        const timerInterval = setInterval(() => {
            if (this.timer > 0) {
                this.timer--;
                if (timerDisplay) {
                    timerDisplay.textContent = `Time: ${this.timer}s`; // Update timer display
                }
            } else {
                clearInterval(timerInterval); // Stop the timer
                alert(`Time's up! Final Score: ${this.score}, Level: ${this.level}`);
                this.gameStarted = false; // Stop the game
                this.bubbles = []; // Clear bubbles
                this.init(); // Reset the game
            }
        }, 1000);
    },

    drawMessage: function(ctx, message) {
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.fillStyle = 'white';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(message, ctx.canvas.width / 2, ctx.canvas.height / 2);
    },

    update: function() {
        const canvas = document.getElementById('bubbleCanvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Add new bubbles based on level
        if (Math.random() < (0.03 + (this.level - 1) * 0.01)) { // Increase frequency with level
            this.bubbles.push(this.createBubble());
        }

        // Update and draw bubbles
        this.bubbles = this.bubbles.filter(bubble => {
            bubble.y -= bubble.speed;
            
            // Draw bubble with glow effect
            ctx.shadowColor = bubble.glowColor;
            ctx.shadowBlur = 15;
            ctx.beginPath();
            ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
            ctx.fillStyle = bubble.color;
            ctx.fill();
            ctx.strokeStyle = 'white'; // Add a white outline
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // Reset shadow
            ctx.shadowBlur = 0;

            return bubble.y + bubble.radius > 0; // Remove if off-screen
        });

        // Draw score and level
        ctx.fillStyle = 'white';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`Score: ${this.score}`, 10, 30);
        ctx.fillText(`Level: ${this.level}`, 10, 60); // Display level

        // Level up logic
        if (this.score >= this.level * 10) { // Increase level every 10 points
            this.level++;
            const levelDisplay = document.getElementById('bubbleLevel'); // Get level display
            if (levelDisplay) {
                levelDisplay.textContent = this.level; // Update level display
            }

            // Adjust bubble speed based on level
            this.bubbles.forEach(bubble => {
                bubble.speed += 2; // Increase bubble speed by 2 for each level
            });
        }

        // End game logic
        if (this.score >= 100) { // End game at score 100
            alert('Game Over! You reached level ' + this.level);
            this.gameStarted = false; // Stop the game
            this.bubbles = []; // Clear bubbles
            this.init(); // Reset the game
            return;
        }

        this.animationId = requestAnimationFrame(this.update.bind(this)); // Request next frame
    },

    createBubble: function() {
        return {
            x: Math.random() * 320,
            y: 480, // Start from the bottom
            radius: 20 + Math.random() * 20, // Random radius
            speed: 4,   // Start speed at 4
            color: `hsl(${Math.random() * 360}, 70%, 50%)`, // Random color
            glowColor: `hsl(${Math.random() * 360}, 80%, 60%)` // Random glow color
        };
    }
};

// Add this function to handle bubble clicks
function handleBubbleClick(e) {
    const canvas = document.getElementById('bubbleCanvas');
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    this.bubbles = this.bubbles.filter(bubble => {
        const distance = Math.hypot(bubble.x - x, bubble.y - y);
            if (distance <= bubble.radius) {
            // Random score between 1 and 5 for each pop
            const popScore = Math.floor(Math.random() * 5) + 1;
            this.score += popScore;
            const scoreDisplay = document.getElementById('bubbleScore');
            if (scoreDisplay) {
                scoreDisplay.textContent = this.score;
            }
            return false; // Remove bubble
        }
        return true; // Keep bubble
    });
}

// Simon Says Game
const simonSays = {
    sequence: [],
    playerSequence: [],
    score: 0,
    gameStarted: false,
    colors: ['red', 'blue', 'green', 'yellow'],

    start: function() {
        this.score = 0;
        this.sequence = [];
        this.playerSequence = [];
        this.gameStarted = true;
        this.addToSequence();
    },

    addToSequence: function() {
        this.sequence.push(this.colors[Math.floor(Math.random() * this.colors.length)]);
        this.showSequence();
    },

    showSequence: function() {
        const simonDisplay = document.getElementById('simon-display');
        simonDisplay.innerHTML = ''; // Clear previous display
        let i = 0;

        const interval = setInterval(() => {
            if (i >= this.sequence.length) {
                clearInterval(interval);
                this.enableButtons(); // Enable buttons after showing the sequence
                return;
            }

            const color = this.sequence[i];
            const button = document.querySelector(`[data-color="${color}"]`);
            button.style.opacity = '0.5'; // Dim the button
            setTimeout(() => {
                button.style.opacity = '1'; // Restore opacity
            }, 500);
            simonDisplay.innerHTML += `<div class="color-square" style="background-color: ${color};"></div>`; // Show color square
            i++;
        }, 1000);
    },

    checkColor: function(color) {
        if (!this.gameStarted) return; // Prevent clicks if game is not active

        this.playerSequence.push(color);
        const index = this.playerSequence.length - 1;

        if (this.playerSequence[index] !== this.sequence[index]) {
            alert(`Game Over! Final Score: ${this.score}`);
            this.gameStarted = false; // Stop the game
            return;
        }

        if (this.playerSequence.length === this.sequence.length) {
            this.score++;
            document.getElementById('simonScore').textContent = this.score; // Update score
            this.playerSequence = []; // Reset player sequence
            this.addToSequence(); // Add to sequence
        }
    },

    enableButtons: function() {
        const buttons = document.querySelectorAll('.color-btn');
        buttons.forEach(button => {
            button.style.pointerEvents = 'auto'; // Enable clicks
            button.onclick = () => {
                button.style.opacity = '0.5'; // Dim on click
                setTimeout(() => button.style.opacity = '1', 200); // Restore opacity
                this.checkColor(button.dataset.color);
            };
        });
    }
};

// Export functions for use in HTML
window.startCheckers = () => checkers.init();
window.startPuzzle = () => puzzle.init();
window.startHangman = () => hangman.start();
window.startBubblePop = function() {
    if (!bubblePop.gameStarted) {
        bubblePop.start();
    } else {
        bubblePop.init(); // Reset the game
    }
};

// Initialize bubble pop when the page loads
document.addEventListener('DOMContentLoaded', function() {
    bubblePop.init();
});

// Add the click event listener to the canvas
document.getElementById('bubbleCanvas').addEventListener('click', handleBubbleClick.bind(bubblePop));

// Export function for use in HTML
window.startSimonSays = function() {
    simonSays.start();
};

// Rock, Paper, Scissors Game
function playRPS(playerSelection) {
    const choices = ['rock', 'paper', 'scissors'];
    const computerSelection = choices[Math.floor(Math.random() * choices.length)];
    
    document.getElementById('playerChoice').textContent = playerSelection;
    document.getElementById('computerChoice').textContent = computerSelection;

    let result;
    if (playerSelection === computerSelection) {
        result = "It's a tie!";
    } else if (
        (playerSelection === 'rock' && computerSelection === 'scissors') ||
        (playerSelection === 'paper' && computerSelection === 'rock') ||
        (playerSelection === 'scissors' && computerSelection === 'paper')
    ) {
        result = "You win!";
    } else {
        result = "You lose!";
    }

    document.getElementById('rpsResult').textContent = result;
}

// 2048 Game
let game2048 = {
    grid: [],
    score: 0,
    gameStarted: false,

    start: function() {
        this.gameStarted = true;
        this.grid = this.createEmptyGrid();
        this.addRandomTile();
        this.addRandomTile();
        this.updateGrid();
        this.addKeyboardControls();
    },

    createEmptyGrid: function() {
        return Array.from({ length: 4 }, () => Array(4).fill(0));
    },

    addRandomTile: function() {
        const emptyTiles = [];
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                if (this.grid[r][c] === 0) {
                    emptyTiles.push({ r, c });
                }
            }
        }
        if (emptyTiles.length > 0) {
            const { r, c } = emptyTiles[Math.floor(Math.random() * emptyTiles.length)];
            this.grid[r][c] = Math.random() < 0.9 ? 2 : 4; // 90% chance for 2, 10% for 4
        }
    },

    updateGrid: function() {
        const gridElement = document.getElementById('game2048-grid');
        gridElement.innerHTML = ''; // Clear previous grid
        this.grid.forEach(row => {
            row.forEach(value => {
                const cell = document.createElement('div');
                cell.className = 'game2048-cell';
                cell.textContent = value !== 0 ? value : '';
                gridElement.appendChild(cell);
            });
        });
        document.getElementById('game2048-score').textContent = this.score;
    },

    addKeyboardControls: function() {
        document.addEventListener('keydown', (event) => {
            if (this.gameStarted) {
                switch (event.key) {
                    case 'ArrowUp':
                        this.moveUp();
                        break;
                    case 'ArrowDown':
                        this.moveDown();
                        break;
                    case 'ArrowLeft':
                        this.moveLeft();
                        break;
                    case 'ArrowRight':
                        this.moveRight();
                        break;
                }
            }
        });
    },

    moveUp: function() {
        let moved = false;
        for (let c = 0; c < 4; c++) {
            for (let r = 1; r < 4; r++) {
                if (this.grid[r][c] !== 0) {
                    let row = r;
                    while (row > 0 && (this.grid[row - 1][c] === 0 || this.grid[row - 1][c] === this.grid[row][c])) {
                        if (this.grid[row - 1][c] === this.grid[row][c]) {
                            this.grid[row - 1][c] *= 2;
                            this.score += this.grid[row - 1][c];
                            this.grid[row][c] = 0;
                            moved = true;
                            break;
                        } else if (this.grid[row - 1][c] === 0) {
                            this.grid[row - 1][c] = this.grid[row][c];
                            this.grid[row][c] = 0;
                            moved = true;
                            row--;
                        }
                    }
                }
            }
        }
        if (moved) {
            this.addRandomTile();
            this.updateGrid();
            this.checkGameOver();
        }
    },

    moveDown: function() {
        let moved = false;
        for (let c = 0; c < 4; c++) {
            for (let r = 2; r >= 0; r--) {
                if (this.grid[r][c] !== 0) {
                    let row = r;
                    while (row < 3 && (this.grid[row + 1][c] === 0 || this.grid[row + 1][c] === this.grid[row][c])) {
                        if (this.grid[row + 1][c] === this.grid[row][c]) {
                            this.grid[row + 1][c] *= 2;
                            this.score += this.grid[row + 1][c];
                            this.grid[row][c] = 0;
                            moved = true;
                            break;
                        } else if (this.grid[row + 1][c] === 0) {
                            this.grid[row + 1][c] = this.grid[row][c];
                            this.grid[row][c] = 0;
                            moved = true;
                            row++;
                        }
                    }
                }
            }
        }
        if (moved) {
            this.addRandomTile();
            this.updateGrid();
            this.checkGameOver();
        }
    },

    moveLeft: function() {
        let moved = false;
        for (let r = 0; r < 4; r++) {
            for (let c = 1; c < 4; c++) {
                if (this.grid[r][c] !== 0) {
                    let col = c;
                    while (col > 0 && (this.grid[r][col - 1] === 0 || this.grid[r][col - 1] === this.grid[r][col])) {
                        if (this.grid[r][col - 1] === this.grid[r][col]) {
                            this.grid[r][col - 1] *= 2;
                            this.score += this.grid[r][col - 1];
                            this.grid[r][col] = 0;
                            moved = true;
                            break;
                        } else if (this.grid[r][col - 1] === 0) {
                            this.grid[r][col - 1] = this.grid[r][col];
                            this.grid[r][col] = 0;
                            moved = true;
                            col--;
                        }
                    }
                }
            }
        }
        if (moved) {
            this.addRandomTile();
            this.updateGrid();
            this.checkGameOver();
        }
    },

    moveRight: function() {
        let moved = false;
        for (let r = 0; r < 4; r++) {
            for (let c = 2; c >= 0; c--) {
                if (this.grid[r][c] !== 0) {
                    let col = c;
                    while (col < 3 && (this.grid[r][col + 1] === 0 || this.grid[r][col + 1] === this.grid[r][col])) {
                        if (this.grid[r][col + 1] === this.grid[r][col]) {
                            this.grid[r][col + 1] *= 2;
                            this.score += this.grid[r][col + 1];
                            this.grid[r][col] = 0;
                            moved = true;
                            break;
                        } else if (this.grid[r][col + 1] === 0) {
                            this.grid[r][col + 1] = this.grid[r][col];
                            this.grid[r][col] = 0;
                            moved = true;
                            col++;
                        }
                    }
                }
            }
        }
        if (moved) {
            this.addRandomTile();
            this.updateGrid();
            this.checkGameOver();
        }
    },

    checkGameOver: function() {
        // Check if any moves are possible
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                if (this.grid[r][c] === 0) return false; // Empty cell exists
                if (this.grid[r][c] === 2048) {
                    alert('Congratulations! You reached 2048!');
                    return true;
                }
                // Check adjacent cells
                if (r < 3 && this.grid[r][c] === this.grid[r + 1][c]) return false;
                if (c < 3 && this.grid[r][c] === this.grid[r][c + 1]) return false;
            }
        }
        alert('Game Over! No more moves possible.');
        return true;
    }
};

// Start the game when the button is clicked
function start2048() {
    game2048.start();
}

// Whack-a-Mole Game
const whackAMole = {
    score: 0,
    timer: 30,
    gameStarted: false,
    moleInterval: null,

    start: function() {
        this.score = 0;
        this.timer = 30;
        this.gameStarted = true;
        this.updateScore();
        this.startTimer();
        this.showMole();
    },

    showMole: function() {
        const moleGrid = document.getElementById('whack-a-mole-grid');
        moleGrid.innerHTML = ''; // Clear previous moles
        const moleIndex = Math.floor(Math.random() * 9); // Random index for 3x3 grid
        for (let i = 0; i < 9; i++) {
            const moleHole = document.createElement('div');
            moleHole.className = 'mole-hole';
            if (i === moleIndex) {
                const mole = document.createElement('div');
                mole.className = 'mole';
                mole.onclick = () => this.whackMole();
                moleHole.appendChild(mole);
            }
            moleGrid.appendChild(moleHole);
        }
        
        if (this.gameStarted) {
            this.moleInterval = setTimeout(() => this.showMole(), 1000); // Show new mole every second
        }
    },

    whackMole: function() {
        this.score++;
        this.updateScore();
    },

    updateScore: function() {
        document.getElementById('mole-score').textContent = this.score;
    },

    startTimer: function() {
        const timerDisplay = document.getElementById('mole-timer');
        const timerInterval = setInterval(() => {
            if (this.timer > 0) {
                this.timer--;
                timerDisplay.textContent = this.timer;
            } else {
                clearInterval(timerInterval);
                this.endGame();
            }
        }, 1000);
    },

    endGame: function() {
        this.gameStarted = false;
        clearTimeout(this.moleInterval);
        alert(`Time's up! Your score: ${this.score}`);
        this.resetGame();
    },

    resetGame: function() {
        this.score = 0;
        this.timer = 30;
        this.updateScore();
        const moleGrid = document.getElementById('whack-a-mole-grid');
        moleGrid.innerHTML = ''; // Clear the grid
    }
};

// Start the game when the button is clicked
function startWhackAMole() {
    whackAMole.start();
}

// Sudoku Game
let sudokuStartTime = null;
let sudokuTimer = null;

function startSudoku() {
    const container = document.getElementById('sudoku-container');
    const board = document.getElementById('sudoku-board');
    container.classList.add('active');
    board.innerHTML = '';

    // Reset and start timer
    sudokuStartTime = new Date();
    updateSudokuTimer();

    const initialBoard = generateRandomSudokuBoard();

    initialBoard.forEach((row, rowIndex) => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'sudoku-row';
        row.forEach((cell, colIndex) => {
            const cellInput = document.createElement('input');
            cellInput.type = 'number';
            cellInput.maxLength = 1;
            cellInput.className = 'sudoku-cell';
            cellInput.value = cell !== 0 ? cell : '';
            cellInput.dataset.row = rowIndex;
            cellInput.dataset.col = colIndex;
            cellInput.addEventListener('input', () => checkSudokuCompletion());

            // Make pre-filled cells read-only
            if (cell !== 0) {
                cellInput.readOnly = true;
                cellInput.style.backgroundColor = '#e0e0e0';
            }

            rowDiv.appendChild(cellInput);
        });
        board.appendChild(rowDiv);
    });

    // Add timer display
    const timerDiv = document.createElement('div');
    timerDiv.id = 'sudoku-timer';
    timerDiv.className = 'sudoku-timer';
    container.insertBefore(timerDiv, board);

    // Style the 3x3 grid borders
    const cells = board.getElementsByClassName('sudoku-cell');
    Array.from(cells).forEach((cell, index) => {
        const row = Math.floor(index / 9);
        const col = index % 9;
        if (row % 3 === 2 && row < 8) cell.style.borderBottomWidth = '3px';
        if (col % 3 === 2 && col < 8) cell.style.borderRightWidth = '3px';
    });
}

function updateSudokuTimer() {
    if (!sudokuStartTime) return;
    
    const timerElement = document.getElementById('sudoku-timer');
    if (!timerElement) return;

    const currentTime = new Date();
    const timeDiff = Math.floor((currentTime - sudokuStartTime) / 1000); // in seconds
    const minutes = Math.floor(timeDiff / 60);
    const seconds = timeDiff % 60;

    timerElement.textContent = `Time: ${minutes}:${seconds.toString().padStart(2, '0')}`;
    sudokuTimer = setTimeout(updateSudokuTimer, 1000);
}

function checkSudokuCompletion() {
    const board = document.getElementById('sudoku-board');
    const cells = board.getElementsByClassName('sudoku-cell');
    let isComplete = true;
    let currentBoard = Array(9).fill().map(() => Array(9).fill(0));

    // Fill currentBoard with values
    for (let i = 0; i < cells.length; i++) {
        const row = Math.floor(i / 9);
        const col = i % 9;
        const value = cells[i].value;
        
        // Check if all cells are filled
        if (!value) {
            return; // Exit if any cell is empty
        }
        currentBoard[row][col] = parseInt(value);
    }

    // Check rows
    for (let row = 0; row < 9; row++) {
        const rowNums = new Set();
        for (let col = 0; col < 9; col++) {
            const num = currentBoard[row][col];
            if (rowNums.has(num)) {
                return; // Invalid row
            }
            rowNums.add(num);
        }
    }

    // Check columns
    for (let col = 0; col < 9; col++) {
        const colNums = new Set();
        for (let row = 0; row < 9; row++) {
            const num = currentBoard[row][col];
            if (colNums.has(num)) {
                return; // Invalid column
            }
            colNums.add(num);
        }
    }

    // Check 3x3 boxes
    for (let boxRow = 0; boxRow < 9; boxRow += 3) {
        for (let boxCol = 0; boxCol < 9; boxCol += 3) {
            const boxNums = new Set();
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    const num = currentBoard[boxRow + i][boxCol + j];
                    if (boxNums.has(num)) {
                        return; // Invalid box
                    }
                    boxNums.add(num);
                }
            }
        }
    }

    // If we get here, the solution is valid
    // Stop timer
    clearTimeout(sudokuTimer);
    const endTime = new Date();
    const timeTaken = Math.floor((endTime - sudokuStartTime) / 1000);
    const minutes = Math.floor(timeTaken / 60);
    const seconds = timeTaken % 60;

    // Show completion message
    const completionMessage = document.createElement('div');
    completionMessage.className = 'sudoku-completion';
    completionMessage.innerHTML = `
        <h3>Congratulations! 🎉</h3>
        <p>You solved the Sudoku puzzle correctly in ${minutes}:${seconds.toString().padStart(2, '0')}!</p>
    `;
    
    const container = document.getElementById('sudoku-container');
    container.appendChild(completionMessage);
}

// Function to generate a random Sudoku board
function generateRandomSudokuBoard() {
    // Create an empty 9x9 board
    const board = Array(9).fill().map(() => Array(9).fill(0));
    
    // Fill board with random numbers (about 20-25 numbers)
    const numToFill = 20 + Math.floor(Math.random() * 6);
    
    for (let i = 0; i < numToFill; i++) {
        let row = Math.floor(Math.random() * 9);
        let col = Math.floor(Math.random() * 9);
        let num = Math.floor(Math.random() * 9) + 1;
        
        // If cell is already filled or number violates Sudoku rules, try again
        while (!isValidPlacement(board, row, col, num) || board[row][col] !== 0) {
            row = Math.floor(Math.random() * 9);
            col = Math.floor(Math.random() * 9);
            num = Math.floor(Math.random() * 9) + 1;
        }
        
        board[row][col] = num;
    }
    
    return board;
}

// Helper function to check if a number placement is valid
function isValidPlacement(board, row, col, num) {
    // Check row
    for (let x = 0; x < 9; x++) {
        if (board[row][x] === num) return false;
    }
    
    // Check column
    for (let x = 0; x < 9; x++) {
        if (board[x][col] === num) return false;
    }
    
    // Check 3x3 box
    let startRow = row - row % 3;
    let startCol = col - col % 3;
    
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (board[i + startRow][j + startCol] === num) return false;
        }
    }
    
            return true;
}

// Typing Speed Game
let typingStartTime;
let typingWords = [
    "The quick brown fox jumps over the lazy dog",
    "Pack my box with five dozen liquor jugs",
    "How vexingly quick daft zebras jump",
    "The five boxing wizards jump quickly",
    "Sphinx of black quartz, judge my vow"
];
let typingScore = 0;

function startTypingGame() {
    const input = document.getElementById('typing-input');
    input.disabled = false;
    input.value = '';
    currentWord = typingWords[Math.floor(Math.random() * typingWords.length)];
    document.getElementById('typing-text').textContent = currentWord;
    typingStartTime = new Date();
    input.focus();
}

document.getElementById('typing-input').addEventListener('input', function() {
    if (this.value === currentWord) {
        const timeElapsed = (new Date() - typingStartTime) / 1000; // in seconds
        const wordsPerMinute = Math.round((currentWord.split(' ').length / timeElapsed) * 60);
        typingScore = wordsPerMinute;
        document.getElementById('typing-score').textContent = wordsPerMinute;
        alert(`Well done! Your typing speed: ${wordsPerMinute} WPM`);
        startTypingGame();
    }
});

// Minesweeper Game
const minesweeper = {
    board: [],
    rows: 10,
    cols: 10,
    mines: 10,
    gameStarted: false,

    start: function() {
        this.board = this.createBoard();
        this.placeMines();
        this.calculateAdjacentMines();
        this.updateBoard();
        this.gameStarted = true;
    },

    createBoard: function() {
        // Create new objects for each cell instead of using fill
        return Array.from({ length: this.rows }, () =>
            Array.from({ length: this.cols }, () => ({
                mine: false,
                revealed: false,
                adjacent: 0
            }))
        );
    },

    placeMines: function() {
        let placedMines = 0;
        while (placedMines < this.mines) {
            const row = Math.floor(Math.random() * this.rows);
            const col = Math.floor(Math.random() * this.cols);
            if (!this.board[row][col].mine) {
                this.board[row][col].mine = true;
                placedMines++;
            }
        }
    },

    calculateAdjacentMines: function() {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.board[r][c].mine) {
                    // Increment adjacent mine count for surrounding cells
                    for (let i = -1; i <= 1; i++) {
                        for (let j = -1; j <= 1; j++) {
                            const newRow = r + i;
                            const newCol = c + j;
                            if (newRow >= 0 && newRow < this.rows && 
                                newCol >= 0 && newCol < this.cols && 
                                !this.board[newRow][newCol].mine) {
                                this.board[newRow][newCol].adjacent++;
                            }
                        }
                    }
                }
            }
        }
    },

    updateBoard: function() {
        const boardElement = document.getElementById('minesweeper-board');
        boardElement.innerHTML = '';
        this.board.forEach((row, rowIndex) => {
            row.forEach((cell, colIndex) => {
                const cellDiv = document.createElement('div');
                cellDiv.className = 'minesweeper-cell';
                cellDiv.onclick = () => this.revealCell(rowIndex, colIndex);
                boardElement.appendChild(cellDiv);
            });
        });
    },

    revealCell: function(row, col) {
        if (!this.gameStarted || this.board[row][col].revealed) return;

        this.board[row][col].revealed = true;
        const cellDiv = document.getElementsByClassName('minesweeper-cell')[row * this.cols + col];
        
        if (this.board[row][col].mine) {
            cellDiv.textContent = '💣';
            cellDiv.classList.add('mine');
            alert('Game Over! You hit a mine!');
            this.revealAllMines();
            this.gameStarted = false;
        } else {
            if (this.board[row][col].adjacent > 0) {
                cellDiv.textContent = this.board[row][col].adjacent;
                cellDiv.classList.add(`adjacent-${this.board[row][col].adjacent}`);
            } else {
                // If no adjacent mines, reveal surrounding cells
                this.revealSurroundingCells(row, col);
            }
            cellDiv.classList.add('revealed');
        }
    },

    revealSurroundingCells: function(row, col) {
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const newRow = row + i;
                const newCol = col + j;
                if (newRow >= 0 && newRow < this.rows && 
                    newCol >= 0 && newCol < this.cols && 
                    !this.board[newRow][newCol].revealed) {
                    this.revealCell(newRow, newCol);
                }
            }
        }
    },

    revealAllMines: function() {
        this.board.forEach((row, rowIndex) => {
            row.forEach((cell, colIndex) => {
                if (cell.mine) {
                    const cellDiv = document.getElementsByClassName('minesweeper-cell')[rowIndex * this.cols + colIndex];
                    cellDiv.textContent = '💣';
                    cellDiv.classList.add('mine');
                }
            });
        });
    }
};

// Start the game when the button is clicked
function startMinesweeper() {
    minesweeper.start();
} 