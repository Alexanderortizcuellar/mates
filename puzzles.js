export async function loadPuzzles() {
  const response = await fetch("./puzzles/problems.json");
  return await response.json();
}

export function getRandomPuzzle(puzzles, filterType = "all") {
  const filtered =
    filterType === "all"
      ? puzzles
      : puzzles.filter((p) => p.type === parseInt(filterType));

  if (filtered.length === 0) return null;
  const index = Math.floor(Math.random() * filtered.length);
  return filtered[index];
}

export function getPuzzleById(puzzles, id) {
  return puzzles.find((p) => p.id === parseInt(id)) || null;
}

export function parseMoves(movesStr) {
  return movesStr.split(";").map((move) => {
    const [orig, fullDest] = move.split("-");
    // Dest might contain promotion piece, e.g. "f8q"
    // Valid squares are always 2 characters, so we can slice
    const dest = fullDest.substring(0, 2);
    const promotion = fullDest.length > 2 ? fullDest.charAt(2) : null;
    return { orig, dest, promotion };
  });
}
