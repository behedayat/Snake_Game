const grid = document.getElementById("grid");
const scoreDisplay = document.getElementById("score");
const highScoreDisplay = document.getElementById("high-score");
const startBtn = document.getElementById("start");
const pauseBtn = document.getElementById("pause");
const easyRadio = document.getElementById("easy");
const hardRadio = document.getElementById("hard");
const errorDisplay = document.getElementById("error");

const width = 20;
let squares = [];
let currentSnake = new Array(2, 1, 0);
let direction = 1;
let appleIndex = 0;
let score = 0;
let highScore = localStorage.getItem("snakeHighScore") || 0;
let intervalTime = 200;
let speedMultiplier = 0.96;
let timerId = null;
let isPaused = false;

highScoreDisplay.textContent = highScore;


function createGrid() {
    grid.innerHTML = "";
    squares = [];
    for (let i = 0; i < width * width; i++) {
        const div = document.createElement("div");
        grid.appendChild(div);
        squares.push(div);
    }
}
createGrid();


function drawSnake() {
    currentSnake.forEach((index, i) => {
        squares[index].classList.add("snake");
        if (i === 0) {
            squares[index].classList.add("snake-head");
        } else {
            squares[index].classList.remove("snake-head");
        }
    });
}


function eraseSnake() {
    currentSnake.forEach(index => {
        squares[index].classList.remove("snake", "snake-head");
    });
}


function startGame() {
    if (!easyRadio.checked && !hardRadio.checked) {
        errorDisplay.textContent = "Please select a difficulty level (Easy or Hard) first!";
        return;
    }

    errorDisplay.textContent = "";
    intervalTime = easyRadio.checked ? 200 : 100;
    isPaused = false;
    pauseBtn.disabled = false;
    pauseBtn.textContent = "Pause";

    clearInterval(timerId);
    eraseSnake();
    squares[appleIndex].classList.remove("apple");

   currentSnake = new Array(2, 1, 0);

    direction = 1;
    score = 0;
    scoreDisplay.textContent = score;

    drawSnake();
    generateApple();

    timerId = setInterval(move, intervalTime);
}


function togglePause() {
    if (isPaused) {
        timerId = setInterval(move, intervalTime);
        pauseBtn.textContent = "Pause";
        errorDisplay.textContent = "";
        isPaused = false;
    } else {
        clearInterval(timerId);
        pauseBtn.textContent = "Resume";
        errorDisplay.textContent = "Game Paused";
        isPaused = true;
    }
}


function move() {
    if (
        (currentSnake[0] + width >= width * width && direction === width) ||
        (currentSnake[0] % width === width - 1 && direction === 1) ||
        (currentSnake[0] % width === 0 && direction === -1) ||
        (currentSnake[0] - width < 0 && direction === -width) ||
        squares[currentSnake[0] + direction].classList.contains("snake")
    ) {
        errorDisplay.textContent = "Game Over! Click Start Game to play again.";
        pauseBtn.disabled = true;
        return clearInterval(timerId);
    }

    const tail = currentSnake.pop();
    squares[tail].classList.remove("snake", "snake-head");

    currentSnake.unshift(currentSnake[0] + direction);


    if (squares[currentSnake[0]].classList.contains("apple")) {
        squares[currentSnake[0]].classList.remove("apple");
        squares[tail].classList.add("snake");
        currentSnake.push(tail);
        generateApple();

        score++;
        scoreDisplay.textContent = score;


        if (score > highScore) {
            highScore = score;
            highScoreDisplay.textContent = highScore;
            localStorage.setItem("snakeHighScore", highScore);
        }


        clearInterval(timerId);
        intervalTime = Math.max(50, intervalTime * speedMultiplier);
        timerId = setInterval(move, intervalTime);
    }

    drawSnake();
}


function generateApple() {
    do {
        appleIndex = Math.floor(Math.random() * squares.length);
    } while (squares[appleIndex].classList.contains("snake"));
    squares[appleIndex].classList.add("apple");
}


function changeDirection(newDir) {
    if (isPaused) return;
    if (newDir === "RIGHT" && direction !== -1) direction = 1;
    else if (newDir === "UP" && direction !== width) direction = -width;
    else if (newDir === "LEFT" && direction !== 1) direction = -1;
    else if (newDir === "DOWN" && direction !== -width) direction = width;
}

function control(e) {
    if (e.key === "ArrowRight") changeDirection("RIGHT");
    else if (e.key === "ArrowUp") changeDirection("UP");
    else if (e.key === "ArrowLeft") changeDirection("LEFT");
    else if (e.key === "ArrowDown") changeDirection("DOWN");
}


document.addEventListener("keydown", control);
startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", togglePause);

document.getElementById("up").addEventListener("click", () => changeDirection("UP"));
document.getElementById("down").addEventListener("click", () => changeDirection("DOWN"));
document.getElementById("left").addEventListener("click", () => changeDirection("LEFT"));
document.getElementById("right").addEventListener("click", () => changeDirection("RIGHT"));
