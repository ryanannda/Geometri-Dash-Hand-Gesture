const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const GROUND_OFFSET = 120;
const PLAYER_SIZE = 32;

let running = true;
let isGameOver = false;
let score = 0;
let speed = 4.5;

const player = {
  x: 140,
  y: 0,
  size: PLAYER_SIZE,
  vy: 0,
  gravity: 0.8,
  jumpForce: -19,
  grounded: false,
};

let obstacles = [];

/* Game Loop */
function getRightmostObstacleX() {
  if (obstacles.length === 0) return 0;
  return Math.max(...obstacles.map((o) => o.x));
}

function update() {
  if (!running) return;

  score += 0.08;
  const groundY = canvas.height - GROUND_OFFSET;

  player.vy += player.gravity;
  player.y += player.vy;

  if (player.y >= groundY - player.size) {
    player.y = groundY - player.size;
    player.vy = 0;
    player.grounded = true;
  }

  /* SPAWN OBSTACLEEEE */
  const maxObstacles = Math.min(6, 1 + Math.floor(score / 20));

  const rightmostX = getRightmostObstacleX();
  const minGapHard = 180;
  const minGapSoft = 260;
  const landingBuffer = player.size * 2.5;
  const distanceFromPlayer = canvas.width - player.x;

  const gapFromLast =
    obstacles.length === 0 ? Infinity : canvas.width - rightmostX;

  const canSpawn =
    obstacles.length < maxObstacles &&
    gapFromLast > minGapHard &&
    (gapFromLast > minGapSoft || distanceFromPlayer > landingBuffer);

  if (canSpawn && Math.random() < 0.015) {
    obstacles.push({
      x: canvas.width,
      w: 30,
      h: 40,
    });
  }

  obstacles.forEach((o) => (o.x -= speed));
  obstacles = obstacles.filter((o) => o.x + o.w > 0);

  for (let o of obstacles) {
    if (
      player.x < o.x + o.w &&
      player.x + player.size > o.x &&
      player.y + player.size > groundY - o.h
    ) {
      gameOver();
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const groundY = canvas.height - GROUND_OFFSET;

  /* GROUND */
  ctx.fillStyle = "#00f6ff";
  ctx.fillRect(0, groundY, canvas.width, 4);

  /* PLAYER */
  ctx.fillStyle = "#00f6ff";
  ctx.fillRect(player.x, player.y, player.size, player.size);

  /* OBSTACLES */
  ctx.fillStyle = "#ff0066";
  obstacles.forEach((o) => {
    ctx.fillRect(o.x, groundY - o.h, o.w, o.h);
  });

  document.getElementById("score").innerText = "Score: " + Math.floor(score);
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

let canJump = true;

function jump() {
  if (player.grounded && canJump) {
    player.vy = player.jumpForce;
    player.grounded = false;
    canJump = false;
  }
}

/* GAME OVER */
function gameOver() {
  running = false;
  isGameOver = true;

  document.getElementById("finalScore").innerText =
    "Score: " + Math.floor(score);
  document.getElementById("gameOver").style.display = "flex";
}

function restartGame() {
  running = true;
  isGameOver = false;

  score = 0;
  obstacles = [];
  player.y = 0;
  player.vy = 0;

  document.getElementById("gameOver").style.display = "none";
}

/* TRACK YOUR HAND (IF U DONT HAVE HAND DONT TRY TS) */
const video = document.getElementById("webcam");
const overlay = document.getElementById("overlay");
const octx = overlay.getContext("2d");
const statusText = document.getElementById("handStatus");

let handState = "UNKNOWN";

const hands = new Hands({
  locateFile: (f) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}`,
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.7,
});

let fingerStatus = {
  thumb: false,
  index: false,
  middle: false,
  ring: false,
  pinky: false,
};

hands.onResults((res) => {
  octx.clearRect(0, 0, overlay.width, overlay.height);

  if (!res.multiHandLandmarks || res.multiHandLandmarks.length === 0) {
    statusText.innerText = "Hand Status: NOT DETECTED";
    return;
  }

  const lm = res.multiHandLandmarks[0];

  lm.forEach((p) => {
    octx.beginPath();
    octx.arc(p.x * overlay.width, p.y * overlay.height, 3, 0, Math.PI * 2);
    octx.fillStyle = "#ff0400ff";
    octx.fill();
  });

  fingerStatus.thumb = lm[4].x > lm[3].x;

  fingerStatus.index = lm[8].y < lm[6].y;
  fingerStatus.middle = lm[12].y < lm[10].y;
  fingerStatus.ring = lm[16].y < lm[14].y;
  fingerStatus.pinky = lm[20].y < lm[18].y;

  const openFingerCount =
    fingerStatus.index +
    fingerStatus.middle +
    fingerStatus.ring +
    fingerStatus.pinky;

  const jumpGesture = openFingerCount >= 3;
  const thumbUpGesture =
    fingerStatus.thumb &&
    !fingerStatus.index &&
    !fingerStatus.middle &&
    !fingerStatus.ring &&
    !fingerStatus.pinky;

  if (jumpGesture) {
    statusText.innerText = "Gesture: JUMP (Open Hand)";

    if (!isGameOver && handState !== "JUMP") {
      jump();
      handState = "JUMP";
    }
  } else if (thumbUpGesture) {
    statusText.innerText = "Gesture: 👍 THUMB UP";

    if (isGameOver && handState !== "RESTART") {
      restartGame();
      handState = "RESTART";
    }
  } else {
    statusText.innerText = `
Thumb: ${fingerStatus.thumb ? "OPEN" : "CLOSED"}
Index: ${fingerStatus.index ? "OPEN" : "CLOSED"}
Middle: ${fingerStatus.middle ? "OPEN" : "CLOSED"}
Ring: ${fingerStatus.ring ? "OPEN" : "CLOSED"}
Pinky: ${fingerStatus.pinky ? "OPEN" : "CLOSED"}
`;

    handState = "NEUTRAL";
    canJump = true;
  }
});

/* U Need Camera btw, so this is the code for webcam (u can use any webcam btw) */
async function startCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: 640, height: 480 },
  });

  video.srcObject = stream;
  await video.play();
  await hands.initialize();

  async function detect() {
    if (video.readyState === 4) {
      await hands.send({ image: video });
    }
    requestAnimationFrame(detect);
  }

  detect();
}

startCamera();
loop();
