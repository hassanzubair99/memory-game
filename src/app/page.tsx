"use client";

import { useState, useEffect, useCallback, type ElementType } from "react";
import {
  Anchor, Award, Axe, Banana, BedDouble, Bell, Bike, Bone
} from "lucide-react";
import { GameCard } from "@/components/game-card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

// Define the icons to be used in the game
const ICONS: ElementType[] = [
  Anchor, Award, Axe, Banana, BedDouble, Bell, Bike, Bone
];

type CardState = {
  id: number;
  icon: ElementType;
  isFlipped: boolean;
  isMatched: boolean;
};

// Function to shuffle an array
const shuffleArray = <T,>(array: T[]): T[] => {
  return array.sort(() => Math.random() - 0.5);
};

export default function Home() {
  const [cards, setCards] = useState<CardState[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [bestScore, setBestScore] = useState<number | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  // Initialize and restart game
  const startGame = useCallback(() => {
    const cardPairs = ICONS.flatMap((Icon, index) => [
      { id: index * 2, icon: Icon, isFlipped: false, isMatched: false },
      { id: index * 2 + 1, icon: Icon, isFlipped: false, isMatched: false },
    ]);
    setCards(shuffleArray(cardPairs));
    setFlippedIndices([]);
    setMoves(0);
    setIsComplete(false);
    setIsChecking(false);
  }, []);

  // Effect to load best score from localStorage
  useEffect(() => {
    const storedBestScore = localStorage.getItem("memory-match-best-score");
    if (storedBestScore) {
      setBestScore(parseInt(storedBestScore, 10));
    }
    startGame();
  }, [startGame]);

  // Check for match
  useEffect(() => {
    if (flippedIndices.length === 2) {
      setIsChecking(true);
      const [firstIndex, secondIndex] = flippedIndices;
      const firstCard = cards[firstIndex];
      const secondCard = cards[secondIndex];

      setMoves((prev) => prev + 1);

      if (firstCard.icon === secondCard.icon) {
        // It's a match
        setCards((prevCards) =>
          prevCards.map((card, index) =>
            index === firstIndex || index === secondIndex
              ? { ...card, isMatched: true }
              : card
          )
        );
        setFlippedIndices([]);
        setIsChecking(false);
      } else {
        // Not a match, flip back after a delay
        setTimeout(() => {
          setCards((prevCards) =>
            prevCards.map((card, index) =>
              (index === firstIndex || index === secondIndex)
                ? { ...card, isFlipped: false }
                : card
            )
          );
          setFlippedIndices([]);
          setIsChecking(false);
        }, 1000);
      }
    }
  }, [flippedIndices, cards]);

  // Check for game completion
  useEffect(() => {
    if (cards.length > 0 && cards.every((card) => card.isMatched)) {
      setIsComplete(true);
      if (bestScore === null || moves < bestScore) {
        setBestScore(moves);
        localStorage.setItem("memory-match-best-score", moves.toString());
      }
    }
  }, [cards, moves, bestScore]);

  const handleCardClick = (index: number) => {
    if (isChecking || flippedIndices.includes(index) || cards[index].isMatched) {
      return;
    }

    setCards((prevCards) =>
      prevCards.map((card, i) =>
        i === index ? { ...card, isFlipped: true } : card
      )
    );
    setFlippedIndices((prev) => [...prev, index]);
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4 sm:p-6 lg:p-8 font-headline">
      <div className="w-full max-w-2xl mx-auto">
        <header className="flex flex-col sm:flex-row items-center justify-between mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-primary mb-4 sm:mb-0">Memory Match</h1>
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="flex flex-col items-center p-3 rounded-lg bg-card shadow-inner min-w-[80px]">
              <span className="text-sm font-medium text-muted-foreground">Moves</span>
              <span className="text-2xl font-bold text-primary">{moves}</span>
            </div>
            <div className="flex flex-col items-center p-3 rounded-lg bg-card shadow-inner min-w-[80px]">
              <span className="text-sm font-medium text-muted-foreground">Best</span>
              <span className="text-2xl font-bold text-primary">{bestScore ?? 'N/A'}</span>
            </div>
            <Button onClick={startGame} variant="default" className="bg-accent hover:bg-accent/90 text-accent-foreground px-6 py-5 text-base">
              Restart
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-4 gap-3 sm:gap-4">
          {cards.map((card, index) => (
            <GameCard
              key={card.id}
              icon={card.icon}
              isFlipped={card.isFlipped}
              isMatched={card.isMatched}
              isDisabled={isChecking}
              onClick={() => handleCardClick(index)}
            />
          ))}
        </div>
      </div>

      <AlertDialog open={isComplete} onOpenChange={setIsComplete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Congratulations!</AlertDialogTitle>
            <AlertDialogDescription>
              You've matched all the pairs in {moves} moves.
              {bestScore === moves && " That's a new best score!"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={startGame}>Play Again</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
