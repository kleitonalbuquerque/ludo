export type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

export type PawnStatus = 'base' | 'active' | 'home-stretch' | 'finished';

export interface Pawn {
  id: string;
  color: PlayerColor;
  position: number; // Index in common path (0-51) or home stretch (0-5)
  status: PawnStatus;
  baseIndex: number; // 0-3 within the base
}

export interface GameState {
  players: Record<PlayerColor, Pawn[]>;
  currentTurn: PlayerColor;
  diceValue: number | null;
  extraTurn: boolean;
  hasRolledDice: boolean;
  winner: PlayerColor | null;
}

export interface Coordinate {
  x: number;
  y: number;
}
