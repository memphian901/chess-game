import { Color, PieceSymbol } from 'chess.js';

export interface PieceInfo {
  type: PieceSymbol;
  color: Color;
  square: string;
}

export interface GameState {
  fen: string;
  turn: Color;
  isCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  lastMove?: { from: string; to: string };
}
