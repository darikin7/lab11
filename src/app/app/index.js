// Елементи сторінки 
const rulesBtn = document.getElementById("rules-btn");
const closeBtn = document.getElementById("close-btn");
const rules = document.getElementById("rules");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// Налаштування
const WIN_SCORE = 25;                 // з якого рахунку показувати повідомлення
const WIN_MESSAGE = "ЗНУ найкращі!!!";
const SPEEDUP_EVERY = 10;             // кожні 10 влучань по блоках швидкість +1

const ball = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  size: 10,
  speed: 4,
  dx: 4,
  dy: -4,
};

const paddle = {
  x: canvas.width / 2 - 40,
  y: canvas.height - 20,
  w: 80,
  h: 10,
  speed: 8,
  dx: 0,
};

const brickInfo = {
  w: 70,
  h: 20,
  padding: 10,
  offsetX: 45,
  offsetY: 60,
  visible: true,
  radius: 8,                          // заокруглення кутів блоків
};

const brickRowCount = 9;
const brickColumnCount = 5;

// Стан гри 
let score = 0;
let hits = 0;                         // загальна кількість влучань (не скидається при програші)
const bricks = [];

for (let i = 0; i < brickRowCount; i++) {
  bricks[i] = [];
  for (let j = 0; j < brickColumnCount; j++) {
    const x = i * (brickInfo.w + brickInfo.padding) + brickInfo.offsetX;
    const y = j * (brickInfo.h + brickInfo.padding) + brickInfo.offsetY;
    bricks[i][j] = { x, y, ...brickInfo };
  }
}

// Малювання 
function drawScore() {
  ctx.font = "20px Arial";
  ctx.fillStyle = "#0095dd";
  ctx.textAlign = "right";
  const text = score >= WIN_SCORE ? WIN_MESSAGE : `Score: ${score}`;
  ctx.fillText(text, canvas.width - 10, 30);
}

function drawBall() {
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.size, 0, Math.PI * 2);
  ctx.fillStyle = "#0095dd";
  ctx.fill();
  ctx.closePath();
}

function drawPaddle() {
  ctx.beginPath();
  ctx.rect(paddle.x, paddle.y, paddle.w, paddle.h);
  ctx.fillStyle = "#0095dd";
  ctx.fill();
  ctx.closePath();
}

function drawBrick(brick) {
  ctx.beginPath();
  ctx.roundRect(brick.x, brick.y, brick.w, brick.h, brick.radius);
  ctx.fillStyle = "#0095dd";
  ctx.fill();
  ctx.closePath();
}

function drawBricks() {
  bricks.forEach(column => {
    column.forEach(brick => {
      if (brick.visible) drawBrick(brick);
    });
  });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawScore();
  drawBall();
  drawPaddle();
  drawBricks();
}

// ===== Логіка =====
function movePaddle() {
  paddle.x += paddle.dx;

  // Межі стіни
  if (paddle.x + paddle.w > canvas.width) {
    paddle.x = canvas.width - paddle.w;
  }
  if (paddle.x < 0) {
    paddle.x = 0;
  }
}

function showAllBricks() {
  bricks.forEach(column => {
    column.forEach(brick => (brick.visible = true));
  });
}

function speedUp() {
  ball.speed++;
  // Зберігаємо напрямок, змінюємо тільки швидкість
  ball.dx = Math.sign(ball.dx) * ball.speed;
  ball.dy = Math.sign(ball.dy) * ball.speed;
}

function increaseScore() {
  score++;
  hits++;

  if (hits % SPEEDUP_EVERY === 0) {
    speedUp();
  }

  if (score % (brickRowCount * brickRowCount) === 0) {
    showAllBricks();
  }
}

function checkBrickCollisions() {
  bricks.forEach(column => {
    column.forEach(brick => {
      if (!brick.visible) return;

      if (
        ball.x - ball.size > brick.x &&
        ball.x + ball.size < brick.x + brick.w &&
        ball.y + ball.size > brick.y &&
        ball.y - ball.size < brick.y + brick.h
      ) {
        ball.dy *= -1;
        brick.visible = false;
        increaseScore();
      }
    });
  });
}

// Повернути м'яч і швидкість у початковий стан
function resetBall() {
  ball.x = canvas.width / 2;
  ball.y = canvas.height / 2;
  ball.speed = 4;
  ball.dx = 4;
  ball.dy = -4;
}

function moveBall() {
  ball.x += ball.dx;
  ball.y += ball.dy;

  // Стіни (праворуч/ліворуч)
  if (ball.x + ball.size > canvas.width || ball.x - ball.size < 0) {
    ball.dx *= -1;
  }

  // Стіни (зверху/знизу)
  // if (ball.y + ball.size > canvas.height || ball.y - ball.size < 0) {
  if (ball.y - ball.size < 0) {
    ball.dy *= -1;
  }

  // Платформа
  if (
    ball.x - ball.size > paddle.x &&
    ball.x + ball.size < paddle.x + paddle.w &&
    ball.y + ball.size > paddle.y
  ) {
    ball.dy = -ball.speed;
  }

  checkBrickCollisions();

  // Програш: м'яч упав вниз
  if (ball.y - ball.size > canvas.height) {
    loseGame();
  }
}

function loseGame() {
    showAllBricks();
    score = 0;
    hits = 0;
    resetBall();
}

// Клавіатура 
function keyDown(e) {
  if (e.key === "Right" || e.key === "ArrowRight") {
    paddle.dx = paddle.speed;
  } else if (e.key === "Left" || e.key === "ArrowLeft") {
    paddle.dx = -paddle.speed;
  }
}

function keyUp(e) {
  if (
    e.key === "Right" ||
    e.key === "ArrowRight" ||
    e.key === "Left" ||
    e.key === "ArrowLeft"
  ) {
    paddle.dx = 0;
  }
}

document.addEventListener("keydown", keyDown);
document.addEventListener("keyup", keyUp);

// Кнопки правил 
rulesBtn.addEventListener("click", () => rules.classList.add("show"));
closeBtn.addEventListener("click", () => rules.classList.remove("show"));

// Ігровий цикл 
function update() {
  movePaddle();
  moveBall();
  draw();
  requestAnimationFrame(update);
}

update(); // запуск (один раз)