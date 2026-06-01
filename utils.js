const enPassantOptions = {
  // White pawns on the 5th rank
  a5: ["b6"],
  b5: ["a6", "c6"],
  c5: ["b6", "d6"],
  d5: ["c6", "e6"],
  e5: ["d6", "f6"],
  f5: ["e6", "g6"],
  g5: ["f6", "h6"],
  h5: ["g6"],

  // Black pawns on the 4th rank
  a4: ["b3"],
  b4: ["a3", "c3"],
  c4: ["b3", "d3"],
  d4: ["c3", "e3"],
  e4: ["d3", "f3"],
  f4: ["e3", "g3"],
  g4: ["f3", "h3"],
  h4: ["g3"],
};

export function checkEmpassant(orig, dest, chess) {
  for (const [src, dests] of Object.entries(enPassantOptions)) {
    if (orig === src) {
      for (let target of dests) {
        if (target === dest && chess.get(orig)["type"] === "p") {
          return true;
        }
      }
    }
  }
  return false;
}

export function check1Promotion(orig, dest, chess) {
  const letters = "abcdefgh";
  const row = chess.turn() === "w" ? 1 : 6;
  const col = letters.indexOf(orig.charAt(0));
  try {
    if (
      (dest.includes("1") || dest.includes("8")) &&
      chess.board()[row][col]["type"] === "p"
    ) {
      window.alert("yes");
      return true;
    }
    return false;
  } catch (error) {
    window.alert(error);
  }
}

export function checkPromotion(orig, dest, chess) {
  const piece = chess.get(orig);
  if (!piece) return false;

  return (
    piece.type === "p" &&
    ((piece.color === "w" && dest[1] === "8") ||
      (piece.color === "b" && dest[1] === "1"))
  );
}
export function getLegalMoves(chess) {
  let files = ["a", "b", "c", "d", "e", "f", "g", "h"];
  let ranks = [1, 2, 3, 4, 5, 6, 7, 8];
  let dests = new Map();
  files.forEach((file) => {
    ranks.forEach((rank) => {
      let square = file + rank;
      let moves = chess.moves({ square: square, verbose: true });
      dests.set(
        square,
        moves.map((m) => m.to),
      );
    });
  });
  return dests;
}
