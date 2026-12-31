import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { SkillLevelSquare } from '@/shared/components/SkillLevelSquare';

import type { PutUpCandidate } from '../services/match.type';

interface PutUpPickedCardProps {
  teamName: string;
  candidate: PutUpCandidate;
  onChange: () => void;
}

// The first side's pick, kept in view while the other side answers.
export const PutUpPickedCard = ({ teamName, candidate, onChange }: PutUpPickedCardProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-3 rounded-card border border-border bg-card px-3.5 py-2.5">
      <SkillLevelSquare skillLevel={candidate.skill_level} />
      <span className="flex min-w-0 flex-1 flex-col gap-px">
        <span className="text-xs text-muted-foreground">
          {t('putUp.teamPutUp', { team: teamName })}
        </span>
        <span className="truncate font-medium">{candidate.full_name}</span>
      </span>
      <Button type="button" variant="ghost" onClick={onChange}>
        {t('putUp.changePick')}
      </Button>
    </div>
  );
};
