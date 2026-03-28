import { Chess, Square, PieceSymbol, Color } from 'chess.js';
import { useState, useMemo, useCallback, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Text, Float } from '@react-three/drei';
import { Piece } from './Piece';
import { MusicPlayer } from './MusicPlayer';
import { Decorations } from './Decorations';
import { useSoundEffects } from '../hooks/useSoundEffects';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw, ChevronLeft, ChevronRight, Cpu, User } from 'lucide-react';
import { getBestMove } from '../lib/chessAI';

interface PieceInstance {
  id: string;
  type: PieceSymbol;
  color: Color;
  currentSquare: Square | null;
}

const initialPieces = (): PieceInstance[] => {
  const tempGame = new Chess();
  const pieces: PieceInstance[] = [];
  tempGame.board().forEach((row, r) => {
    row.forEach((p, f) => {
      if (p) {
        const square = `${String.fromCharCode(97 + f)}${8 - r}` as Square;
        pieces.push({
          id: square,
          type: p.type,
          color: p.color,
          currentSquare: square
        });
      }
    });
  });
  return pieces;
};

const SQUARES = Array.from({ length: 64 }, (_, i) => {
  const file = String.fromCharCode(97 + (i % 8));
  const rank = 8 - Math.floor(i / 8);
  return `${file}${rank}` as Square;
});

const getSquarePos = (square: string): [number, number, number] => {
  const file = square.charCodeAt(0) - 97;
  const rank = parseInt(square[1]) - 1;
  return [file - 3.5, 0, 3.5 - rank];
};

export default function ChessGame() {
  const [game, setGame] = useState(new Chess());
  const [pieces, setPieces] = useState<PieceInstance[]>(initialPieces());
  const [piecesHistory, setPiecesHistory] = useState<PieceInstance[][]>([initialPieces()]);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [cursorSquare, setCursorSquare] = useState<Square>('e2');
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [capturedPieces, setCapturedPieces] = useState<{ w: string[], b: string[] }>({ w: [], b: [] });
  const [isAiMode, setIsAiMode] = useState(true);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const { playMove, playCapture, playCheck, playGameOver, playDraw } = useSoundEffects();

  const turn = game.turn();
  const isCheck = game.inCheck();
  const isGameOver = game.isGameOver();
  const isCheckmate = game.isCheckmate();
  const isDraw = game.isDraw();

  useEffect(() => {
    if (isGameOver) {
      if (isCheckmate) playGameOver();
      else if (isDraw) playDraw();
    } else if (isCheck) {
      playCheck();
    }
  }, [isGameOver, isCheckmate, isDraw, isCheck, playGameOver, playDraw, playCheck]);

  const updatePiecesAfterMove = useCallback((move: any) => {
    setPieces(prev => {
      const next = prev.map(p => ({ ...p })); // Deep copy
      
      // 1. Handle the moving piece
      const movingPiece = next.find(p => p.currentSquare === move.from);
      if (movingPiece) {
        movingPiece.currentSquare = move.to;
        if (move.promotion) movingPiece.type = move.promotion;
      }

      // 2. Handle the captured piece
      if (move.captured) {
        playCapture();
        const capturedSquare = move.flags.includes('e') 
          ? (move.to[0] + move.from[1]) as Square 
          : move.to;
        
        const capturedPiece = next.find(p => p.currentSquare === capturedSquare && p.id !== movingPiece?.id);
        if (capturedPiece) {
          capturedPiece.currentSquare = null;
        }
      } else {
        playMove();
      }

      // 3. Handle castling
      if (move.flags.includes('k')) {
        const rookFrom = (move.color === 'w' ? 'h1' : 'h8') as Square;
        const rookTo = (move.color === 'w' ? 'f1' : 'f8') as Square;
        const rook = next.find(p => p.currentSquare === rookFrom);
        if (rook) rook.currentSquare = rookTo;
      } else if (move.flags.includes('q')) {
        const rookFrom = (move.color === 'w' ? 'a1' : 'a8') as Square;
        const rookTo = (move.color === 'w' ? 'd1' : 'd8') as Square;
        const rook = next.find(p => p.currentSquare === rookFrom);
        if (rook) rook.currentSquare = rookTo;
      }

      setPiecesHistory(h => [...h, next]);
      return next;
    });
  }, []);

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isGameOver) return;

      const file = cursorSquare.charCodeAt(0) - 97;
      const rank = parseInt(cursorSquare[1]) - 1;

      let newFile = file;
      let newRank = rank;

      switch (e.key) {
        case 'ArrowUp': newRank = Math.min(7, rank + 1); break;
        case 'ArrowDown': newRank = Math.max(0, rank - 1); break;
        case 'ArrowLeft': newFile = Math.max(0, file - 1); break;
        case 'ArrowRight': newFile = Math.min(7, file + 1); break;
        case 'Enter':
        case ' ':
          handleSquareClick(cursorSquare);
          return;
        default: return;
      }

      const newSquare = `${String.fromCharCode(97 + newFile)}${newRank + 1}` as Square;
      setCursorSquare(newSquare);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cursorSquare, isGameOver, game, selectedSquare]); // Added dependencies for handleSquareClick closure

  // AI Move Logic
  useEffect(() => {
    if (isAiMode && turn === 'b' && !isGameOver) {
      setIsAiThinking(true);
      const timer = setTimeout(() => {
        const aiMove = getBestMove(game, 2); // Depth 2 for basic difficulty
        if (aiMove) {
          const moveResult = game.move(aiMove);
          if (moveResult) {
            setGame(new Chess(game.fen()));
            setMoveHistory(prev => [...prev, moveResult.san]);
            updatePiecesAfterMove(moveResult);
            if (moveResult.captured) {
              setCapturedPieces(prev => ({
                ...prev,
                [moveResult.color === 'w' ? 'b' : 'w']: [...prev[moveResult.color === 'w' ? 'b' : 'w'], moveResult.captured]
              }));
            }
          }
        }
        setIsAiThinking(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [turn, isAiMode, isGameOver, game, updatePiecesAfterMove]);

  const handleSquareClick = useCallback((square: Square) => {
    if (isGameOver) return;
    setCursorSquare(square);

    if (selectedSquare) {
      if (selectedSquare === square) {
        setSelectedSquare(null);
        return;
      }

      try {
        const move = game.move({
          from: selectedSquare,
          to: square,
          promotion: 'q',
        });

        if (move) {
          setGame(new Chess(game.fen()));
          setMoveHistory(prev => [...prev, move.san]);
          updatePiecesAfterMove(move);
          if (move.captured) {
            setCapturedPieces(prev => ({
              ...prev,
              [move.color === 'w' ? 'b' : 'w']: [...prev[move.color === 'w' ? 'b' : 'w'], move.captured]
            }));
          }
          setSelectedSquare(null);
          return;
        }
      } catch (e) {
        // Invalid move
      }
    }

    const piece = game.get(square);
    if (piece && piece.color === turn) {
      setSelectedSquare(square);
    } else {
      setSelectedSquare(null);
    }
  }, [game, selectedSquare, turn, isGameOver, updatePiecesAfterMove]);

  const resetGame = () => {
    setGame(new Chess());
    const initial = initialPieces();
    setPieces(initial);
    setPiecesHistory([initial]);
    setMoveHistory([]);
    setCapturedPieces({ w: [], b: [] });
    setSelectedSquare(null);
  };

  const undoMove = () => {
    const lastMove = game.undo();
    if (lastMove) {
      setPiecesHistory(h => {
        const nextHistory = h.slice(0, -1);
        setPieces(nextHistory[nextHistory.length - 1]);
        return nextHistory;
      });
      
      if (lastMove.captured) {
        setCapturedPieces(prev => ({
          ...prev,
          [lastMove.color === 'w' ? 'b' : 'w']: prev[lastMove.color === 'w' ? 'b' : 'w'].slice(0, -1)
        }));
      }
    }
    setGame(new Chess(game.fen()));
    setMoveHistory(prev => prev.slice(0, -1));
    setSelectedSquare(null);
  };

  return (
    <div className="relative w-full h-screen bg-[#1a1a1a] overflow-hidden font-sans">
      {/* 3D Canvas */}
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 10, 10]} fov={45} />
        <OrbitControls 
          enablePan={false} 
          maxPolarAngle={Math.PI / 2.1} 
          minDistance={5} 
          maxDistance={20} 
          target={[0, 0, 0]}
        />
        
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 15, 10]} angle={0.3} penumbra={1} castShadow intensity={1} />
        <pointLight position={[-10, 10, -10]} intensity={0.5} />

        <Environment preset="city" />

        {/* The Table - Cozy Cafe Vibes */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, 0]} receiveShadow>
          <planeGeometry args={[50, 50]} />
          <meshStandardMaterial color="#2c1e14" roughness={0.9} metalness={0.1} />
        </mesh>

        {/* The Board Border (Marble/Polished Wood) */}
        <mesh position={[0, -0.25, 0]} receiveShadow>
          <boxGeometry args={[9.2, 0.5, 9.2]} />
          <meshStandardMaterial color="#f5f5dc" roughness={0.05} metalness={0.3} />
        </mesh>

        {/* The Board Squares */}
        <group position={[0, 0, 0]}>
          {SQUARES.map((square, i) => {
            const file = i % 8;
            const rank = Math.floor(i / 8);
            const isDark = (file + rank) % 2 === 1;
            const pos = getSquarePos(square);
            const isSelected = selectedSquare === square;
            const isCursor = cursorSquare === square;
            const isValidMove = selectedSquare && game.moves({ square: selectedSquare, verbose: true }).some(m => m.to === square);

            return (
              <mesh 
                key={square} 
                position={[pos[0], -0.05, pos[2]]} 
                onClick={() => handleSquareClick(square)}
                receiveShadow
              >
                <boxGeometry args={[1, 0.1, 1]} />
                <meshStandardMaterial 
                  color={isSelected ? '#777700' : isCursor ? '#ffffff' : isValidMove ? '#007700' : isDark ? '#3d2b1f' : '#e8d5b5'} 
                  roughness={0.4}
                  metalness={0.1}
                  emissive={isCursor ? '#ffffff' : '#000000'}
                  emissiveIntensity={isCursor ? 0.2 : 0}
                />
              </mesh>
            );
          })}
        </group>

        {/* The Pieces */}
        <group>
          {pieces.map((piece) => {
            if (!piece.currentSquare) return null;
            const pos = getSquarePos(piece.currentSquare);
            return (
              <Piece 
                key={piece.id}
                type={piece.type}
                color={piece.color}
                position={pos}
                isSelected={selectedSquare === piece.currentSquare}
                onClick={() => handleSquareClick(piece.currentSquare!)}
              />
            );
          })}
        </group>

        {/* Coordinates */}
        {Array.from({ length: 8 }).map((_, i) => (
          <group key={i}>
            <Text
              position={[i - 3.5, 0.1, 4.2]}
              rotation={[-Math.PI / 2, 0, 0]}
              fontSize={0.3}
              color="#ffffff"
            >
              {String.fromCharCode(97 + i)}
            </Text>
            <Text
              position={[-4.2, 0.1, 3.5 - i]}
              rotation={[-Math.PI / 2, 0, 0]}
              fontSize={0.3}
              color="#ffffff"
            >
              {8 - i}
            </Text>
          </group>
        ))}

        {/* Ambient Decorations */}
        <Decorations />

        {/* Radio (Boxy shape) */}
        <group position={[-7, 0.5, -3]}>
          <mesh castShadow>
            <boxGeometry args={[2, 1.2, 0.8]} />
            <meshStandardMaterial color="#d4af37" />
          </mesh>
          <mesh position={[0.5, 0, 0.41]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.1, 32]} />
            <meshStandardMaterial color="#333" />
          </mesh>
          <mesh position={[-0.5, 0, 0.41]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.1, 32]} />
            <meshStandardMaterial color="#333" />
          </mesh>
        </group>
      </Canvas>

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-8 flex justify-between items-start pointer-events-none">
        <div className="pointer-events-auto">
          <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">
            Grandmaster <span className="text-amber-500">3D</span>
          </h1>
          <p className="text-white/50 text-xs font-mono tracking-widest uppercase mt-1">Cozy Cafe Edition</p>
        </div>

        <div className="flex gap-4 pointer-events-auto items-center">
          <MusicPlayer />
          <button 
            onClick={() => setIsAiMode(!isAiMode)}
            className={`p-3 border border-white/20 rounded-full text-white transition-all active:scale-95 flex items-center gap-2 ${isAiMode ? 'bg-amber-500/20 border-amber-500/50' : 'bg-white/10 hover:bg-white/20'}`}
            title={isAiMode ? "Switch to PvP" : "Switch to PvAI"}
          >
            {isAiMode ? <Cpu size={20} /> : <User size={20} />}
            <span className="text-[10px] font-bold uppercase tracking-widest pr-1">{isAiMode ? "AI" : "PvP"}</span>
          </button>
          <button 
            onClick={undoMove}
            className="p-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-white transition-all active:scale-95"
            title="Undo Move"
          >
            <RotateCcw size={20} />
          </button>
          <button 
            onClick={resetGame}
            className="p-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-white transition-all active:scale-95"
            title="Reset Game"
          >
            <RotateCcw size={20} className="rotate-180" />
          </button>
        </div>
      </div>

      {/* Game Status */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center gap-4">
        <AnimatePresence mode="wait">
          {isGameOver ? (
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="bg-amber-500 text-black px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-4 pointer-events-auto"
            >
              <Trophy size={32} />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest opacity-70">Game Over</p>
                <h2 className="text-2xl font-black uppercase italic leading-none">
                  {isCheckmate ? (turn === 'w' ? 'Black Wins!' : 'White Wins!') : 'Draw!'}
                </h2>
              </div>
              <button 
                onClick={resetGame}
                className="ml-4 px-4 py-2 bg-black text-white rounded-lg text-sm font-bold uppercase tracking-tighter hover:bg-black/80 transition-colors"
              >
                Play Again
              </button>
            </motion.div>
          ) : (
            <motion.div 
              key={turn}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="bg-white/10 backdrop-blur-md border border-white/20 px-6 py-3 rounded-full flex items-center gap-4"
            >
              <div className={`w-3 h-3 rounded-full ${turn === 'w' ? 'bg-white' : 'bg-black border border-white/20'}`} />
              <p className="text-white font-bold uppercase tracking-widest text-sm">
                {turn === 'w' ? "White's Turn" : isAiThinking ? "AI Thinking..." : "Black's Turn"}
                {isCheck && <span className="ml-2 text-red-500 animate-pulse">CHECK!</span>}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Captured Pieces Display */}
      <div className="absolute left-8 top-32 bottom-32 flex flex-col justify-between pointer-events-none">
        {/* Black Captured (White's Trophies) */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-4 rounded-2xl w-16 flex flex-col items-center gap-2">
          <p className="text-[8px] font-bold text-white/30 uppercase tracking-widest mb-1">White</p>
          <div className="flex flex-col gap-1">
            {capturedPieces.b.map((p, i) => (
              <div key={i} className="w-6 h-6 flex items-center justify-center bg-white/10 rounded-md text-white font-serif text-sm uppercase">
                {p}
              </div>
            ))}
          </div>
        </div>

        {/* White Captured (Black's Trophies) */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-4 rounded-2xl w-16 flex flex-col items-center gap-2">
          <div className="flex flex-col gap-1">
            {capturedPieces.w.map((p, i) => (
              <div key={i} className="w-6 h-6 flex items-center justify-center bg-black/40 border border-white/10 rounded-md text-amber-500 font-serif text-sm uppercase">
                {p}
              </div>
            ))}
          </div>
          <p className="text-[8px] font-bold text-white/30 uppercase tracking-widest mt-1">Black</p>
        </div>
      </div>

      {/* Move History Rail */}
      <div className="absolute right-8 top-32 bottom-32 w-32 bg-black/30 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden flex flex-col">
        <div className="p-3 border-bottom border-white/10 text-center">
          <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Move History</p>
        </div>
        <div className="flex-1 overflow-y-auto p-2 scrollbar-hide">
          {Array.from({ length: Math.ceil(moveHistory.length / 2) }).map((_, i) => (
            <div key={i} className="flex items-center gap-2 mb-1 border-b border-white/5 pb-1 last:border-0">
              <span className="text-[10px] text-white/20 w-4 text-right">{i + 1}.</span>
              <div className="flex flex-1 justify-between px-1">
                <span className="text-xs font-mono text-white">{moveHistory[i * 2]}</span>
                {moveHistory[i * 2 + 1] && (
                  <span className="text-xs font-mono text-amber-400">{moveHistory[i * 2 + 1]}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
