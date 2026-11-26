"use strict";

const boardElement = document.querySelector("#board");
const rollButton = document.querySelector("#roll-button");
const resetButton = document.querySelector("#reset-button");
const diceElement = document.querySelector("#dice");
const statusElement = document.querySelector("#status");
const playerCards = [
  document.querySelector("#player-card-0"),
  document.querySelector("#player-card-1"),
];
const playerPositionLabels = [
  document.querySelector("#player-position-0"),
  document.querySelector("#player-position-1"),
];

const ladders = new Map([
  [4, 14],
  [9, 31],
  [20, 38],
  [28, 84],
  [40, 59],
  [51, 67],
  [63, 81],
  [71, 91],
]);
const snakes = new Map([
  [17, 7],
  [54, 34],
  [62, 19],
  [64, 60],
  [87, 24],
  [93, 73],
  [95, 75],
  [99, 78],
]);
const playerColors = ["coral", "blue"];
const positions = [0, 0];
let currentPlayer = 0;
let gameOver = false;

function getSquareNumber(row, column) {
  const rowsFromBottom = 9 - row;
  const firstNumber = rowsFromBottom * 10 + 1;
  return firstNumber + (rowsFromBottom % 2 === 0 ? column : 9 - column);
}

function getSquareType(number) {
  if (ladders.has(number)) {
    return "ladder";
  }
  if (snakes.has(number)) {
    return "snake";
  }
  return "normal";
}

function renderBoard() {
  const fragment = document.createDocumentFragment();

  for (let row = 0; row < 10; row += 1) {
    for (let column = 0; column < 10; column += 1) {
      const number = getSquareNumber(row, column);
      const type = getSquareType(number);
      const square = document.createElement("div");
      square.className = `square square--${(row + column) % 2 === 0 ? "light" : "dark"}`;
      square.setAttribute("role", "gridcell");
      square.setAttribute("aria-rowindex", String(row + 1));
      square.setAttribute("aria-colindex", String(column + 1));
      square.dataset.square = String(number);

      if (type !== "normal") {
        square.classList.add(`square--${type}`);
      }

      const destination = type === "ladder" ? ladders.get(number) : snakes.get(number);
      const specialDescription =
        type === "ladder"
          ? `, ladder to ${destination}`
          : type === "snake"
            ? `, snake to ${destination}`
            : "";
      square.setAttribute("aria-label", `Square ${number}${specialDescription}`);

      const numberLabel = document.createElement("span");
      numberLabel.className = "square-number";
      numberLabel.textContent = String(number);
      square.append(numberLabel);

      if (type !== "normal") {
        const symbol = document.createElement("span");
        symbol.className = "square-symbol";
        symbol.textContent = `${type === "ladder" ? "↗" : "↘"}${destination}`;
        symbol.setAttribute("aria-hidden", "true");
        square.append(symbol);
      }

      const tokens = document.createElement("div");
      tokens.className = "player-tokens";
      tokens.setAttribute("aria-hidden", "true");

      positions.forEach((position, playerIndex) => {
        if (position === number) {
          const token = document.createElement("span");
          token.className = `board-token board-token--${playerColors[playerIndex]}`;
          token.textContent = String(playerIndex + 1);
          tokens.append(token);
        }
      });

      square.append(tokens);
      fragment.append(square);
    }
  }

  boardElement.replaceChildren(fragment);
}

function renderPlayers() {
  positions.forEach((position, index) => {
    playerCards[index].classList.toggle("is-active", index === currentPlayer && !gameOver);
    playerPositionLabels[index].textContent = position === 0 ? "Start" : `Square ${position}`;
  });
}

function rollDice() {
  if (gameOver) {
    return;
  }

  const roll = Math.floor(Math.random() * 6) + 1;
  const playerName = `Player ${currentPlayer + 1}`;
  const currentPosition = positions[currentPlayer];
  const proposedPosition = currentPosition + roll;
  diceElement.textContent = String(roll);
  diceElement.setAttribute("aria-label", `Dice shows ${roll}`);

  if (proposedPosition > 100) {
    statusElement.textContent = `${playerName} rolled ${roll}. An exact roll is needed for 100, so stay on ${currentPosition}.`;
  } else {
    positions[currentPlayer] = proposedPosition;

    if (ladders.has(proposedPosition)) {
      positions[currentPlayer] = ladders.get(proposedPosition);
      statusElement.textContent = `${playerName} rolled ${roll} and climbed the ladder from ${proposedPosition} to ${positions[currentPlayer]}.`;
    } else if (snakes.has(proposedPosition)) {
      positions[currentPlayer] = snakes.get(proposedPosition);
      statusElement.textContent = `${playerName} rolled ${roll} and slid down the snake from ${proposedPosition} to ${positions[currentPlayer]}.`;
    } else {
      statusElement.textContent = `${playerName} rolled ${roll} and moved to square ${proposedPosition}.`;
    }

    if (positions[currentPlayer] === 100) {
      gameOver = true;
      statusElement.textContent = `${playerName} reached 100 and wins! Start a new game to play again.`;
      rollButton.disabled = true;
    }
  }

  if (!gameOver) {
    currentPlayer = (currentPlayer + 1) % positions.length;
    statusElement.textContent += ` Player ${currentPlayer + 1}'s turn.`;
  }

  renderPlayers();
  renderBoard();
}

function startNewGame() {
  positions[0] = 0;
  positions[1] = 0;
  currentPlayer = 0;
  gameOver = false;
  diceElement.textContent = "–";
  diceElement.setAttribute("aria-label", "Dice has not been rolled");
  statusElement.textContent = "Player 1 rolls first. Good luck!";
  rollButton.disabled = false;
  renderPlayers();
  renderBoard();
}

rollButton.addEventListener("click", rollDice);
resetButton.addEventListener("click", startNewGame);

renderPlayers();
renderBoard();
