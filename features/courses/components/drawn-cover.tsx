import type { CoverTemplateId } from "@/lib/constants/templates";

import { getCoverChoices, getCoverColors } from "../cover-palette";
import { COVER_DESIGNS } from "../cover-templates";
import { CoverGround } from "./cover-ground";
import { FALLBACK_SCENES, SCENES } from "./cover-scenes";

interface DrawnCoverProps {
  title: string;
  category: string;
  /** Null picks a drawing that fits the category. */
  template: CoverTemplateId | null;
}

export function DrawnCover({ title, category, template }: DrawnCoverProps) {
  const automatic = getCoverChoices(title);
  const { Scene, isDeep, pattern } = template
    ? COVER_DESIGNS[template]
    : { ...automatic, Scene: (SCENES[category] ?? FALLBACK_SCENES)[automatic.isDeep ? 1 : 0] };
  const colors = getCoverColors(category, isDeep);

  return (
    <CoverGround colors={colors} pattern={pattern}>
      <Scene c={colors} />
    </CoverGround>
  );
}
