const choices = ["rock", "paper", "scissors"];
const emoji = {
  rock: "✊",
  paper: "✋",
  scissors: "✌️",
};

const arena = document.querySelector(".arena");
const playerHand = document.querySelector("#player-hand");
const computerHand = document.querySelector("#computer-hand");
const playerScoreDisplay = document.querySelector("#player-score");
const computerScoreDisplay = document.querySelector("#computer-score");
const resultDisplay = document.querySelector("#result");
const roundDisplay = document.querySelector("#round-count");
const choiceButtons = document.querySelectorAll(".choice");
const resetButton = document.querySelector("#reset-button");
const cameraButton = document.querySelector("#camera-button");
const cameraStatus = document.querySelector("#camera-status");
const cameraPreview = document.querySelector("#camera-preview");
const cameraVideo = document.querySelector("#camera-video");

let playerScore = 0;
let computerScore = 0;
let round = 1;
let roundTimer;
let cameraStream;

function playRound(playerChoice) {
  if (choiceButtons[0].disabled) return;

  const computerChoice = choices[Math.floor(Math.random() * choices.length)];
  choiceButtons.forEach((button) => {
    button.disabled = true;
  });
  resultDisplay.className = "result";
  resultDisplay.textContent = "Rock... Paper... Scissors!";
  playerHand.textContent = "✊";
  computerHand.textContent = "✊";
  arena.classList.remove("playing");
  void arena.offsetWidth;
  arena.classList.add("playing");

  roundTimer = window.setTimeout(() => {
    playerHand.textContent = emoji[playerChoice];
    computerHand.textContent = emoji[computerChoice];
    showResult(playerChoice, computerChoice);
    round += 1;
    roundDisplay.textContent = `ROUND ${round}`;
    arena.classList.remove("playing");
    choiceButtons.forEach((button) => {
      button.disabled = false;
    });
  }, 700);
}

function showResult(playerChoice, computerChoice) {
  if (playerChoice === computerChoice) {
    resultDisplay.textContent = "It's a draw!";
    resultDisplay.classList.add("draw");
    return;
  }

  const playerWins =
    (playerChoice === "rock" && computerChoice === "scissors") ||
    (playerChoice === "paper" && computerChoice === "rock") ||
    (playerChoice === "scissors" && computerChoice === "paper");

  if (playerWins) {
    playerScore += 1;
    playerScoreDisplay.textContent = playerScore;
    resultDisplay.textContent = "You win this round!";
    resultDisplay.classList.add("win");
  } else {
    computerScore += 1;
    computerScoreDisplay.textContent = computerScore;
    resultDisplay.textContent = "Computer wins this round!";
    resultDisplay.classList.add("lose");
  }
}

function resetGame() {
  window.clearTimeout(roundTimer);
  playerScore = 0;
  computerScore = 0;
  round = 1;
  playerScoreDisplay.textContent = "0";
  computerScoreDisplay.textContent = "0";
  roundDisplay.textContent = "ROUND 1";
  resultDisplay.textContent = "Choose your move to start!";
  resultDisplay.className = "result";
  playerHand.textContent = "✊";
  computerHand.textContent = "✊";
  arena.classList.remove("playing");
  choiceButtons.forEach((button) => {
    button.disabled = false;
  });
}

async function toggleCamera() {
  if (cameraStream) {
    stopCamera();
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    cameraStatus.textContent = "Camera access is not available in this browser. Try a current browser over HTTPS or localhost.";
    return;
  }

  cameraButton.disabled = true;
  cameraStatus.textContent = "Waiting for camera permission...";

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: "user" },
    });
    cameraVideo.srcObject = cameraStream;
    cameraPreview.hidden = false;
    cameraButton.textContent = "Turn camera off";
    cameraButton.setAttribute("aria-pressed", "true");
    cameraStatus.textContent = "Camera is on. Your video stays in this browser.";
  } catch (error) {
    const messages = {
      NotAllowedError: "Camera permission was denied. Allow camera access in your browser settings and try again.",
      NotFoundError: "No camera was found on this device.",
      NotReadableError: "The camera is already in use by another app.",
    };
    cameraStatus.textContent = messages[error.name] || `Could not start the camera: ${error.message}`;
  } finally {
    cameraButton.disabled = false;
  }
}

function stopCamera() {
  cameraStream.getTracks().forEach((track) => track.stop());
  cameraStream = null;
  cameraVideo.srcObject = null;
  cameraPreview.hidden = true;
  cameraButton.textContent = "Turn camera on";
  cameraButton.setAttribute("aria-pressed", "false");
  cameraStatus.textContent = "Camera is off. Your camera is only used for this local preview.";
}

choiceButtons.forEach((button) => {
  button.addEventListener("click", () => playRound(button.dataset.choice));
});

resetButton.addEventListener("click", resetGame);
cameraButton.addEventListener("click", toggleCamera);
