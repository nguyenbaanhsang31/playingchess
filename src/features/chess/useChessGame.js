import { useEffect, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { getBestMove } from './aiEngine.js'

const DIFFICULTY_DEPTH = { easy: 1, medium: 2, hard: 3 }

export function useChessGame(initialMode = 'ai') {
  const [game, setGame] = useState(() => new Chess())
  const [revision, setRevision] = useState(0)
  const [undoVersion, setUndoVersion] = useState(0)
  const [difficulty, setDifficulty] = useState('medium')
  const [mode, setModeState] = useState(() => initialMode === 'pvp' ? 'pvp' : 'ai')
  const [playerColor, setPlayerColorState] = useState('w')
  const timeoutRef = useRef(null)
  const generationRef = useRef(0)

  const history = game.history({ verbose: true })
  const board = game.board()
  const aiColor = playerColor === 'w' ? 'b' : 'w'
  const isAiThinking = mode === 'ai' && game.turn() === aiColor && !game.isGameOver()

  useEffect(() => {
    if (mode !== 'ai' || game.turn() !== aiColor || game.isGameOver()) {
      return undefined
    }

    const generation = generationRef.current
    const fen = game.fen()
    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null
      if (generationRef.current !== generation || game.fen() !== fen || game.isGameOver() || game.turn() !== aiColor) {
        return
      }

      const move = getBestMove(fen, DIFFICULTY_DEPTH[difficulty], aiColor)
      if (move && generationRef.current === generation && game.fen() === fen && !game.isGameOver() && game.turn() === aiColor) {
        try {
          game.move(move)
          setRevision((value) => value + 1)
        } catch {
          // Ignore an invalid or stale engine move; the position remains unchanged.
        }
      }
    }, 500)

    return () => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
    }
  }, [game, revision, difficulty, mode, aiColor])

  function getLegalMoves(square) {
    const controllableColor = mode === 'pvp' ? game.turn() : playerColor
    if (!square || game.turn() !== controllableColor || game.get(square)?.color !== controllableColor || game.isGameOver()) return []
    return game.moves({ square, verbose: true })
  }

  function makeMove(from, to, promotion = 'q') {
    if ((mode !== 'pvp' && game.turn() !== playerColor) || game.isGameOver()) return null
    try {
      const move = game.move({ from, to, promotion })
      if (move) setRevision((value) => value + 1)
      return move
    } catch {
      return null
    }
  }

  function reset() {
    generationRef.current += 1
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    setGame(new Chess())
    setRevision((value) => value + 1)
  }

  function setMode(nextMode) {
    if (nextMode !== 'ai' && nextMode !== 'pvp') return
    generationRef.current += 1
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    setModeState(nextMode)
  }

  function setPlayerColor(nextColor) {
    if ((nextColor !== 'w' && nextColor !== 'b') || nextColor === playerColor) return
    generationRef.current += 1
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    setPlayerColorState(nextColor)
  }

  function undoMove() {
    if (game.history().length === 0) return false

    generationRef.current += 1
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    const moveCount = game.history().length
    const movesToUndo = mode === 'pvp' || game.turn() !== playerColor || moveCount < 2 ? 1 : 2
    let undone = false
    for (let index = 0; index < movesToUndo; index += 1) {
      if (!game.undo()) break
      undone = true
    }

    if (undone) {
      setUndoVersion((value) => value + 1)
      setRevision((value) => value + 1)
    }
    return undone
  }

  return {
    game,
    board,
    history,
    undoVersion,
    turn: game.turn(),
    isCheck: game.isCheck(),
    isCheckmate: game.isCheckmate(),
    isDraw: game.isDraw(),
    isGameOver: game.isGameOver(),
    isAiThinking,
    difficulty,
    setDifficulty,
    mode,
    setMode,
    playerColor,
    setPlayerColor,
    aiColor,
    getLegalMoves,
    makeMove,
    reset,
    undoMove,
  }
}
