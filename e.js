

// Canvas
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Basic settings
const box = 25;
let snake = [{ x: 9 * box, y: 10 * box }];
let direction = null;
let score = 0;
let timer = null;        
let timerStarted = false; 

// Apples & bonus fruit
let apple = randFruit();
let bonus = null;

// Timers & speed modes
let time = 0;
let speedMap = { slow: 250, normal: 150, fast: 90 };
let currentMode = "normal";
let speed = speedMap[currentMode];

// Sounds
const eatSound = new Audio("sounds/eat.mp3");
const bonusSound = new Audio("sounds/bonus.mp3");
const gameOverSound = new Audio("sounds/gameover.mp3");

// UI elements
const scoreDisplay = document.getElementById("score");
const timerDisplay = document.getElementById("timer");
const modeSelect = document.getElementById("speedMode");
const modeName = document.getElementById("modeName");
const highScoreDisplay = document.getElementById("highScore");

// Retrieve saved highscores
let highscores = JSON.parse(localStorage.getItem("snakeHighscores")) || { slow:0, normal:0, fast:0 };
updateHighScoreDisplay();


// Controls
document.addEventListener("keydown", e => {
  // Start timer only once, on first move
  if (!timerStarted && ["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)) {
    timerStarted = true;
    timer = setInterval(() => {
      time++;
      timerDisplay.textContent = time;
    }, 1000);
  }

  // Change direction
  if (e.key === "ArrowLeft" && direction !== "RIGHT") direction = "LEFT";
  if (e.key === "ArrowUp" && direction !== "DOWN") direction = "UP";
  if (e.key === "ArrowRight" && direction !== "LEFT") direction = "RIGHT";
  if (e.key === "ArrowDown" && direction !== "UP") direction = "DOWN";
});


document.getElementById("restartBtn").onclick = () => location.reload();
modeSelect.onchange = changeMode;

// Bonus fruit every 10s, disappears after 5s
setInterval(() => {
  if (!bonus) {
    bonus = randFruit();
    setTimeout(() => (bonus = null), 5000);
  }
}, 10000);

function changeMode() {
  currentMode = modeSelect.value;
  modeName.textContent = currentMode.charAt(0).toUpperCase() + currentMode.slice(1);
  speed = speedMap[currentMode];
  updateHighScoreDisplay();
  restartGame();
}

function randFruit() {
  return { x: Math.floor(Math.random()*20)*box, y: Math.floor(Math.random()*20)*box };
}

function collision(head, arr) {
  return arr.some(s => s.x === head.x && s.y === head.y);
}

function drawGame() {
  ctx.fillStyle = "#dcedc8";
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // apple
  ctx.fillStyle = "#f44336";
  ctx.beginPath();
  ctx.arc(apple.x+box/2, apple.y+box/2, box/2-2, 0, 2*Math.PI);
  ctx.fill();

  // bonus
  if (bonus) {
    ctx.fillStyle = "#ffeb3b";
    ctx.beginPath();
    ctx.arc(bonus.x+box/2, bonus.y+box/2, box/2-2, 0, 2*Math.PI);
    ctx.fill();
  }

  // snake
  snake.forEach((s,i)=>{
    ctx.fillStyle = i===0?"#388e3c":"#66bb6a";
    ctx.fillRect(s.x,s.y,box,box);
    ctx.strokeStyle="#2e7d32";
    ctx.strokeRect(s.x,s.y,box,box);
  });

  // movement
  let x=snake[0].x, y=snake[0].y;
  if(direction==="LEFT")x-=box;
  if(direction==="UP")y-=box;
  if(direction==="RIGHT")x+=box;
  if(direction==="DOWN")y+=box;

  // eat apple
  if(x===apple.x && y===apple.y){
    eatSound.play();
    score++;
    apple=randFruit();
  }
  // eat bonus
  else if(bonus && x===bonus.x && y===bonus.y){
    bonusSound.play();
    score+=3;
    bonus=null;
  } else snake.pop();

  scoreDisplay.textContent = score;

  let newHead={x,y};

  // collisions
  if(x<0||y<0||x>=canvas.width||y>=canvas.height||collision(newHead,snake)){
    clearInterval(game);
    clearInterval(timer);
    gameOverSound.play();
    saveHighScore();
    setTimeout(()=>alert(`💀 Game Over!\nScore: ${score}\nTime: ${time}s`),200);
    return;
  }

  snake.unshift(newHead);
}

// record high score
function saveHighScore(){
  if(score>highscores[currentMode]){
    highscores[currentMode]=score;
    localStorage.setItem("snakeHighscores", JSON.stringify(highscores));
    updateHighScoreDisplay();
  }
}

function updateHighScoreDisplay(){
  highScoreDisplay.textContent = highscores[currentMode]||0;
}

function restartGame(){
  clearInterval(game);
  clearInterval(timer);
  snake=[{x:9*box,y:10*box}];
  direction=null;
  score=0;
  time=0;
  timerDisplay.textContent="0";
  scoreDisplay.textContent="0";
  timer=setInterval(()=>{time++;timerDisplay.textContent=time;},1000);
  game=setInterval(drawGame,speed);
}

// start loop
let game=setInterval(drawGame,speed);
