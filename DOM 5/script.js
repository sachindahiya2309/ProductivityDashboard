// ============================
// SELECT ELEMENTS
// ============================

const container = document.getElementById("container");
const target = document.getElementById("target");

const scoreText = document.getElementById("score");
const timerText = document.getElementById("timer");

const startBtn = document.getElementById("startBtn");

const gameOver = document.getElementById("gameOver");
const finalScore = document.getElementById("finalScore");


// ============================
// VARIABLES
// ============================

let score = 0;
let timeLeft = 10;

let moveInterval;
let timerInterval;

let gameRunning = false;


// ============================
// RANDOM COLOR
// ============================

function getRandomColor(){

    const r = Math.floor(Math.random() * 256);
    const g = Math.floor(Math.random() * 256);
    const b = Math.floor(Math.random() * 256);

    return `rgb(${r}, ${g}, ${b})`;
}


// ============================
// MOVE TARGET
// ============================

function moveTarget(){

    const maxX =
        container.clientWidth - target.offsetWidth;

    const maxY =
        container.clientHeight - target.offsetHeight;

    const randomX = Math.floor(Math.random() * maxX);
    const randomY = Math.floor(Math.random() * maxY);

    target.style.left = randomX + "px";
    target.style.top = randomY + "px";

    target.style.backgroundColor = getRandomColor();
}


// ============================
// UPDATE SCORE
// ============================

function updateScore(){

    score++;

    scoreText.textContent = score;
}


// ============================
// START TIMER
// ============================

function startTimer(){

    timerInterval = setInterval(() => {

        timeLeft--;

        timerText.textContent = timeLeft;

        if(timeLeft <= 0){

            endGame();
        }

    },1000);
}


// ============================
// END GAME
// ============================

function endGame(){

    gameRunning = false;

    clearInterval(moveInterval);
    clearInterval(timerInterval);

    gameOver.style.display = "flex";

    finalScore.textContent =
        `Final Score: ${score}`;

    startBtn.textContent = "Play Again";
}


// ============================
// RESET GAME
// ============================

function resetGame(){

    score = 0;
    timeLeft = 10;

    scoreText.textContent = score;
    timerText.textContent = timeLeft;

    gameOver.style.display = "none";
}


// ============================
// START GAME
// ============================

function startGame(){

    resetGame();

    gameRunning = true;

    moveTarget();

    // Move every 1 second
    moveInterval = setInterval(() => {

        moveTarget();

    },1000);

    startTimer();
}


// ============================
// START BUTTON
// ============================

startBtn.addEventListener("click", () => {

    clearInterval(moveInterval);
    clearInterval(timerInterval);

    startGame();
});


// =================================================
// EVENT DELEGATION
// =================================================
//
// ONLY ONE CLICK LISTENER
// ON THE PARENT CONTAINER
//
// event.target tells us
// which child was clicked.
//
// If clicked child === target
// score increases.
//
// =================================================

container.addEventListener("click", (event) => {

    if(!gameRunning) return;

    if(event.target === target){

        updateScore();

        // instantly move after click
        moveTarget();
    }

});