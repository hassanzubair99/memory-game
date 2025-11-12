"use client";

import React from "react";
import type { ElementType } from "react";
import { cn } from "@/lib/utils";

type GameCardProps = {
  icon: ElementType;
  isFlipped: boolean;
  isMatched: boolean;
  onClick: () => void;
  isDisabled: boolean;
};

export function GameCard({
  icon: Icon,
  isFlipped,
  isMatched,
  onClick,
  isDisabled,
}: GameCardProps) {
  const handleClick = () => {
    if (!isDisabled && !isMatched && !isFlipped) {
      onClick();
    }
  };

  return (
    <div
      className={cn(
        "rounded-lg [perspective:1000px] group",
        !isMatched && "cursor-pointer"
      )}
      onClick={handleClick}
      aria-hidden="true"
    >
      <div
        className={cn(
          "relative w-full h-full aspect-square transition-transform duration-500 [transform-style:preserve-3d] rounded-lg",
          { "[transform:rotateY(180deg)]": isFlipped || isMatched },
          isMatched ? "ring-2 ring-ring ring-offset-2 ring-offset-background" : "shadow-md"
        )}
      >
        <div className="absolute w-full h-full rounded-lg bg-primary flex items-center justify-center [backface-visibility:hidden]">
          {/* Back of card */}
        </div>
        <div className="absolute w-full h-full rounded-lg bg-card flex items-center justify-center [transform:rotateY(180deg)] [backface-visibility:hidden]">
          <Icon className={cn("w-1/2 h-1/2", isMatched ? "text-accent" : "text-primary")} />
        </div>
      </div>
    </div>
  );
}
