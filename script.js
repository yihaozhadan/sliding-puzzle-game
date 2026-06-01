// Game State
let size = 3;
let board = [];
let emptyPos = { row: 2, col: 2 };
let moves = 0;
let isSolved = false;
let solution = [];
let currentSolutionStep = -1;
let solving = false;
let time = 0;
let timerActive = false;
let isEditing = false;
let availableNumbers = [];
let selectedCell = null;
let timerInterval = null;
let customImage = null;

// DOM Elements
const gameBoard = document.getElementById('game-board');
const movesCount = document.getElementById('moves-count');
const timeDisplay = document.getElementById('time-display');
const solvedMessage = document.getElementById('solved-message');
const boardSizeSelect = document.getElementById('board-size');
const newGameBtn = document.getElementById('new-game-btn');
const editModeBtn = document.getElementById('edit-mode-btn');
const solveBtn = document.getElementById('solve-btn');
const nextMoveBtn = document.getElementById('next-move-btn');
const solveStatus = document.getElementById('solve-status');
const hintDisplay = document.getElementById('hint-display');
const remainingSteps = document.getElementById('remaining-steps');
const numberPicker = document.getElementById('number-picker');
const numberGrid = document.getElementById('number-grid');
const cancelPicker = document.getElementById('cancel-picker');
const alertModal = document.getElementById('alert-modal');
const alertMessage = document.getElementById('alert-message');
const alertOk = document.getElementById('alert-ok');
const imageUpload = document.getElementById('image-upload');
const uploadBtn = document.getElementById('upload-btn');

// Priority Queue for A* algorithm
class PriorityQueue {
    constructor() {
        this.values = [];
    }

    enqueue(element, priority) {
        this.values.push({ element, priority });
        this.bubbleUp(this.values.length - 1);
    }

    dequeue() {
        if (this.values.length === 0) return null;
        const min = this.values[0];
        const end = this.values.pop();
        if (this.values.length > 0) {
            this.values[0] = end;
            this.sinkDown(0);
        }
        return min;
    }

    bubbleUp(index) {
        const element = this.values[index];
        while (index > 0) {
            const parentIndex = Math.floor((index - 1) / 2);
            const parent = this.values[parentIndex];
            if (element.priority >= parent.priority) break;
            this.values[parentIndex] = element;
            this.values[index] = parent;
            index = parentIndex;
        }
    }

    sinkDown(index) {
        const length = this.values.length;
        const element = this.values[index];
        while (true) {
            const leftIndex = 2 * index + 1;
            const rightIndex = 2 * index + 2;
            let swapIndex = null;

            if (leftIndex < length && this.values[leftIndex].priority < element.priority) {
                swapIndex = leftIndex;
            }
            if (
                rightIndex < length &&
                ((swapIndex === null && this.values[rightIndex].priority < element.priority) ||
                    (swapIndex !== null && this.values[rightIndex].priority < this.values[swapIndex].priority))
            ) {
                swapIndex = rightIndex;
            }
            if (swapIndex === null) break;
            this.values[index] = this.values[swapIndex];
            this.values[swapIndex] = element;
            index = swapIndex;
        }
    }
}

// Create a solved board
function createSolvedBoard(size) {
    return Array.from({ length: size }, (_, row) =>
        Array.from({ length: size }, (_, col) => (row * size + col + 1) % (size * size))
    );
}

// Get Manhattan distance heuristic
function getManhattanDistance(board) {
    let distance = 0;
    for (let i = 0; i < board.length; i++) {
        for (let j = 0; j < board[i].length; j++) {
            const value = board[i][j];
            if (value !== 0) {
                const goalRow = Math.floor((value - 1) / size);
                const goalCol = (value - 1) % size;
                distance += Math.abs(i - goalRow) + Math.abs(j - goalCol);
            }
        }
    }
    return distance;
}

// Convert board to string for comparison
function boardToString(board) {
    return board.flat().join(',');
}

// Find empty position in board
function findEmptyPosition(board) {
    for (let i = 0; i < board.length; i++) {
        for (let j = 0; j < board[i].length; j++) {
            if (board[i][j] === 0) {
                return { row: i, col: j };
            }
        }
    }
    return null;
}

// Get valid moves for current position
function getValidMoves(board, emptyPos) {
    const moves = [];
    const directions = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
    ];

    for (const [dx, dy] of directions) {
        const newRow = emptyPos.row + dx;
        const newCol = emptyPos.col + dy;

        if (newRow >= 0 && newRow < size && newCol >= 0 && newCol < size) {
            const newBoard = board.map((row) => [...row]);
            [newBoard[emptyPos.row][emptyPos.col], newBoard[newRow][newCol]] = [
                newBoard[newRow][newCol],
                newBoard[emptyPos.row][emptyPos.col],
            ];

            const directionText =
                dx === 1 ? 'up' : dx === -1 ? 'down' : dy === 1 ? 'left' : 'right';

            moves.push({
                board: newBoard,
                emptyPos: { row: newRow, col: newCol },
                move: `Move ${board[newRow][newCol]} ${directionText}`,
            });
        }
    }

    return moves;
}

// Get number of random moves
function getRandomMoves() {
    return Math.floor(Math.random() * 30) + 60;
}

// Initialize board with random moves
function initializeBoard(newSize, preserveImage = false) {
    if (isEditing) {
        exitEditMode();
    }

    size = newSize || size;
    const newBoard = createSolvedBoard(size);
    let newEmptyPos = { row: size - 1, col: size - 1 };

    const numMoves = getRandomMoves();
    let prevEmptyPos = null;

    for (let i = 0; i < numMoves; i++) {
        const validMoves = getValidMoves(newBoard, newEmptyPos);
        let filteredMoves = validMoves;
        if (prevEmptyPos && validMoves.length > 1) {
            filteredMoves = validMoves.filter(
                (m) => m.emptyPos.row !== prevEmptyPos.row || m.emptyPos.col !== prevEmptyPos.col
            );
        }
        if (filteredMoves.length > 0) {
            const randomMove = filteredMoves[Math.floor(Math.random() * filteredMoves.length)];
            prevEmptyPos = { ...newEmptyPos };
            newBoard[newEmptyPos.row][newEmptyPos.col] = newBoard[randomMove.emptyPos.row][randomMove.emptyPos.col];
            newBoard[randomMove.emptyPos.row][randomMove.emptyPos.col] = 0;
            newEmptyPos = randomMove.emptyPos;
        }
    }

    board = newBoard;
    emptyPos = newEmptyPos;
    moves = 0;
    isSolved = false;
    solution = [];
    currentSolutionStep = -1;
    solveStatus.textContent = '';
    time = 0;
    timerActive = false;
    stopTimer();
    
    if (!preserveImage) {
        customImage = null;
        imageUpload.value = '';
    }

    renderBoard();
    updateStats();
    updateSolveButtons();
}

// Check if puzzle is solved
function checkSolution(board) {
    const flatBoard = board.flat();
    for (let i = 0; i < flatBoard.length - 1; i++) {
        if (flatBoard[i] !== i + 1) return false;
    }
    return flatBoard[flatBoard.length - 1] === 0;
}

// Get slide move for a tile
function getSlideMove(row, col) {
    if (row === emptyPos.row && col === emptyPos.col) return null;
    if (row !== emptyPos.row && col !== emptyPos.col) return null;

    if (row === emptyPos.row) {
        const step = col < emptyPos.col ? 1 : -1;
        return {
            axis: 'row',
            step,
            tiles: Array.from({ length: Math.abs(emptyPos.col - col) }, (_, index) => ({
                row,
                col: col + index * step,
                dx: step,
                dy: 0,
            })),
        };
    }

    const step = row < emptyPos.row ? 1 : -1;
    return {
        axis: 'col',
        step,
        tiles: Array.from({ length: Math.abs(emptyPos.row - row) }, (_, index) => ({
            row: row + index * step,
            col,
            dx: 0,
            dy: step,
        })),
    };
}

// Apply slide move
function applySlideMove(row, col, slideMove) {
    const newBoard = board.map((boardRow) => [...boardRow]);

    if (slideMove.axis === 'row') {
        for (let currentCol = emptyPos.col; currentCol !== col; currentCol -= slideMove.step) {
            newBoard[row][currentCol] = newBoard[row][currentCol - slideMove.step];
        }
        newBoard[row][col] = 0;
        return newBoard;
    }

    for (let currentRow = emptyPos.row; currentRow !== row; currentRow -= slideMove.step) {
        newBoard[currentRow][col] = newBoard[currentRow - slideMove.step][col];
    }
    newBoard[row][col] = 0;
    return newBoard;
}

// Handle tile click
function handleTileClick(row, col) {
    if (isSolved || solving) return;

    if (isEditing) {
        handleEditCellClick(row, col);
        return;
    }

    const slideMove = getSlideMove(row, col);

    if (slideMove) {
        if (moves === 0) {
            timerActive = true;
            startTimer();
        }

        // Animate tiles
        slideMove.tiles.forEach((tile) => {
            const tileElement = document.querySelector(`[data-row="${tile.row}"][data-col="${tile.col}"]`);
            if (tileElement) {
                tileElement.style.transform = `translate(${tile.dx * 100}%, ${tile.dy * 100}%)`;
            }
        });

        setTimeout(() => {
            const newBoard = applySlideMove(row, col, slideMove);
            board = newBoard;
            emptyPos = { row, col };
            moves++;
            solution = [];
            currentSolutionStep = -1;
            solveStatus.textContent = '';
            hintDisplay.classList.add('hidden');
            remainingSteps.classList.add('hidden');

            if (checkSolution(board)) {
                isSolved = true;
                timerActive = false;
                stopTimer();
                solvedMessage.classList.remove('hidden');
            }

            renderBoard();
            updateStats();
            updateSolveButtons();
        }, 200);
    }
}

// Render the game board
function renderBoard() {
    gameBoard.innerHTML = '';
    gameBoard.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

    board.forEach((row, i) => {
        row.forEach((num, j) => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            tile.dataset.row = i;
            tile.dataset.col = j;

            if (num === 0) {
                tile.classList.add('empty');
            } else {
                tile.classList.add('filled');
                tile.textContent = num;
            }

            if (isSolved) {
                tile.classList.add('solved');
            }

            if (isEditing) {
                tile.classList.add('editing');
                if (num !== undefined && num !== 0) {
                    const deleteBtn = document.createElement('button');
                    deleteBtn.className = 'delete-btn';
                    deleteBtn.textContent = '×';
                    deleteBtn.onclick = (e) => {
                        e.stopPropagation();
                        handleNumberDelete(i, j);
                    };
                    tile.appendChild(deleteBtn);
                }
            }

            if (selectedCell && selectedCell[0] === i && selectedCell[1] === j) {
                tile.classList.add('selected');
            }

            tile.onclick = () => handleTileClick(i, j);
            gameBoard.appendChild(tile);
        });
    });
}

// Update stats display
function updateStats() {
    movesCount.textContent = moves;
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    timeDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

// Timer functions
function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        time++;
        updateStats();
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

// Update solve buttons state
function updateSolveButtons() {
    const canSolve = !isEditing && !solving && !isSolved && !board.flat().includes(undefined);
    solveBtn.disabled = !canSolve;
    nextMoveBtn.disabled = solution.length === 0 || currentSolutionStep >= solution.length - 1;
}

// Get solver limits based on board size
function getSolverLimits() {
    if (size <= 3) return { maxMs: 5000, maxVisited: 120000, weight: 1 };
    if (size === 4) return { maxMs: 9000, maxVisited: 180000, weight: 1.15 };
    if (size === 5) return { maxMs: 12000, maxVisited: 100000, weight: 1.65 };
    return { maxMs: 12000, maxVisited: 65000, weight: 2.1 };
}

// Yield to browser
function yieldToBrowser() {
    return new Promise((resolve) => setTimeout(resolve, 0));
}

// Solve puzzle using A* algorithm
async function solvePuzzle() {
    if (solving || isEditing || isSolved) return;

    solving = true;
    solveStatus.textContent = 'Searching...';
    solution = [];
    currentSolutionStep = -1;
    hintDisplay.classList.add('hidden');
    remainingSteps.classList.add('hidden');
    updateSolveButtons();

    const { maxMs, maxVisited, weight } = getSolverLimits();
    const startTime = performance.now();
    const pq = new PriorityQueue();
    const bestCosts = new Map();
    const initial = {
        board: board.map((row) => [...row]),
        emptyPos: { ...emptyPos },
        path: [],
        cost: 0,
    };

    pq.enqueue(initial, getManhattanDistance(initial.board) * weight);

    while (pq.values.length > 0) {
        if (bestCosts.size >= maxVisited || performance.now() - startTime > maxMs) {
            solving = false;
            solveStatus.textContent = `Search limited: ${bestCosts.size} states visited`;
            updateSolveButtons();
            return;
        }

        if (bestCosts.size > 0 && bestCosts.size % 1000 === 0) {
            solveStatus.textContent = `Searching... ${bestCosts.size} states`;
            await yieldToBrowser();
        }

        const current = pq.dequeue().element;
        const boardStr = boardToString(current.board);
        const existingCost = bestCosts.get(boardStr);

        if (existingCost !== undefined && existingCost <= current.cost) continue;
        bestCosts.set(boardStr, current.cost);

        const currentDistance = getManhattanDistance(current.board);
        if (currentDistance === 0) {
            solution = current.path;
            solving = false;
            solveStatus.textContent = `Solution found: ${current.path.length} steps`;
            updateSolveButtons();
            return;
        }

        const moves = getValidMoves(current.board, current.emptyPos).sort(
            (a, b) => getManhattanDistance(a.board) - getManhattanDistance(b.board)
        );
        for (const move of moves) {
            const nextCost = current.cost + 1;
            const moveBoardStr = boardToString(move.board);
            const knownCost = bestCosts.get(moveBoardStr);
            if (knownCost === undefined || nextCost < knownCost) {
                const heuristic = getManhattanDistance(move.board);
                pq.enqueue(
                    {
                        board: move.board,
                        emptyPos: move.emptyPos,
                        path: [...current.path, { board: move.board, move: move.move }],
                        cost: nextCost,
                    },
                    nextCost + heuristic * weight
                );
            }
        }
    }

    solving = false;
    solveStatus.textContent = 'No solution found';
    updateSolveButtons();
}

// Apply solution step
function applySolutionStep(step) {
    const oldEmptyPos = findEmptyPosition(board);
    const newEmptyPos = findEmptyPosition(step.board);

    const dx = oldEmptyPos.col - newEmptyPos.col;
    const dy = oldEmptyPos.row - newEmptyPos.row;

    const movingTileIndex = newEmptyPos.row * size + newEmptyPos.col;
    const tileElement = gameBoard.children[movingTileIndex];
    if (tileElement) {
        tileElement.style.transform = `translate(${dx * 100}%, ${dy * 100}%)`;
    }

    setTimeout(() => {
        board = step.board;
        emptyPos = newEmptyPos;
        moves++;
        renderBoard();
        updateStats();
        updateSolveButtons();

        if (checkSolution(board)) {
            isSolved = true;
            timerActive = false;
            stopTimer();
            solvedMessage.classList.remove('hidden');
        }
    }, 200);
}

// Handle next move from solution
function handleNextMove() {
    if (currentSolutionStep < solution.length - 1) {
        applySolutionStep(solution[currentSolutionStep + 1]);
        currentSolutionStep++;

        hintDisplay.textContent = `Hint: ${solution[currentSolutionStep].move}`;
        hintDisplay.classList.remove('hidden');
        remainingSteps.textContent = `Remaining steps: ${solution.length - currentSolutionStep - 1}`;
        remainingSteps.classList.remove('hidden');

        if (currentSolutionStep === solution.length - 1) {
            isSolved = true;
            timerActive = false;
            stopTimer();
            solvedMessage.classList.remove('hidden');
        }
    }
}

// Edit mode functions
function enterEditMode() {
    isEditing = true;
    board = Array(size)
        .fill()
        .map(() => Array(size).fill(undefined));
    availableNumbers = Array.from({ length: size * size }, (_, i) => i);
    moves = 0;
    time = 0;
    timerActive = false;
    stopTimer();
    solution = [];
    currentSolutionStep = -1;
    solveStatus.textContent = '';
    isSolved = false;
    solvedMessage.classList.add('hidden');

    editModeBtn.textContent = 'Finish Editing';
    editModeBtn.classList.remove('btn-secondary');
    editModeBtn.classList.add('btn-green');

    renderBoard();
    updateStats();
    updateSolveButtons();
}

function exitEditMode() {
    isEditing = false;
    selectedCell = null;
    availableNumbers = [];
    editModeBtn.textContent = 'Manual Setup';
    editModeBtn.classList.remove('btn-green');
    editModeBtn.classList.add('btn-secondary');
}

function handleEditMode() {
    if (isEditing) {
        if (isAllCellsFilled()) {
            if (!isSlidingPuzzleSolvable(board, size)) {
                const rule = size % 2 === 1
                    ? 'the number of inversions must be even'
                    : 'the sum of inversions and empty space row number (from bottom) must be odd';
                showAlert(`This ${size}×${size} puzzle is not solvable. For solvability: ${rule}.`);
                return;
            }
            const newEmptyPos = findEmptyPosition(board);
            emptyPos = newEmptyPos;
            moves = 0;
            time = 0;
            timerActive = false;
            stopTimer();
            solution = [];
            currentSolutionStep = -1;
            solveStatus.textContent = '';
            isSolved = false;
            exitEditMode();
            renderBoard();
            updateStats();
            updateSolveButtons();
        }
    } else {
        enterEditMode();
    }
}

function handleEditCellClick(row, col) {
    if (board[row][col] !== undefined) return;
    if (availableNumbers.length === 0) return;

    selectedCell = [row, col];
    showNumberPicker();
}

function handleNumberSelect(number) {
    if (!selectedCell) return;

    const [row, col] = selectedCell;
    board[row][col] = number;
    selectedCell = null;

    const usedNumbers = board.flat().filter((n) => n !== undefined);
    availableNumbers = Array.from({ length: size * size }, (_, i) => i).filter((num) => {
        if (num === 0) {
            return usedNumbers.filter((n) => n === 0).length === 0;
        }
        return !usedNumbers.includes(num);
    });

    hideNumberPicker();
    renderBoard();
    updateSolveButtons();
}

function handleNumberDelete(row, col) {
    const deletedNumber = board[row][col];
    board[row][col] = undefined;

    const usedNumbers = board.flat().filter((n) => n !== undefined);
    availableNumbers = Array.from({ length: size * size }, (_, i) => i).filter((num) => {
        if (num === 0) {
            return usedNumbers.filter((n) => n === 0).length === 0;
        }
        return !usedNumbers.includes(num);
    });

    renderBoard();
    updateSolveButtons();
}

function isAllCellsFilled() {
    const usedNumbers = board.flat();
    return !usedNumbers.includes(undefined) && usedNumbers.filter((n) => n === 0).length === 1;
}

// Solvability check functions
function getInversionCount(board) {
    const tiles = board.flat().filter((value) => value !== 0);
    let inversions = 0;

    for (let i = 0; i < tiles.length - 1; i++) {
        for (let j = i + 1; j < tiles.length; j++) {
            if (tiles[i] > tiles[j]) {
                inversions++;
            }
        }
    }

    return inversions;
}

function findBlankRowFromBottom(board) {
    const blankRow = board.findIndex((row) => row.includes(0));

    if (blankRow === -1) {
        return null;
    }

    return board.length - blankRow;
}

function isSlidingPuzzleSolvable(board, size) {
    const inversions = getInversionCount(board);

    if (size % 2 === 1) {
        return inversions % 2 === 0;
    }

    const blankRowFromBottom = findBlankRowFromBottom(board);

    if (blankRowFromBottom === null) {
        return false;
    }

    return (inversions + blankRowFromBottom) % 2 === 1;
}

// Modal functions
function showNumberPicker() {
    numberGrid.innerHTML = '';
    availableNumbers.forEach((num) => {
        const btn = document.createElement('button');
        btn.className = 'number-btn';
        btn.textContent = num === 0 ? 'Empty' : num;
        btn.onclick = () => handleNumberSelect(num);
        numberGrid.appendChild(btn);
    });
    numberPicker.classList.remove('hidden');
}

function hideNumberPicker() {
    numberPicker.classList.add('hidden');
}

function showAlert(message) {
    alertMessage.textContent = message;
    alertModal.classList.remove('hidden');
}

function hideAlert() {
    alertModal.classList.add('hidden');
}

// Image upload and cropping functions
function handleImageUpload() {
    imageUpload.click();
}

function handleImageSelect(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
        showAlert('Please upload a JPG or PNG image.');
        imageUpload.value = '';
        return;
    }

    // Validate file size (10MB = 10 * 1024 * 1024 bytes)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
        showAlert('File size must be less than 10MB.');
        imageUpload.value = '';
        return;
    }

    // Load and crop the image
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const croppedImage = cropImageToSquare(img);
            customImage = croppedImage;
            initializeBoard(size, true);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function cropImageToSquare(img) {
    const size = Math.min(img.width, img.height);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Calculate crop position (center)
    const x = (img.width - size) / 2;
    const y = (img.height - size) / 2;

    ctx.drawImage(img, x, y, size, size, 0, 0, size, size);
    return canvas.toDataURL('image/png');
}

// Modified renderBoard to support custom images
const originalRenderBoard = renderBoard;
renderBoard = function() {
    gameBoard.innerHTML = '';
    gameBoard.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

    board.forEach((row, i) => {
        row.forEach((num, j) => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            tile.dataset.row = i;
            tile.dataset.col = j;

            if (num === 0) {
                tile.classList.add('empty');
            } else {
                tile.classList.add('filled');
                
                if (customImage) {
                    // Display image instead of number
                    const tileImage = document.createElement('div');
                    tileImage.className = 'tile-image';
                    tileImage.style.backgroundImage = `url(${customImage})`;
                    
                    // Calculate background position based on the correct position
                    const correctRow = Math.floor((num - 1) / size);
                    const correctCol = (num - 1) % size;
                    const percentage = 100 / (size - 1);
                    tileImage.style.backgroundPosition = `${correctCol * percentage}% ${correctRow * percentage}%`;
                    tileImage.style.backgroundSize = `${size * 100}%`;
                    
                    tile.appendChild(tileImage);
                } else {
                    tile.textContent = num;
                }
            }

            if (isSolved) {
                tile.classList.add('solved');
            }

            if (isEditing) {
                tile.classList.add('editing');
                if (num !== undefined && num !== 0) {
                    const deleteBtn = document.createElement('button');
                    deleteBtn.className = 'delete-btn';
                    deleteBtn.textContent = '×';
                    deleteBtn.onclick = (e) => {
                        e.stopPropagation();
                        handleNumberDelete(i, j);
                    };
                    tile.appendChild(deleteBtn);
                }
            }

            if (selectedCell && selectedCell[0] === i && selectedCell[1] === j) {
                tile.classList.add('selected');
            }

            tile.onclick = () => handleTileClick(i, j);
            gameBoard.appendChild(tile);
        });
    });
};

// Event listeners
boardSizeSelect.addEventListener('change', (e) => {
    size = parseInt(e.target.value);
    initializeBoard(size);
});

newGameBtn.addEventListener('click', () => initializeBoard(size));
editModeBtn.addEventListener('click', handleEditMode);
solveBtn.addEventListener('click', solvePuzzle);
nextMoveBtn.addEventListener('click', handleNextMove);
cancelPicker.addEventListener('click', hideNumberPicker);
alertOk.addEventListener('click', hideAlert);
uploadBtn.addEventListener('click', handleImageUpload);
imageUpload.addEventListener('change', handleImageSelect);

// Close modals on outside click
numberPicker.addEventListener('click', (e) => {
    if (e.target === numberPicker) hideNumberPicker();
});

alertModal.addEventListener('click', (e) => {
    if (e.target === alertModal) hideAlert();
});

// Initialize game on load
initializeBoard(3);
