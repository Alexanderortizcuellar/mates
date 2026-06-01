const API_BASE = "/puzzles"; // Adjust if your Flask route prefix changes

/**
 * Get puzzle by ID
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function getPuzzleByID(id) {
  const response = await fetch(`${API_BASE}/${id}`);
  if (!response.ok) throw new Error(`Puzzle ${id} not found`);
  return await response.json();
}

/**
 * Get a random puzzle from the database
 * @returns {Promise<object>}
 */
export async function getRandomPuzzle() {
  const response = await fetch(`${API_BASE}/random`);
  if (!response.ok) throw new Error("Failed to fetch random puzzle");
  return await response.json();
}

/**
 * Get puzzles by type (e.g., mate in 1, mate in 2)
 * @param {number} type
 * @returns {Promise<object[]>}
 */
export async function getPuzzlesByType(type) {
  const response = await fetch(`${API_BASE}/type/${type}`);
  if (!response.ok) throw new Error(`No puzzles of type ${type} found`);
  return await response.json();
}

/**
 * Get a puzzle by FEN (optional, if your API supports it)
 * @param {string} fen
 * @returns {Promise<object>}
 */
export async function getPuzzleByFEN(fen) {
  const encodedFEN = encodeURIComponent(fen);
  const response = await fetch(`${API_BASE}/fen/${encodedFEN}`);
  if (!response.ok) throw new Error("Puzzle not found by FEN");
  return await response.json();
}
