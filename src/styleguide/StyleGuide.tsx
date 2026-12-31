import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { useDesignSystem } from '@/shared/design-system';

import { RoleSection } from './RoleSection';
import { ScaleSection } from './ScaleSection';
import { SemanticSection } from './SemanticSection';
import { ShapeSection } from './ShapeSection';
import { TypeSection } from './TypeSection';

export const StyleGuide = () => {
  const { mode, resolvedMode } = useDesignSystem();

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 lg:px-6">
      <header className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-title">League design system</h1>
          <p className="text-body-sm text-muted-foreground">
            src/docs/README_DESIGN_SYSTEM.md, rendered from the live tokens. Theme: {mode}
            {resolvedMode && ` (${resolvedMode})`}.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <ScaleSection />
      <SemanticSection />
      <RoleSection />
      <TypeSection />
      <ShapeSection />
    </div>
  );
};
