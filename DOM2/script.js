// =============================
// DOM REFERENCES
// =============================

const container = document.getElementById("container");
const target = document.getElementById("target");
const scoreDisplay = document.getElementById("score");
const timerDisplay = document.getElementById("timer");
const startBtn = document.getElementById("startBtn");
const gameOverBox = document.getElementById("gameOver");
const finalScoreText = document.getElementById("finalScore");


// =============================
// GAME VARIABLES
// =============================

let score = 0;
let timeLeft = 10;

let moveInterval;
let timerInterval;

let gameRunning = false;


// =============================
// RANDOM COLOR FUNCTION
// =============================

function randomColor() {

    const r = Math.floor(Math.random() * 256);
    const g = Math.floor(Math.random() * 256);
    const b = Math.floor(Math.random() * 256);

    return `rgb(${r}, ${g}, ${b})`;
}


// =============================
// MOVE TARGET RANDOMLY
// =============================

function moveTarget() {

    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;

    const targetWidth = target.offsetWidth;
    const targetHeight = target.offsetHeight;

    const randomX =
        Math.random() * (containerWidth - targetWidth);

    const randomY =
        Math.random() * (containerHeight - targetHeight);

    target.style.left = `${randomX}px`;
    target.style.top = `${randomY}px`;

    target.style.backgroundColor = randomColor();
}


// =============================
// UPDATE SCORE
// =============================

function updateScore() {
    score++;
    scoreDisplay.textContent = score;
}


// =============================
// START TIMER
// =============================

function startTimer() {

    timerInterval = setInterval(() => {

        timeLeft--;

        timerDisplay.textContent = timeLeft;

        if (timeLeft <= 0) {
            endGame();
        }

    }, 1000);
}


// =============================
// END GAME
// =============================

function endGame() {

    gameRunning = false;

    clearInterval(moveInterval);
    clearInterval(timerInterval);

    gameOverBox.style.display = "flex";

    finalScoreText.textContent =
        `Final Score: ${score}`;

    startBtn.textContent = "Play Again";
}


// =============================
// RESET GAME
// =============================

function resetGame() {

    score = 0;
    timeLeft = 10;

    scoreDisplay.textContent = score;
    timerDisplay.textContent = timeLeft;

    gameOverBox.style.display = "none";
}


// =============================
// START GAME
// =============================

function startGame() {

    resetGame();

    gameRunning = true;

    moveTarget();

    moveInterval = setInterval(() => {
        moveTarget();
    }, 600);

    startTimer();
}


// =============================
// START BUTTON
// =============================

startBtn.addEventListener("click", () => {

    clearInterval(moveInterval);
    clearInterval(timerInterval);

    startGame();
});


// =====================================================
// EVENT DELEGATION
// =====================================================
//
// We attach ONLY ONE click listener
// to the PARENT container.
//
// Instead of adding click events
// directly on the target box.
//
// event.target tells us which element
// was actually clicked.
//
// If the clicked element is the target,
// increase score.
//
// Clicking elsewhere inside container
// does nothing.
//
// =====================================================

container.addEventListener("click", (event) => {

    if (!gameRunning) return;

    if (event.target.id === "target") {
        updateScore();
    }

});