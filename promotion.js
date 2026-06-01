export class PromotionDialog {
  constructor(container = document.body, boardContainer = null, board = null) {
    this.container = container;
    this.dialog = document.createElement("div");
    this.dialog.className = "promotion-dialog";
    this.dialog.style.display = "none";
    this.container.appendChild(this.dialog);
    this.boardContainer = boardContainer;
    this.board = board;
  }

  show(color, callback) {
    this.board.set({ viewOnly: true });
    this.dialog.innerHTML = ""; // clear existing buttons
    const pieces = [
      { type: "q", label: "Queen" },
      { type: "r", label: "Rook" },
      { type: "b", label: "Bishop" },
      { type: "n", label: "Knight" },
    ];
    const boardBox = this.boardContainer.getBoundingClientRect();
    this.dialog.style.position = "absolute";
    this.dialog.style.left = `${boardBox.left + boardBox.width / 2}px`;
    this.dialog.style.top = `${boardBox.top + boardBox.height / 2}px`;
    this.dialog.style.transform = "translate(-50%, -50%)";

    pieces.forEach(({ type, label }) => {
      const btn = document.createElement("button");
      btn.textContent = label;
      btn.onclick = () => {
        this.hide();
        callback(type);
      };

      this.dialog.appendChild(btn);
    });

    this.dialog.style.display = "flex";
    this.dialog.classList.add("show");
  }

  hide() {
    this.dialog.classList.remove("show");
    setTimeout(() => {
      this.dialog.style.display = "none";
      this.board.set({ viewOnly: false });
    }, 300); // Wait for transition to finish
  }
}
