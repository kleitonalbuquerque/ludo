import React, { useState, useCallback, useEffect } from 'react';
import './styles/Ludo.css';
import { PlayerColor, Pawn, GameState, Coordinate, PawnStatus } from './types';
import { COMMON_PATH, HOME_STRETCHES, START_INDICES, HOME_STRETCH_ENTRANCE, BASE_COORDINATES } from './utils/pathMapping';
import RulesModal from './components/RulesModal';

const INITIAL_PLAYERS: Record<PlayerColor, Pawn[]> = {
  red: Array.from({ length: 4 }, (_, i) => ({ id: `red-${i}`, color: 'red', position: -1, status: 'base', baseIndex: i })),
  green: Array.from({ length: 4 }, (_, i) => ({ id: `green-${i}`, color: 'green', position: -1, status: 'base', baseIndex: i })),
  yellow: Array.from({ length: 4 }, (_, i) => ({ id: `yellow-${i}`, color: 'yellow', position: -1, status: 'base', baseIndex: i })),
  blue: Array.from({ length: 4 }, (_, i) => ({ id: `blue-${i}`, color: 'blue', position: -1, status: 'base', baseIndex: i })),
};

const NEXT_TURN: Record<PlayerColor, PlayerColor> = {
  red: 'green',
  green: 'yellow',
  yellow: 'blue',
  blue: 'red',
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    players: INITIAL_PLAYERS,
    currentTurn: 'red',
    diceValue: null,
    extraTurn: false,
    hasRolledDice: false,
    winner: null,
  });

  const [showRules, setShowRules] = useState(false);

  // Helper to get coordinates for a pawn
  const getPawnCoordinates = (pawn: Pawn): Coordinate => {
    if (pawn.status === 'base') {
      return BASE_COORDINATES[pawn.color][pawn.baseIndex];
    }
    if (pawn.status === 'active') {
      return COMMON_PATH[pawn.position];
    }
    if (pawn.status === 'home-stretch') {
      return HOME_STRETCHES[pawn.color][pawn.position];
    }
    // Finished pawns stay in center (7,7 to 9,9)
    return { x: 7.5, y: 7.5 };
  };

  const rollDice = () => {
    if (gameState.hasRolledDice || gameState.winner) return;
    const value = Math.floor(Math.random() * 6) + 1;
    
    // Check if player can move ANY pawn
    const currentPlayerPawns = gameState.players[gameState.currentTurn];
    const canMoveAny = currentPlayerPawns.some(pawn => {
        if (pawn.status === 'base') return value === 6;
        if (pawn.status === 'active') return true;
        if (pawn.status === 'home-stretch') return pawn.position + value <= 5;
        return false;
    });

    setGameState(prev => ({ ...prev, diceValue: value, hasRolledDice: true }));

    if (!canMoveAny && value !== 6) {
        // Auto-skip turn after a short delay if no moves possible
        setTimeout(() => {
            setGameState(prev => ({
                ...prev,
                currentTurn: NEXT_TURN[prev.currentTurn],
                diceValue: null,
                hasRolledDice: false
            }));
        }, 1000);
    }
  };

  const handlePawnClick = (pawn: Pawn) => {
    const { diceValue, currentTurn, hasRolledDice, winner } = gameState;
    if (!hasRolledDice || pawn.color !== currentTurn || !diceValue || winner) return;

    let nextStatus = pawn.status;
    let nextPosition = pawn.position;
    let extraTurn = diceValue === 6;

    // Movement Logic
    if (pawn.status === 'base') {
      if (diceValue !== 6) return;
      nextStatus = 'active';
      nextPosition = START_INDICES[pawn.color];
    } else if (pawn.status === 'active') {
      const entrance = HOME_STRETCH_ENTRANCE[pawn.color];
      
      // Calculate steps to entrance
      let stepsToEntrance = 0;
      if (pawn.position <= entrance) {
          stepsToEntrance = entrance - pawn.position;
      } else {
          stepsToEntrance = (52 - pawn.position) + entrance;
      }

      if (diceValue > stepsToEntrance) {
          // Enter home stretch
          nextStatus = 'home-stretch';
          nextPosition = diceValue - stepsToEntrance - 1;
          if (nextPosition > 5) return; // Cannot overshoot center
          if (nextPosition === 5) nextStatus = 'finished';
      } else {
          nextPosition = (pawn.position + diceValue) % 52;
      }
    } else if (pawn.status === 'home-stretch') {
      nextPosition = pawn.position + diceValue;
      if (nextPosition > 5) return; // Invalid move
      if (nextPosition === 5) nextStatus = 'finished';
    } else {
      return; // Already finished
    }

    // Capture Logic
    let captured = false;
    const newPlayers = { ...gameState.players };
    
    if (nextStatus === 'active') {
        Object.keys(newPlayers).forEach(color => {
            if (color === currentTurn) return;
            newPlayers[color as PlayerColor] = newPlayers[color as PlayerColor].map(p => {
                if (p.status === 'active' && p.position === nextPosition) {
                    captured = true;
                    extraTurn = true;
                    return { ...p, status: 'base', position: -1 };
                }
                return p;
            });
        });
    }

    // Update pawn
    newPlayers[currentTurn] = newPlayers[currentTurn].map(p => 
      p.id === pawn.id ? { ...p, status: nextStatus, position: nextPosition } : p
    );

    // Check Win Condition
    const hasWon = newPlayers[currentTurn].every(p => p.status === 'finished');

    setGameState(prev => ({
      ...prev,
      players: newPlayers,
      diceValue: null,
      hasRolledDice: false,
      currentTurn: extraTurn && !hasWon ? currentTurn : NEXT_TURN[currentTurn],
      extraTurn: extraTurn,
      winner: hasWon ? currentTurn : null,
    }));
  };

  return (
    <div className="ludo-container">
      <h1>Ludo Multiplay</h1>
      
      <div style={{ display: 'flex', gap: '40px', alignItems: 'flex-start' }}>
        <div className="ludo-board">
          {/* Renderizar todas as 225 células para formar a grade completa */}
          {Array.from({ length: 15 }).map((_, y) => 
            Array.from({ length: 15 }).map((_, x) => {
              let cellClass = 'cell';
              
              // Colorir retas finais e casas de saída
              if (y === 7 && x >= 1 && x <= 5) cellClass += ' path-red';
              else if (x === 7 && y >= 1 && y <= 5) cellClass += ' path-green';
              else if (y === 7 && x >= 9 && x <= 13) cellClass += ' path-yellow';
              else if (x === 7 && y >= 9 && y <= 13) cellClass += ' path-blue';
              else if (x === 1 && y === 6) cellClass += ' start-red';
              else if (x === 8 && y === 1) cellClass += ' start-green';
              else if (x === 13 && y === 8) cellClass += ' start-yellow';
              else if (x === 6 && y === 13) cellClass += ' start-blue';

              return (
                <div 
                  key={`${x}-${y}`} 
                  className={cellClass} 
                  style={{ 
                    gridColumnStart: x + 1, 
                    gridRowStart: y + 1,
                    backgroundColor: (x < 6 && y < 6) || (x > 8 && y < 6) || (x > 8 && y > 8) || (x < 6 && y > 8) ? 'transparent' : undefined
                  }} 
                />
              );
            })
          )}
          
          {/* Bases Sólidas por cima da grade nas extremidades */}
          <div className="base-area base-red"><div className="base-inner"></div></div>
          <div className="base-area base-green"><div className="base-inner"></div></div>
          <div className="base-area base-yellow"><div className="base-inner"></div></div>
          <div className="base-area base-blue"><div className="base-inner"></div></div>

          {/* Centro */}
          <div className="center-home">LUDO</div>

          {/* Render All Pawns */}
          {Object.values(gameState.players).flat().map(pawn => {
            const coords = getPawnCoordinates(pawn);
            return (
              <div
                key={pawn.id}
                className={`pawn pawn-${pawn.color} ${gameState.currentTurn === pawn.color && gameState.hasRolledDice ? 'active' : ''}`}
                style={{
                  left: `calc(${coords.x} * var(--cell-size))`,
                  top: `calc(${coords.y} * var(--cell-size))`,
                }}
                onClick={() => handlePawnClick(pawn)}
              />
            );
          })}
        </div>

        <div className="controls">
          <div className={`status-text color-${gameState.currentTurn}`}>
            Vez do Jogador: <strong style={{ color: `var(--${gameState.currentTurn})` }}>
              {gameState.currentTurn.toUpperCase()}
            </strong>
          </div>

          <div className="dice-container">
            <div className="dice">
              {gameState.diceValue || '?'}
            </div>
            <button 
              className="btn-roll" 
              onClick={rollDice}
              disabled={gameState.hasRolledDice || !!gameState.winner}
            >
              Rolar Dado
            </button>
          </div>

          {gameState.winner && (
            <div className="winner-msg" style={{ color: `var(--${gameState.winner})`, fontWeight: 'bold', textAlign: 'center' }}>
              🎉 JOGADOR {gameState.winner.toUpperCase()} VENCEU!
            </div>
          )}

          <button className="btn-rules" onClick={() => setShowRules(true)}>
            Como Jogar?
          </button>
        </div>
      </div>

      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
    </div>
  );
};

export default App;
