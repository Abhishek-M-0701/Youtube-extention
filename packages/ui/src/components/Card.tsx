import React from 'react';
import { cn } from '../utils/cn';

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("rounded-xl border border-gray-800 bg-gray-950 text-gray-100 shadow", className)}
      {...props}
    />
  )
);
Card.displayName = "Card";
