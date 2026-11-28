import { useMemo, useState } from 'react'

const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
const glyphs = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
}

export default function ChessBoard({ board, turn, history, getLegalMoves, onMove, flipped }) {
  const [selected, setSelected] = useState(null)
  const [promotion, setPromotion] = useState(null)
  const legalMoves = useMemo(() => selected ? getLegalMoves(selected) : [], [selected, getLegalMoves])
  const targets = new Set(legalMoves.map((move) => move.to))
  const lastMove = history.at(-1)
  const rows = flipped ? [...board].reverse().map((row) => [...row].reverse()) : board

  function selectOrMove(square, piece) {
    if (selected && targets.has(square)) {
      const move = legalMoves.find((candidate) => candidate.to === square)
      if (move?.flags.includes('p')) {
        setPromotion({ from: selected, to: square, color: turn })
      } else {
        onMove(selected, square)
        setSelected(null)
      }
      return
    }
    if (piece?.color === turn) setSelected(square)
    else setSelected(null)
  }

  function choosePromotion(piece) {
    onMove(promotion.from, promotion.to, piece)
    setPromotion(null)
    setSelected(null)
  }

  return <div className="chess-board-wrap">
    <div className="board-files" aria-hidden="true">{(flipped ? [...files].reverse() : files).map((file) => <span key={file}>{file}</span>)}</div>
    <div className="chess-board-live" role="grid" aria-label="Chess board">
      {rows.map((row, rowIndex) => row.map((piece, colIndex) => {
        const rank = flipped ? rowIndex + 1 : 8 - rowIndex
        const file = flipped ? files[7 - colIndex] : files[colIndex]
        const square = `${file}${rank}`
        const isTarget = targets.has(square)
        const isCapture = isTarget && Boolean(piece)
        const isLast = lastMove && (lastMove.from === square || lastMove.to === square)
        return <button type="button" role="gridcell" key={square}
          aria-label={`${square}${piece ? ` ${piece.color === 'w' ? 'white' : 'black'} ${piece.type}` : ''}${isTarget ? ', legal move' : ''}`}
          className={`board-square ${(rowIndex + colIndex) % 2 ? 'dark' : 'light'} ${piece ? `piece-${piece.color}` : ''} ${selected === square ? 'selected' : ''} ${isLast ? 'last-move' : ''} ${isTarget ? isCapture ? 'capture-target' : 'move-target' : ''}`}
          onClick={() => selectOrMove(square, piece)}>
          {piece && <span className="chess-piece" aria-hidden="true">{glyphs[piece.color][piece.type]}</span>}
          {isTarget && !piece && <i className="move-dot" aria-hidden="true"/>}
        </button>
      }))}
    </div>
    <div className="board-files bottom" aria-hidden="true">{(flipped ? [...files].reverse() : files).map((file) => <span key={file}>{file}</span>)}</div>
    {promotion && <div className="promotion-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPromotion(null) }}>
      <div className="promotion-dialog" role="dialog" aria-modal="true" aria-label="Choose promotion piece">
        <strong>Promote pawn</strong><span>Choose a piece</span>
        <div>{['q', 'r', 'b', 'n'].map((piece) => <button key={piece} type="button" aria-label={`Promote to ${piece}`} onClick={() => choosePromotion(piece)}>{glyphs[promotion.color][piece]}</button>)}</div>
      </div>
    </div>}
  </div>
}
