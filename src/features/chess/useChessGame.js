import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { getBestMove } from './aiEngine.js'

const DIFFICULTY_DEPTH = { easy: 1, medium: 2, hard: 3 }

export function useChessGame(initialMode = 'ai') {
  const [game, setGame] = useState(() => new Chess())
  const [revision, setRevision] = useState(0)
  const [undoVersion, setUndoVersion] = useState(0)
  const [isAiThinking, setIsAiThinking] = useState(false)
  const [difficulty, setDifficulty] = useState('medium')
  const [mode, setModeState] = useState(() => initialMode === 'pvp' ? 'pvp' : 'ai')
  const timeoutRef = useRef(null)
  const generationRef = useRef(0)

  const history = useMemo(() => game.history({ verbose: true }), [game, revision])
  const board = useMemo(() => game.board(), [game, revision])

  useEffect(() => {
    if (mode !== 'ai' || game.turn() !== 'b' || game.isGameOver()) {
      setIsAiThinking(false)
      return undefined
    }

    const generation = generationRef.current
    const fen = game.fen()
    setIsAiThinking(true)
    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null
      if (generationRef.current !== generation || game.fen() !== fen || game.isGameOver() || game.turn() !== 'b') {
        setIsAiThinking(false)
        return
      }

      const move = getBestMove(fen, DIFFICULTY_DEPTH[difficulty], 'b')
      if (move && generationRef.current === generation && game.fen() === fen && !game.isGameOver() && game.turn() === 'b') {
        try {
          game.move(move)
          setRevision((value) => value + 1)
        } catch {
          // Ignore an invalid or stale engine move; the position remains unchanged.
        }
      }
      setIsAiThinking(false)
    }, 500)

    return () => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
    }
  }, [game, revision, difficulty, mode])

  function getLegalMoves(square) {
    if (!square || game.turn() !== 'w' || game.get(square)?.color !== 'w' || game.isGameOver()) return []
    return game.moves({ square, verbose: true })
  }

  function makeMove(from, to, promotion = 'q') {
    if (game.turn() !== 'w' || game.isGameOver()) return null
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
    setIsAiThinking(false)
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
    setIsAiThinking(false)
    setModeState(nextMode)
  }

  function undoMove() {
    if (game.history().length === 0) return false

    generationRef.current += 1
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    setIsAiThinking(false)

    const movesToUndo = mode === 'pvp' || game.turn() === 'b' ? 1 : 2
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
    getLegalMoves,
    makeMove,
    reset,
    undoMove,
  }
}
