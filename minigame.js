class Minesweeper {
  constructor(rows = 8, cols = 8, mines = 10) {
    this.rows = rows;
    this.cols = cols;
    this.totalMines = mines;
    this.board = [];
    this.revealed = [];
    this.flagged = [];
    this.gameOver = false;
    this.won = false;
    this.startTime = null;
    this.timerInterval = null;
    this.firstClick = true;
    this.cellsRevealed = 0;

    this.init();
  }

  init() {
    this.board = Array(this.rows)
      .fill(null)
      .map(() => Array(this.cols).fill(0));
    this.revealed = Array(this.rows)
      .fill(null)
      .map(() => Array(this.cols).fill(false));
    this.flagged = Array(this.rows)
      .fill(null)
      .map(() => Array(this.cols).fill(false));
    this.gameOver = false;
    this.won = false;
    this.firstClick = true;
    this.cellsRevealed = 0;
  }

  placeMines(excludeRow, excludeCol) {
    let placed = 0;
    while (placed < this.totalMines) {
      const row = Math.floor(Math.random() * this.rows);
      const col = Math.floor(Math.random() * this.cols);

      if (
        this.board[row][col] !== "M" &&
        !(row === excludeRow && col === excludeCol)
      ) {
        this.board[row][col] = "M";
        placed++;
      }
    }

    this.calculateNumbers();
  }

  calculateNumbers() {
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        if (this.board[row][col] !== "M") {
          let count = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = row + dr;
              const nc = col + dc;
              if (
                nr >= 0 &&
                nr < this.rows &&
                nc >= 0 &&
                nc < this.cols &&
                this.board[nr][nc] === "M"
              ) {
                count++;
              }
            }
          }
          this.board[row][col] = count;
        }
      }
    }
  }

  reveal(row, col) {
    if (
      row < 0 ||
      row >= this.rows ||
      col < 0 ||
      col >= this.cols ||
      this.revealed[row][col] ||
      this.flagged[row][col]
    ) {
      return;
    }

    this.revealed[row][col] = true;
    this.cellsRevealed++;

    if (this.board[row][col] === "M") {
      this.gameOver = true;
      return;
    }

    if (this.board[row][col] === 0) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          this.reveal(row + dr, col + dc);
        }
      }
    }
  }

  toggleFlag(row, col) {
    if (!this.revealed[row][col]) {
      this.flagged[row][col] = !this.flagged[row][col];
    }
  }

  checkWin() {
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        if (this.board[row][col] !== "M" && !this.revealed[row][col]) {
          return false;
        }
      }
    }
    return true;
  }

  getProgressPercentage() {
    const totalNonMines = this.rows * this.cols - this.totalMines;
    return Math.floor((this.cellsRevealed / totalNonMines) * 100);
  }
}

class MinesweeperUI {
  constructor() {
    this.game = null;
    this.boardElement = document.getElementById("game-board");
    this.resetBtn = document.getElementById("reset-btn");
    this.minesCountEl = document.getElementById("mines-count");
    this.timerEl = document.getElementById("timer");
    this.statusEl = document.getElementById("status");

    this.sections = [
      "awareness-intro",
      "awareness-types",
      "awareness-impact",
      "awareness-prevention",
      "awareness-solutions"
    ];
    this.currentSection = 0;

    this.resetBtn.addEventListener("click", () => this.newGame());
    this.showAwarenessSection(0);
    this.newGame();
  }

  showAwarenessSection(index) {
    document.querySelectorAll(".awareness-section").forEach(section => {
      section.classList.remove("active");
    });
    
    if (this.sections[index]) {
      const section = document.getElementById(this.sections[index]);
      if (section) {
        section.classList.add("active");
      }
    }
    this.currentSection = index;
  }

  updateAwarenessContent() {
    const progress = this.game.getProgressPercentage();
    let newIndex = 0;

    if (progress >= 80) {
      newIndex = 4;
    } else if (progress >= 60) {
      newIndex = 3;
    } else if (progress >= 40) {
      newIndex = 2;
    } else if (progress >= 20) {
      newIndex = 1;
    }

    if (newIndex !== this.currentSection) {
      this.showAwarenessSection(newIndex);
    }
  }

  newGame() {
    if (this.game && this.game.timerInterval) {
      clearInterval(this.game.timerInterval);
    }

    this.game = new Minesweeper(8, 8, 10);
    this.minesCountEl.textContent = this.game.totalMines;
    this.timerEl.textContent = "0:00";
    this.statusEl.textContent = "Ready";
    this.statusEl.style.color = "";
    this.showAwarenessSection(0);

    this.render();
  }

  handleCellClick(row, col, event) {
    if (this.game.gameOver || this.game.won) return;

    if (this.game.firstClick) {
      this.game.placeMines(row, col);
      this.game.firstClick = false;
      this.startTimer();
      this.statusEl.textContent = "Playing";
      this.statusEl.style.color = "#ffd700";
    }

    if (event.button === 2 || event.ctrlKey) {
      this.game.toggleFlag(row, col);
    } else {
      this.game.reveal(row, col);

      if (this.game.gameOver) {
        this.endGame(false);
        return;
      }

      this.updateAwarenessContent();

      if (this.game.checkWin()) {
        this.endGame(true);
        return;
      }
    }

    this.render();
  }

  startTimer() {
    this.game.startTime = Date.now();
    this.game.timerInterval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - this.game.startTime) / 1000);
      const minutes = Math.floor(elapsed / 60);
      const seconds = elapsed % 60;
      this.timerEl.textContent = `${minutes}:${seconds.toString().padStart(2, "0")}`;
    }, 100);
  }

  endGame(won) {
    if (this.game.timerInterval) {
      clearInterval(this.game.timerInterval);
    }

    this.game.won = won;

    if (won) {
      this.statusEl.textContent = "Won! 🎉";
      this.statusEl.style.color = "#00ff00";
      this.showAwarenessSection(4);
      this.revealAllMines();
    } else {
      this.statusEl.textContent = "Game Over 💣";
      this.statusEl.style.color = "#ff0000";
      this.revealAllMines();
    }

    this.render();
  }

  revealAllMines() {
    for (let row = 0; row < this.game.rows; row++) {
      for (let col = 0; col < this.game.cols; col++) {
        if (this.game.board[row][col] === "M") {
          this.game.revealed[row][col] = true;
        }
      }
    }
  }

  render() {
    this.boardElement.innerHTML = "";

    for (let row = 0; row < this.game.rows; row++) {
      for (let col = 0; col < this.game.cols; col++) {
        const cell = document.createElement("div");
        cell.className = "cell";

        if (this.game.revealed[row][col]) {
          cell.classList.add("revealed");
          const content = this.game.board[row][col];

          if (content === "M") {
            cell.classList.add("mine");
            cell.textContent = "💣";
          } else if (content > 0) {
            cell.classList.add(`number-${content}`);
            cell.textContent = content;
          } else {
            cell.classList.add("empty");
          }
        } else if (this.game.flagged[row][col]) {
          cell.classList.add("flagged");
          cell.textContent = "🚩";
        }

        cell.addEventListener("click", (e) => this.handleCellClick(row, col, e));
        cell.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          this.handleCellClick(row, col, { button: 2 });
        });

        this.boardElement.appendChild(cell);
      }
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new MinesweeperUI();
});
