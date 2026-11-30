let board = [
  ['', '', '', '', '', '', '', ''],
  ['', '', '', '', '', '', '', ''],
  ['', '', '', '', '', '', '', ''],
  ['', '', '', 'white', 'black', '', '', ''],
  ['', '', '', 'black', 'white', '', '', ''],
  ['', '', '', '', '', '', '', ''],
  ['', '', '', '', '', '', '', ''],
  ['', '', '', '', '', '', '', '']
];
const startingBoard = board.map((row) => {
  return [...row]
})

let player = 'black'
let blackScore = 2
let whiteScore = 2

let blackScoreContainer = document.createElement('span')
let whiteScoreContainer = document.createElement('span')

const drawScoreBoard = () => {
  document.querySelector('.score-board').appendChild(blackScoreContainer)
  document.querySelector('.score-board').appendChild(whiteScoreContainer)
  blackScoreContainer.innerHTML = 'Black: ' + blackScore
  whiteScoreContainer.innerHTML = 'White: ' + whiteScore
}
drawScoreBoard()

const updateScore = () => {
  let blacks = 0
  let whites = 0
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      let value = board[row][col];
      if (value === 'black') {
        blacks += 1
      } else if (value === 'white') {
        whites += 1
      }

    }
  }
  blackScore = blacks
  whiteScore = whites
  blackScoreContainer.innerHTML = 'Black: ' + blacks
  whiteScoreContainer.innerHTML = 'White: ' + whites
}


const capitalize = (word) => {
  return word[0].toUpperCase() + word.slice(1)
}

const whosTurn = (skipped) => {
  let message = capitalize(player) + "’s Turn"
  if (skipped) {
    message = capitalize(skipped) + ' has no moves. ' + message
  }
  document.querySelector('.whos-turn').innerHTML = message
}
whosTurn();

const opponent = (who) => {
  return who === 'black' ? 'white' : 'black'
}

//// Switch between black's and white's turns ///
const changeTurns = () => {
  player = opponent(player)
}

///////////// Render HTML for game board ///////////////

const createBoard = () => {
  let squares = ''
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      squares += `<div id="${row}${col}" class="square" data-row="${row}" data-col="${col}"></div>`
    }
  }
  document.querySelector('.board').innerHTML = squares
}
createBoard();



///////////// Place Pieces on Board /////////
const placePieces = () => {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      let position = board[row][col]
      if (position === '') {
        document.getElementById(`${[row]}${[col]}`).innerHTML = ''
      } else {
        if (position === 'black') {
          document.getElementById(`${[row]}${[col]}`).innerHTML = '<div class="black"></div>';
        }
        if (position === 'white') {
          document.getElementById(`${[row]}${[col]}`).innerHTML = '<div class="white"></div>';
        }
      }
    }
  }
}
placePieces();



// [row step, column step]: the four straight lines, then the four diagonals
const directions = [
  [0, -1], [-1, 0], [0, 1], [1, 0],
  [-1, -1], [-1, 1], [1, -1], [1, 1]
]

const onBoard = (row, col) => {
  return row >= 0 && row < 8 && col >= 0 && col < 8
}

// The opponent discs a move at (row, col) would flip; empty if the move isn't allowed
const flipsFor = (row, col, who) => {
  if (board[row][col] !== '') {
    return []
  }
  let flips = []
  for (const [rowStep, colStep] of directions) {
    let line = []
    let r = row + rowStep
    let c = col + colStep
    while (onBoard(r, c) && board[r][c] === opponent(who)) {
      line.push([r, c])
      r += rowStep
      c += colStep
    }
    if (line.length > 0 && onBoard(r, c) && board[r][c] === who) {
      flips = flips.concat(line)
    }
  }
  return flips
}

const hasMove = (who) => {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      if (flipsFor(row, col, who).length > 0) {
        return true
      }
    }
  }
  return false
}

// tag the squares the current player can play, so CSS can light them up on hover
const markValidMoves = () => {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const isValid = flipsFor(row, col, player).length > 0
      document.getElementById(`${row}${col}`).classList.toggle('valid', isValid)
    }
  }
}

let isGameOver = () => {
  if (!hasMove('black') && !hasMove('white')) {
    if (blackScore === whiteScore)
      alert('Game Over! It\'s a Tie!') ? "" : location.reload(); {}
    if (blackScore > whiteScore) {
      alert('Game Over! Black Wins ' + blackScore + ' to ' + whiteScore) ? "" : location.reload();
    }
    if (blackScore < whiteScore)
      alert('Game Over! White Wins ' + whiteScore + ' to ' + blackScore) ? "" : location.reload();
  }
}
isGameOver()
markValidMoves()

const resetGame = () => {
  board = startingBoard.map((row) => {
    return [...row]
  })
  player = 'black'
  placePieces()
  updateScore()
  whosTurn()
  markValidMoves()
}
document.querySelector('.reset').addEventListener('click', resetGame)

//////// Game Play ////////////

const playMove = (row, col) => {
  const flips = flipsFor(row, col, player)
  if (flips.length === 0) {
    return
  }

  board[row][col] = player
  flips.forEach(([r, c]) => {
    board[r][c] = player
  })
  placePieces()

  changeTurns()
  let skipped = ''
  if (!hasMove(player) && hasMove(opponent(player))) {
    skipped = player
    changeTurns()
  }

  updateScore()
  drawScoreBoard()
  whosTurn(skipped)
  markValidMoves()
  // let the browser draw the last move before the game-over alert freezes the page
  requestAnimationFrame(() => {
    setTimeout(isGameOver)
  })
}

// one listener for the whole board: find which square was clicked, even if the click landed on a piece
document.querySelector('.board').addEventListener('click', (event) => {
  const square = event.target.closest('.square')
  if (!square) {
    return
  }
  playMove(Number(square.dataset.row), Number(square.dataset.col))
})
