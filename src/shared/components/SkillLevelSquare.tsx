import { cn } from 'cn';

interface SkillLevelSquareProps {
  skillLevel: number;
  className?: string;
}

export const SkillLevelSquare = ({ skillLevel, className }: SkillLevelSquareProps) => {
  return (
    <span
      className={cn(
        'tabular inline-flex size-7 shrink-0 items-center justify-center rounded-tile bg-muted text-sm font-medium',
        className,
      )}
    >
      {skillLevel}
    </span>
  );
};
