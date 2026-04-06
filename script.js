const ROWS = 10;
const COLS = 17;
const TIME_LIMIT = 120;

let boardData = [];
let score = 0;
let timeRemaining = TIME_LIMIT;
let timerInterval = null;
let isGameActive = false;

let selectedApples = [];
let isProcessing = false;

const boardElement = document.getElementById('board');
const scoreElement = document.getElementById('score');
const timeElement = document.getElementById('time');
const gameOverScreen = document.getElementById('game-over');
const finalScoreElement = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-btn');

function initGame() {
    boardData = [];
    score = 0;
    timeRemaining = TIME_LIMIT;
    isGameActive = true;
    updateScore(0);
    timeElement.textContent = timeRemaining;
    gameOverScreen.classList.add('hidden');
    
    clearInterval(timerInterval);
    timerInterval = setInterval(updateTime, 1000);
    
    renderBoard();
}

function renderBoard() {
    boardElement.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
        boardData[r] = [];
        for (let c = 0; c < COLS; c++) {
            const num = Math.floor(Math.random() * 9) + 1; // 1~9
            boardData[r][c] = {
                value: num,
                element: null,
                isEmpty: false
            };
            
            const apple = document.createElement('div');
            apple.classList.add('apple');
            apple.textContent = num;
            apple.dataset.row = r;
            apple.dataset.col = c;
            
            apple.addEventListener('click', () => handleAppleClick(boardData[r][c]));
            
            boardData[r][c].element = apple;
            boardElement.appendChild(apple);
        }
    }
}

function updateTime() {
    timeRemaining--;
    timeElement.textContent = timeRemaining;
    if (timeRemaining <= 0) {
        endGame();
    }
}

function updateScore(points) {
    score += points;
    scoreElement.textContent = score;
}

function endGame() {
    isGameActive = false;
    clearInterval(timerInterval);
    finalScoreElement.textContent = score;
    gameOverScreen.classList.remove('hidden');
}

function applyGravity() {
    for (let c = 0; c < COLS; c++) {
        let columnValues = [];
        for (let r = ROWS - 1; r >= 0; r--) {
            if (!boardData[r][c].isEmpty) {
                columnValues.push(boardData[r][c].value);
            }
        }
        
        for (let r = ROWS - 1; r >= 0; r--) {
            let data = boardData[r][c];
            let newValue;
            let animating = false;
            
            if (columnValues.length > 0) {
                newValue = columnValues.shift();
                if (data.value !== newValue || data.isEmpty) {
                    animating = true;
                }
            } else {
                newValue = Math.floor(Math.random() * 9) + 1;
                animating = true;
            }
            
            data.value = newValue;
            data.isEmpty = false;
            data.element.textContent = data.value;
            data.element.className = 'apple';
            
            if (animating) {
                data.element.classList.add('falling');
                setTimeout(() => {
                    if (data.element) data.element.classList.remove('falling');
                }, 300);
            }
        }
    }
}

// Click Selection Logic
function handleAppleClick(data) {
    if (!isGameActive || isProcessing || data.isEmpty) return;

    if (selectedApples.includes(data)) {
        data.element.classList.remove('selected');
        selectedApples = selectedApples.filter(item => item !== data);
        return;
    }

    data.element.classList.add('selected');
    selectedApples.push(data);

    let sum = 0;
    for (let item of selectedApples) {
        sum += item.value;
    }

    if (sum === 10) {
        isProcessing = true;
        updateScore(selectedApples.length);
        selectedApples.forEach(item => {
            item.isEmpty = true;
            item.element.classList.add('popped');
        });
        
        setTimeout(() => {
            applyGravity();
            isProcessing = false;
        }, 300);
        
        selectedApples = [];
    } else if (sum > 10) {
        const tempApples = [...selectedApples];
        setTimeout(() => {
            tempApples.forEach(item => {
                if (!item.isEmpty) item.element.classList.remove('selected');
            });
        }, 250);
        selectedApples = [];
    }
}

restartBtn.addEventListener('click', initGame);

// Prevent default drag behaviors
boardElement.addEventListener('dragstart', e => e.preventDefault());

window.onload = initGame;
