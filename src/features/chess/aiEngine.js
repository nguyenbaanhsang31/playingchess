import { Chess } from 'chess.js';

const PIECE_VALUES = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const MATE_SCORE = 100000;

/** Evaluate the position from the AI's perspective. */
export function evaluateBoard(game, aiColor) {
  if (game.isCheckmate()) {
    // The side to move is checkmated, so the other side has won.
    return game.turn() === aiColor ? -MATE_SCORE : MATE_SCORE;
  }

  if (game.isDraw()) return 0;

  let score = 0;
  for (const row of game.board()) {
    for (const piece of row) {
      if (!piece) continue;
      const value = PIECE_VALUES[piece.type] ?? 0;
      score += piece.color === aiColor ? value : -value;
    }
  }
  return score;
}

/** Search a position with minimax and alpha-beta pruning. */
export function minimax(game, depth, alpha, beta, maximizingPlayer, aiColor) {
  if (depth <= 0 || game.isGameOver()) {
    return evaluateBoard(game, aiColor);
  }

  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return evaluateBoard(game, aiColor);

  if (maximizingPlayer) {
    let bestScore = -Infinity;
    for (const move of moves) {
      game.move(move);
      const score = minimax(game, depth - 1, alpha, beta, false, aiColor);
      game.undo();
      bestScore = Math.max(bestScore, score);
      alpha = Math.max(alpha, bestScore);
      if (beta <= alpha) break;
    }
    return bestScore;
  }

  let bestScore = Infinity;
  for (const move of moves) {
    game.move(move);
    const score = minimax(game, depth - 1, alpha, beta, true, aiColor);
    game.undo();
    bestScore = Math.min(bestScore, score);
    beta = Math.min(beta, bestScore);
    if (beta <= alpha) break;
  }
  return bestScore;
}

/** Return the best legal move for the side to move, without mutating a caller's game. */
export function getBestMove(fen, depth = 2, aiColor = 'b') {
  const game = new Chess(fen);
  if (aiColor !== 'w' && aiColor !== 'b') {
    throw new Error("aiColor must be either 'w' or 'b'.");
  }
  if (game.turn() !== aiColor) return null;

  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return null;

  const searchDepth = Number.isFinite(depth) ? Math.max(1, Math.floor(depth)) : 2;
  let bestMove = null;
  let bestScore = -Infinity;
  let alpha = -Infinity;
  const beta = Infinity;

  for (const move of moves) {
    game.move(move);
    const score = minimax(game, searchDepth - 1, alpha, beta, false, aiColor);
    game.undo();

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
    alpha = Math.max(alpha, bestScore);
  }

  return bestMove
    ? { from: bestMove.from, to: bestMove.to, promotion: bestMove.promotion }
    : null;
}
