import { Chess } from "./js/vendor/chess.js";
import { Chessground } from "./js/vendor/chessground.min.js";
import { checkEmpassant, getLegalMoves, checkPromotion } from "./utils.js";
import { PromotionDialog } from "./promotion.js";
import {
  loadPuzzles,
  getRandomPuzzle,
  getPuzzleById,
  parseMoves,
} from "./puzzles.js";

// DOM Elements
const container = document.querySelector("div.chess-container");
const puzzleInfo = document.getElementById("puzzle-info");
const moveIndicator = document.getElementById("move-indicator");
const feedbackMessage = document.getElementById("feedback-message");
const puzzleIdInput = document.getElementById("puzzle-id-input");
const goToBtn = document.getElementById("go-to-puzzle");
const nextBtn = document.getElementById("next-puzzle");
const retryBtn = document.getElementById("retry-puzzle");
const automoveToggle = document.getElementById("automove-toggle");
const typeBtns = document.querySelectorAll(".type-filter-btn");

// Application State
let game = new Chess();
let cboard = null;
let puzzles = [];
let currentPuzzle = null;
let puzzleMoves = [];
let moveIndex = 0;
let filterType = "all";
let isSolved = false;

const toColor = (chess) => (chess.turn() === "w" ? "white" : "black");

// Helper Functions
function setFeedback(message, type = "info") {
  feedbackMessage.textContent = message;
  feedbackMessage.className =
    "mt-4 text-center h-8 font-bold transition-all duration-300 ";

  if (type === "success") feedbackMessage.classList.add("text-green-600");
  else if (type === "error") feedbackMessage.classList.add("text-red-600");
  else feedbackMessage.classList.add("text-slate-600");
}

function updateMoveIndicator() {
  const turn = game.turn() === "w" ? "White" : "Black";
  moveIndicator.textContent = `${turn} to move`;
  moveIndicator.className = `text-sm font-semibold px-3 py-1 rounded-full uppercase ${
    game.turn() === "w"
      ? "bg-white text-slate-800 border border-slate-300"
      : "bg-slate-800 text-white"
  }`;
}

function getPuzzleTypeName(type) {
  switch (type) {
    case 1:
      return "Mate in 1";
    case 2:
      return "Mate in 2";
    case 3:
      return "Mate in 3";
    default:
      return "Puzzle";
  }
}

// Core Logic
async function init() {
  puzzles = await loadPuzzles();

  updateFilterButtons();

  // URL and Hash Sync
  const handleUrlChange = () => {
    const hash = window.location.hash.substring(1);
    if (hash && !isNaN(hash)) {
      if (!currentPuzzle || currentPuzzle.id != hash) {
        loadPuzzleById(hash);
      }
    } else {
      nextPuzzle();
    }
  };

  handleUrlChange();

  window.addEventListener("hashchange", handleUrlChange);
}

function updateFilterButtons() {
  typeBtns.forEach((btn) => {
    if (btn.dataset.type === filterType) {
      btn.classList.remove("bg-slate-100", "text-slate-700");
      btn.classList.add("bg-blue-600", "text-white");
    } else {
      btn.classList.remove("bg-blue-600", "text-white");
      btn.classList.add("bg-slate-100", "text-slate-700");
    }
  });
}

function nextPuzzle() {
  const puzzle = getRandomPuzzle(puzzles, filterType);
  if (puzzle) {
    loadPuzzleData(puzzle);
  } else {
    setFeedback("No puzzles found for this type.", "error");
  }
}

function loadPuzzleById(id) {
  const puzzle = getPuzzleById(puzzles, id);
  if (puzzle) {
    loadPuzzleData(puzzle);
  } else {
    setFeedback(`Puzzle #${id} not found.`, "error");
    if (!currentPuzzle) nextPuzzle();
  }
}

function loadPuzzleData(puzzle) {
  currentPuzzle = puzzle;
  game.load(puzzle.fen);
  puzzleMoves = parseMoves(puzzle.moves);
  moveIndex = 0;
  isSolved = false;

  puzzleInfo.textContent = `Puzzle #${puzzle.id} - ${getPuzzleTypeName(puzzle.type)}`;
  puzzleIdInput.value = puzzle.id;
  setFeedback("Solve the puzzle!", "info");
  updateMoveIndicator();

  // Sync URL hash
  if (window.location.hash.substring(1) != puzzle.id) {
    history.replaceState(null, null, `#${puzzle.id}`);
  }

  const orientation = toColor(game);

  const config = {
    fen: puzzle.fen,
    orientation: orientation,
    turnColor: toColor(game),
    lastMove: null, // Clear last move highlight
    selected: null, // Clear selected piece
    highlight: { lastMove: false, check: true },
    movable: {
      free: false,
      color: orientation,
      dests: getLegalMoves(game),
    },
    check: game.inCheck(),
  };

  if (!cboard) {
    cboard = Chessground(container, config);
    cboard.set({
      movable: {
        events: { after: handleMove(cboard, game) },
      },
    });
  } else {
    cboard.set(config);
  }
}

function retryPuzzle() {
  if (currentPuzzle) {
    loadPuzzleData(currentPuzzle);
  }
}

function handleMove(cg, chess) {
  return (orig, dest) => {
    if (isSolved) return;

    const expectedMove = puzzleMoves[moveIndex];

    // Check if move matches origin and destination
    if (orig !== expectedMove.orig || dest !== expectedMove.dest) {
      handleIncorrectMove(cg, chess);
      return;
    }

    // Check if it's a promotion
    if (checkPromotion(orig, dest, chess)) {
      promotionDialog.show(chess.turn(), (piece) => {
        // If the expected move has a specific promotion piece, verify it
        if (expectedMove.promotion && piece !== expectedMove.promotion) {
          handleIncorrectMove(cg, chess);
          return;
        }

        // Standard Chess.js move validation
        const moves = chess.moves({ verbose: true });
        const isValid = moves.some(
          (m) => m.from === orig && m.to === dest && m.promotion === piece,
        );

        if (isValid) {
          setFeedback("Correct! Keep going...", "success");
          applyMove(cg, chess, orig, dest, piece);
        } else {
          console.error("Move reported as invalid by chess.js:", {
            from: orig,
            to: dest,
            promotion: piece,
          });
          handleIncorrectMove(cg, chess);
        }
      });
    } else {
      setFeedback("Correct! Keep going...", "success");
      applyMove(cg, chess, orig, dest);
    }
  };
}

function handleIncorrectMove(cg, chess) {
  setFeedback("Incorrect move! Try again.", "error");

  setTimeout(() => {
    cg.set({
      fen: chess.fen(),
      turnColor: toColor(chess),
      movable: {
        free: false,
        color: toColor(chess),
        dests: getLegalMoves(chess),
      },
    });
  }, 500);
}

function applyMove(cg, chess, orig, dest, promotion) {
  try {
    chess.move({ from: orig, to: dest, promotion: promotion });
    moveIndex++;

    cg.set({
      fen: chess.fen(),
      turnColor: toColor(chess),
      lastMove: [orig, dest], // Show highlight for the move
      movable: {
        free: false,
        color: toColor(chess),
        dests: getLegalMoves(chess),
      },
      check: chess.inCheck(),
    });

    if (moveIndex >= puzzleMoves.length) {
      puzzleSolved();
      return;
    }

    updateMoveIndicator();
    setTimeout(() => {
      try {
        const opponentMove = puzzleMoves[moveIndex];
        chess.move({
          from: opponentMove.orig,
          to: opponentMove.dest,
          promotion: opponentMove.promotion || "q", // Use promotion if present
        });
        moveIndex++;

        cg.set({
          fen: chess.fen(),
          turnColor: toColor(chess),
          lastMove: [opponentMove.orig, opponentMove.dest], // Show opponent move highlight
          movable: {
            free: false,
            color: toColor(chess),
            dests: getLegalMoves(chess),
          },
          check: chess.inCheck(),
        });

        if (moveIndex >= puzzleMoves.length) {
          puzzleSolved();
        } else {
          updateMoveIndicator();
          setFeedback("Your turn...", "info");
        }
      } catch (err) {
        console.error("Opponent move error:", err);
        setFeedback("Internal puzzle error.", "error");
      }
    }, 800);
  } catch (err) {
    console.error("Player move error:", err);
    handleIncorrectMove(cg, chess);
  }
}

function puzzleSolved() {
  isSolved = true;
  setFeedback("Solved! Well done.", "success");
  moveIndicator.textContent = "Solved";
  moveIndicator.className =
    "text-sm font-semibold px-3 py-1 rounded-full uppercase bg-green-100 text-green-800";

  if (automoveToggle.checked) {
    setTimeout(nextPuzzle, 500);
  }
}

// Event Listeners
nextBtn.addEventListener("click", nextPuzzle);
retryBtn.addEventListener("click", retryPuzzle);
goToBtn.addEventListener("click", () => {
  const id = puzzleIdInput.value;
  if (id) loadPuzzleById(id);
});
puzzleIdInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    const id = puzzleIdInput.value;
    if (id) loadPuzzleById(id);
  }
});
typeBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterType = btn.dataset.type;
    updateFilterButtons();
    nextPuzzle();
  });
});

const promotionDialog = new PromotionDialog(document.body, container, {
  set: (config) => cboard.set(config),
});

init();
