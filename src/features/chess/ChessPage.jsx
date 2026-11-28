import { useState } from 'react'
import { ArrowLeftRight, Flag, RotateCcw, Sparkles, Undo2 } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useChessGame } from './useChessGame.js'
import ChessBoard from './ChessBoard.jsx'
import './chess.css'

const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9 }
const PIECE_GLYPHS = {
  w: { k: '\u2654', q: '\u2655', r: '\u2656', b: '\u2657', n: '\u2658', p: '\u2659' },
  b: { k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F' },
}

export default function ChessPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const chess = useChessGame(searchParams.get('mode'))
  const [flipped, setFlipped] = useState(false)
  const { game, board, history, turn, isCheck, isCheckmate, isDraw, isGameOver, isAiThinking, difficulty, setDifficulty, mode, setMode, playerColor, setPlayerColor, aiColor, undoVersion } = chess
  function changeMode(nextMode) {
    setMode(nextMode)
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('mode', nextMode)
    setSearchParams(nextParams, { replace: true })
  }
  const whitePlayerName = mode === 'pvp' ? 'Player 1' : playerColor === 'w' ? 'Alex Morgan' : 'AI Bot'
  const blackPlayerName = mode === 'pvp' ? 'Player 2' : playerColor === 'b' ? 'Alex Morgan' : 'AI Bot'
  const whitePlayerDetail = mode === 'pvp' ? 'Playing as White' : aiColor === 'w' ? 'Computer opponent' : 'Playing as White'
  const blackPlayerDetail = mode === 'pvp' ? 'Playing as Black' : aiColor === 'b' ? 'Computer opponent' : 'Playing as Black'
  const movePairs = []
  for (let i = 0; i < history.length; i += 2) movePairs.push([history[i], history[i + 1]])
  const captured = history.reduce((totals, move) => {
    if (move.captured) {
      const capturedColor = move.color === 'w' ? 'b' : 'w'
      totals[move.color].pieces.push({ type: move.captured, color: capturedColor })
      totals[move.color].points += PIECE_VALUES[move.captured] ?? 0
    }
    return totals
  }, { w: { pieces: [], points: 0 }, b: { pieces: [], points: 0 } })
  const scoreAdvantage = captured.w.points === captured.b.points
    ? null
    : captured.w.points > captured.b.points
      ? { color: 'w', points: captured.w.points - captured.b.points }
      : { color: 'b', points: captured.b.points - captured.w.points }

  let status = isAiThinking ? 'AI is thinking...' : mode === 'pvp' ? `${turn === 'w' ? 'Player 1' : 'Player 2'} to move` : turn === playerColor ? 'Your turn' : 'AI Bot to move'
  let detail = 'Make your move when you’re ready.'
  if (isCheckmate) {
    status = `Checkmate · ${turn === 'w' ? blackPlayerName : whitePlayerName} wins`
    detail = 'The game is over.'
  } else if (isDraw) {
    status = 'Game drawn'
    detail = 'Neither side can win this game.'
  } else if (isCheck && !isAiThinking) {
    status = `${turn === 'w' ? whitePlayerName : blackPlayerName} is in check`
    detail = 'Move your king or block the attack.'
  }

  return <main className="chess-page">
    <div className="chess-page-heading">
      <div><Link to="/" className="back-home">‹ <span>Dashboard</span></Link><h1>Play chess</h1><p>A quiet board, a fresh game, and your next move.</p></div>
      <div className="game-controls"><label className="game-select-control">Mode<select aria-label="Game mode" value={mode} onChange={(event) => changeMode(event.target.value)}><option value="ai">Player vs AI</option><option value="pvp">Player vs Player</option></select></label>{mode === 'ai' && <label className="game-select-control">Play as<select aria-label="Choose side" value={playerColor} onChange={(event) => setPlayerColor(event.target.value)}><option value="w">White</option><option value="b">Black</option></select></label>}<label className="game-select-control">Difficulty<select aria-label="AI difficulty" value={difficulty} disabled={mode === 'pvp'} onChange={(event) => setDifficulty(event.target.value)}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label><button type="button" onClick={chess.undoMove} disabled={history.length === 0}><Undo2 size={15}/> Undo</button><button type="button" onClick={() => setFlipped((value) => !value)}><ArrowLeftRight size={15}/> Flip board</button><button type="button" onClick={chess.reset}><RotateCcw size={15}/> New game</button></div>
    </div>

    <div className="chess-layout">
      <section className="board-panel" aria-label="Chess game board">
        <div className={`player-strip ${turn === 'b' && !isGameOver ? 'active-player' : ''}`}><span className="player-avatar black-avatar">♟</span><span className="player-name"><strong>{blackPlayerName}</strong><small>{blackPlayerDetail}</small></span><span className="player-rating">{mode === 'pvp' ? 'P2' : aiColor === 'b' ? 'AI' : '1,284'}</span></div>
        <ChessBoard key={undoVersion} board={board} turn={turn} history={history} getLegalMoves={chess.getLegalMoves} onMove={chess.makeMove} flipped={flipped}/>
        <div className={`player-strip ${turn === 'w' && !isGameOver ? 'active-player' : ''}`}><span className="player-avatar white-avatar">♙</span><span className="player-name"><strong>{whitePlayerName}</strong><small>{whitePlayerDetail}</small></span><span className="player-rating">{mode === 'pvp' ? 'P1' : aiColor === 'w' ? 'AI' : '1,284'}</span></div>
      </section>

      <aside className="game-sidebar">
        <section className={`turn-card ${isCheck ? 'check-state' : ''} ${isGameOver ? 'over-state' : ''}`}>
          <div className="turn-card-top"><span className="turn-indicator"/><span>{isGameOver ? 'GAME COMPLETE' : 'YOUR GAME'}</span><Sparkles size={15}/></div>
          {isGameOver ? <>
            <h2>{isCheckmate ? 'Checkmate' : 'Draw'}</h2>
            <p>{isCheckmate ? `${turn === 'w' ? blackPlayerName : whitePlayerName} wins.` : 'The game ended in a draw.'}</p>
            <div className="result-actions"><button type="button" onClick={chess.reset}><RotateCcw size={14}/> Play Again</button><Link to="/">Back to Home</Link></div>
          </> : <>
            <h2>{status}</h2><p>{detail}</p>
            <div className="turn-meta"><span>Move</span><strong>{Math.floor(history.length / 2) + 1}</strong><span className="turn-divider"/><span>{game.isCheck() ? 'Check' : 'Standard'}</span></div>
          </>}
        </section>
        <section className="captured-card" aria-label="Captured pieces">
          <div className="moves-heading"><div><span className="panel-eyebrow">CAPTURES</span><h2>Captured pieces</h2></div>{scoreAdvantage && <span className="capture-advantage">{scoreAdvantage.color === 'w' ? whitePlayerName : blackPlayerName} +{scoreAdvantage.points}</span>}</div>
          {['w', 'b'].map((color) => {
            const side = captured[color]
            return <div className="capture-row" key={color}>
              <strong>{color === 'w' ? whitePlayerName : blackPlayerName}<small>{side.points} pts</small></strong>
              <div className="captured-glyphs" aria-label={`${color === 'w' ? whitePlayerName : blackPlayerName} captured ${side.pieces.length} pieces`}>
                {side.pieces.length ? side.pieces.map((piece, index) => <span className={`captured-piece piece-${piece.color}`} key={`${piece.type}-${index}`} aria-label={`${piece.color === 'w' ? 'white' : 'black'} ${piece.type}`}>{PIECE_GLYPHS[piece.color][piece.type]}</span>) : <span className="no-captures">No captures yet</span>}
              </div>
            </div>
          })}
        </section>
        <section className="moves-card">
          <div className="moves-heading"><div><span className="panel-eyebrow">THE GAME SO FAR</span><h2>Move history</h2></div><span className="move-count">{history.length} {history.length === 1 ? 'move' : 'moves'}</span></div>
          <div className="move-list" aria-live="polite">
            {movePairs.length ? movePairs.map(([white, black], index) => <div className="move-row" key={`${white.san}-${index}`}><span className="move-number">{index + 1}.</span><span className={index * 2 === history.length - 1 ? 'latest-move' : ''}>{white.san}</span><span className={index * 2 + 1 === history.length - 1 ? 'latest-move' : ''}>{black?.san ?? ''}</span></div>) : <div className="empty-moves"><span>♘</span><p>Your moves will appear here.</p><small>Start with a pawn or develop a piece.</small></div>}
          </div>
          <div className="move-actions"><button type="button" onClick={chess.reset}><RotateCcw size={14}/> Reset game</button><button type="button" onClick={() => { chess.reset(); setFlipped(false) }}><Flag size={14}/> Start over</button></div>
        </section>
        <div className="game-tip"><span>TIP</span> Select a piece to see its legal moves on the board.</div>
      </aside>
    </div>
  </main>
}
