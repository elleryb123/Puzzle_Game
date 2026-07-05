/*
==========================================================
Kids Puzzle Game
Puzzle Engine V2
Part 1 - Foundation
==========================================================
*/

"use strict";

/*=========================================================
Configuration
=========================================================*/
const PUZZLES = [

    {
        name: "Paw Patrol",
        image: "Images/pawpatrol.png"
    },

    {
        name: "Pokemon",
        image: "Images/pokemon.png"
    },

    {
        name: "Groki & Friends",
        image: "Images/pokemongroki.png"
    },

    {
        name: "Lucario",
        image: "Images/pokemonlucario.png"
    },

    {
        name: "Tobots",
        image: "Images/tobots.png"
    },

    {
        name: "Rubble & Crew",
        image: "Images/rubblecrew.png"
    }

];
const CONFIG = {

    rows: 4,
    cols: 4,

    boardWidth: 600,
    boardHeight: 450

};

/*=========================================================
Game State
=========================================================*/

const state = {

    boardCanvas: null,
    boardCtx: null,

    tray: null,

    image: null,

    currentPuzzle: 0,

    pieces: [],
    board: [],
    hoverRow: -1,
    hoverCol: -1,

    pieceWidth: 0,
    pieceHeight: 0,

    gameWon: false

};
/*=========================================================
Start Game
=========================================================*/

window.addEventListener("load", init);

function init() {

    console.log("Initialising Puzzle...");

    state.boardCanvas = document.getElementById("board-canvas");
    state.boardCtx = state.boardCanvas.getContext("2d");

    state.tray = document.getElementById("piece-tray");

    state.boardCanvas.width = CONFIG.boardWidth;
    state.boardCanvas.height = CONFIG.boardHeight;
// Create an empty board
    state.board = Array(CONFIG.rows)
        .fill(null)
        .map(() => Array(CONFIG.cols).fill(null));
    
        loadImage();
// Reset button
    document
    .getElementById("reset-button")
    .addEventListener("click", resetGame);
// Difficulty button
    document
    .getElementById("difficulty-button")
    .addEventListener("click", changeDifficulty);
// Difficulty options
    document
    .querySelectorAll(".difficulty-option")
    .forEach(button => {

        button.addEventListener("click", () => {

            setDifficulty(
                Number(button.dataset.size)
            );

        });
// Puzzle button
    document
    .getElementById("puzzle-button")
    .addEventListener("click", showPuzzleMenu);

// Close Puzzle Menu
    document
    .getElementById("close-puzzle-menu")
    .addEventListener("click", hidePuzzleMenu);

    });
// Play Again button
    document
    .getElementById("play-again-button")
    .addEventListener("click", resetGame);

// Main Menu button
    document
    .getElementById("main-menu-button")
    .addEventListener("click", hideWinScreen);
// Cancel button
    document
    .getElementById("close-difficulty")
    .addEventListener("click", hideDifficultyMenu);
}

/*=========================================================
Load Image
=========================================================*/

function loadImage() {
    // Reset the game state before loading a new image
    state.gameWon = false;

    state.board = Array(CONFIG.rows)
        .fill(null)
        .map(() => Array(CONFIG.cols).fill(null));

    state.pieces = [];

    state.tray.innerHTML = "";

    drawBoard();
    const img = new Image();

    img.onload = () => {

        console.log("Image Loaded");

        state.image = img;
        hideWinScreen();

        state.pieceWidth = CONFIG.boardWidth / CONFIG.cols;
        state.pieceHeight = CONFIG.boardHeight / CONFIG.rows;

        hideLoading();

        createPieces();

        drawBoard();

        buildTray();

    };

    img.onerror = () => {

        console.error("Unable to load image:");

        console.error(CONFIG.image);

    };

    img.src = PUZZLES[state.currentPuzzle].image;

}

/*=========================================================
Loading Screen
=========================================================*/

function hideLoading() {

    document
        .getElementById("loading-screen")
        .classList
        .add("hidden");

    document
        .getElementById("game-container")
        .classList
        .remove("hidden");

}

/*=========================================================
Create Puzzle Pieces
=========================================================*/

function createPieces() {

    console.log("Creating Pieces...");

    state.pieces = [];

    const tempCanvas = document.createElement("canvas");
    const tempCtx = tempCanvas.getContext("2d", {
    willReadFrequently: true
    });

    tempCanvas.width = CONFIG.boardWidth;
    tempCanvas.height = CONFIG.boardHeight;

    tempCtx.drawImage(
        state.image,
        0,
        0,
        CONFIG.boardWidth,
        CONFIG.boardHeight
    );

    for (let row = 0; row < CONFIG.rows; row++) {

        for (let col = 0; col < CONFIG.cols; col++) {

            const pieceCanvas = document.createElement("canvas");
            const pieceCtx = pieceCanvas.getContext("2d");

            pieceCanvas.width = state.pieceWidth;
            pieceCanvas.height = state.pieceHeight;

            const imageData = tempCtx.getImageData(
                col * state.pieceWidth,
                row * state.pieceHeight,
                state.pieceWidth,
                state.pieceHeight
            );

            pieceCtx.putImageData(imageData, 0, 0);

            state.pieces.push({

                id: row * CONFIG.cols + col,

                correctRow: row,
                correctCol: col,

                currentRow: null,
                currentCol: null,

                placed: false,

                canvas: pieceCanvas

            });

        }

    }

    shufflePieces();

}

/*=========================================================
Shuffle
=========================================================*/

function shufflePieces() {

    for (let i = state.pieces.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [state.pieces[i], state.pieces[j]] =
        [state.pieces[j], state.pieces[i]];

    }

}

/*=========================================================
Build Piece Tray
=========================================================*/

function buildTray() {

    state.tray.innerHTML = "";

    state.pieces.forEach(piece => {

        piece.canvas.className = "puzzle-piece";

        piece.canvas.dataset.id = piece.id;

        state.tray.appendChild(piece.canvas);

    });
        // Enable dragging after creating the tray
    enableDragging();

}

/*=========================================================
Draw Empty Board
=========================================================*/

function drawBoard() {

    const ctx = state.boardCtx;

    ctx.clearRect(
        0,
        0,
        CONFIG.boardWidth,
        CONFIG.boardHeight
    );

    ctx.fillStyle = "#eeeeee";

    ctx.fillRect(
        0,
        0,
        CONFIG.boardWidth,
        CONFIG.boardHeight
    );

    ctx.strokeStyle = "#999";

    ctx.lineWidth = 1;

    for (let row = 0; row <= CONFIG.rows; row++) {

        ctx.beginPath();

        ctx.moveTo(
            0,
            row * state.pieceHeight
        );

        ctx.lineTo(
            CONFIG.boardWidth,
            row * state.pieceHeight
        );

        ctx.stroke();

    }

    for (let col = 0; col <= CONFIG.cols; col++) {

        ctx.beginPath();

        ctx.moveTo(
            col * state.pieceWidth,
            0
        );

        ctx.lineTo(
            col * state.pieceWidth,
            CONFIG.boardHeight
        );

        ctx.stroke();

    }
// Draw highlighted square
    if (state.hoverRow >= 0 && state.hoverCol >= 0) {

        ctx.strokeStyle = "#4da6ff";
        ctx.lineWidth = 4;

        ctx.strokeRect(

        state.hoverCol * state.pieceWidth,
        state.hoverRow * state.pieceHeight,

        state.pieceWidth,
        state.pieceHeight

    );

}
}
/*=========================================================
Pointer Events
=========================================================*/

function enableDragging() {

    state.pieces.forEach(piece => {

        piece.canvas.style.touchAction = "none";

        piece.canvas.addEventListener("pointerdown", pointerDown);

    });

// Listen once for picking up pieces already on the board
    state.boardCanvas.addEventListener("pointerdown", boardPointerDown);
}

let draggingPiece = null;

function pointerDown(event) {
    
    if (state.gameWon) {
    return;
    }

    draggingPiece = state.pieces.find(
        p => p.canvas === event.currentTarget
    );

    if (!draggingPiece)
        return;

    draggingPiece.canvas.setPointerCapture(event.pointerId);

    draggingPiece.canvas.style.position = "fixed";
    draggingPiece.canvas.style.zIndex = "1000";
    draggingPiece.canvas.style.pointerEvents = "none";
    document.body.style.touchAction = "none";

// Keep the piece the same size while dragging
    draggingPiece.canvas.style.width = state.pieceWidth + "px";
    draggingPiece.canvas.style.height = state.pieceHeight + "px";

    movePiece(event);

    window.addEventListener("pointermove", movePiece);
    window.addEventListener("pointerup", pointerUp);

}

/*=========================================================
Pick Up Piece From Board
=========================================================*/

function boardPointerDown(event) {

    if (state.gameWon) {
        return;
    }
    const rect = state.boardCanvas.getBoundingClientRect();

    const scaleX = state.boardCanvas.width / rect.width;
    const scaleY = state.boardCanvas.height / rect.height;

    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;

    const row = Math.floor(y / state.pieceHeight);
    const col = Math.floor(x / state.pieceWidth);

    const piece = state.board[row][col];

    if (!piece)
        return;

draggingPiece = piece;
    piece.canvas.setPointerCapture(event.pointerId);

    state.board[row][col] = null;

    piece.placed = false;

// Make the canvas visible again while dragging
    piece.canvas.style.display = "";

    piece.canvas.style.position = "fixed";
    piece.canvas.style.zIndex = "1000";
    piece.canvas.style.pointerEvents = "none";
    piece.canvas.style.width = state.pieceWidth + "px";
    piece.canvas.style.height = state.pieceHeight + "px";

    drawPlacedPieces();

// Position it under the pointer immediately
    movePiece(event);

    window.addEventListener("pointermove", movePiece);
    window.addEventListener("pointerup", pointerUp);

}

function movePiece(event) {

    if (!draggingPiece)
        return;

    const width = draggingPiece.canvas.offsetWidth;
    const height = draggingPiece.canvas.offsetHeight;

draggingPiece.canvas.style.left =
    (event.clientX - width / 2) + "px";

draggingPiece.canvas.style.top =
    (event.clientY - height / 2) + "px";
    const rect = state.boardCanvas.getBoundingClientRect();

    const scaleX = state.boardCanvas.width / rect.width;
    const scaleY = state.boardCanvas.height / rect.height;

    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;

if (
    x >= 0 &&
    y >= 0 &&
    x < CONFIG.boardWidth &&
    y < CONFIG.boardHeight
) {

    state.hoverRow = Math.floor(y / state.pieceHeight);
    state.hoverCol = Math.floor(x / state.pieceWidth);

}
else {

    state.hoverRow = -1;
    state.hoverCol = -1;

}

    drawPlacedPieces();

}


function pointerUp(event) {

    if (!draggingPiece)
        return;

    const rect = state.boardCanvas.getBoundingClientRect();

    const scaleX = state.boardCanvas.width / rect.width;
    const scaleY = state.boardCanvas.height / rect.height;

    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    if (
        x >= 0 &&
        y >= 0 &&
        x < CONFIG.boardWidth &&
        y < CONFIG.boardHeight
    ) {

    const row = Math.floor(y / state.pieceHeight);
    const col = Math.floor(x / state.pieceWidth);

// Find the centre of this grid square
    const centreX = (col * state.pieceWidth) + (state.pieceWidth / 2);
    const centreY = (row * state.pieceHeight) + (state.pieceHeight / 2);

// How close are we to the centre?
    const dx = Math.abs(x - centreX);
    const dy = Math.abs(y - centreY);

// Only snap if we're reasonably close to the centre
    const snapDistance = Math.min(state.pieceWidth, state.pieceHeight) * 0.35;

if (dx < snapDistance && dy < snapDistance) {

    placePiece(draggingPiece, row, col);

}
else {

    draggingPiece.canvas.style.display = "";

    drawPlacedPieces();

}

    }
    else {

    // Returned to the tray

    draggingPiece.placed = false;

    draggingPiece.currentRow = null;
    draggingPiece.currentCol = null;

    draggingPiece.canvas.style.display = "";

    drawPlacedPieces();

}
    draggingPiece.canvas.style.position = "";
    draggingPiece.canvas.style.left = "";
    draggingPiece.canvas.style.top = "";
    draggingPiece.canvas.style.zIndex = "";
    draggingPiece.canvas.style.pointerEvents = "";
    draggingPiece.canvas.style.width = "";
    draggingPiece.canvas.style.height = "";

    draggingPiece = null;

    window.removeEventListener("pointermove", movePiece);
    window.removeEventListener("pointerup", pointerUp);
    document.body.style.touchAction = "";

}
/*=========================================================
Place Piece
=========================================================*/

function placePiece(piece, row, col) {

    const existingPiece = state.board[row][col];

    // Empty square
    if (!existingPiece) {

        state.board[row][col] = piece;

        piece.placed = true;
        piece.currentRow = row;
        piece.currentCol = col;

        piece.canvas.style.display = "none";

        drawPlacedPieces();

        checkPuzzleComplete();

return;

    }

    // Swap pieces

    state.board[row][col] = piece;

    piece.placed = true;
    piece.currentRow = row;
    piece.currentCol = col;

    existingPiece.placed = false;
    existingPiece.currentRow = null;
    existingPiece.currentCol = null;

    existingPiece.canvas.style.display = "";

    drawPlacedPieces();

    checkPuzzleComplete();

}
/*=========================================================
Draw Placed Pieces
=========================================================*/

function drawPlacedPieces() {

    drawBoard();

    state.board.forEach((row, rowIndex) => {

        row.forEach((piece, colIndex) => {

            if (!piece)
                return;
        // Remember where this piece is drawn on the board
            piece.boardX = colIndex * state.pieceWidth;
            piece.boardY = rowIndex * state.pieceHeight;

            state.boardCtx.drawImage(

                piece.canvas,

                colIndex * state.pieceWidth,
                rowIndex * state.pieceHeight,

                state.pieceWidth,
                state.pieceHeight

            );

        });

    });

}
/*=========================================================
Check Puzzle Complete
=========================================================*/

function checkPuzzleComplete() {

    // Prevent running twice
    if (state.gameWon) {
        return;
    }

    // Check every square on the board
    for (let row = 0; row < CONFIG.rows; row++) {

        for (let col = 0; col < CONFIG.cols; col++) {

            const piece = state.board[row][col];

            // Empty square = not complete
            if (!piece) {
                return;
            }

            // Wrong piece in this square
            if (
                piece.correctRow !== row ||
                piece.correctCol !== col
            ) {
                return;
            }

        }

    }

    // Every piece is correct
    state.gameWon = true;

    console.log("Puzzle Complete!");

    showWinScreen();
}
/*=========================================================
Win Screen
=========================================================*/

function showWinScreen() {

    document
        .getElementById("win-screen")
        .classList
        .remove("hidden");

}

function hideWinScreen() {

    document
        .getElementById("win-screen")
        .classList
        .add("hidden");

}
/*=========================================================
Reset Game
=========================================================*/

function resetGame() {

    console.log("Resetting puzzle...");
    state.gameWon = false;
    hideWinScreen();
    // Clear the board
    state.board = Array(CONFIG.rows)
        .fill(null)
        .map(() => Array(CONFIG.cols).fill(null));

    // Reset every piece
    state.pieces.forEach(piece => {

        piece.placed = false;

        piece.currentRow = null;
        piece.currentCol = null;

        piece.canvas.style.display = "";

        piece.canvas.style.position = "";
        piece.canvas.style.left = "";
        piece.canvas.style.top = "";
        piece.canvas.style.zIndex = "";
        piece.canvas.style.pointerEvents = "";
        piece.canvas.style.width = "";
        piece.canvas.style.height = "";

    });

    // Shuffle the tray
    shufflePieces();

    // Rebuild tray
    buildTray();

    // Draw an empty board
    drawBoard();

    draggingPiece = null;

}
/*=========================================================
Puzzle Menu
=========================================================*/

function showPuzzleMenu() {

    buildPuzzleMenu();

    document
        .getElementById("puzzle-menu")
        .classList
        .remove("hidden");

}

function hidePuzzleMenu() {

    document
        .getElementById("puzzle-menu")
        .classList
        .add("hidden");

}
function buildPuzzleMenu() {

    const list = document.getElementById("puzzle-list");

    list.innerHTML = "";

    PUZZLES.forEach((puzzle, index) => {

        const button = document.createElement("button");

        button.textContent = puzzle.name;

        button.addEventListener("click", () => {

            state.currentPuzzle = index;

            hidePuzzleMenu();

            loadImage();

        });

        list.appendChild(button);

    });

}

/*=========================================================
Difficulty Menu
=========================================================*/

function changeDifficulty() {

    document
        .getElementById("difficulty-menu")
        .classList
        .remove("hidden");

}
function hideDifficultyMenu() {

    document
        .getElementById("difficulty-menu")
        .classList
        .add("hidden");

}

function setDifficulty(size) {

    CONFIG.rows = size;
    CONFIG.cols = size;

    hideDifficultyMenu();

    rebuildPuzzle();

}
/*=========================================================
Rebuild Puzzle
=========================================================*/

function rebuildPuzzle() {
    state.gameWon = false;
    state.board = Array(CONFIG.rows)
        .fill(null)
        .map(() => Array(CONFIG.cols).fill(null));

    state.pieceWidth = state.boardCanvas.width / CONFIG.cols;
    state.pieceHeight = state.boardCanvas.height / CONFIG.rows;

    createPieces();

    drawBoard();

    buildTray();

}