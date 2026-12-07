import type { Athlete } from "@/lib/types";

import { DashboardBottomNav } from "./dashboard-bottom-nav";
import { athleteSectionNavHrefs, type AthleteSectionNavPage } from "./dashboard-nav";

type AthleteSectionBottomNavProps = {
  athlete: Athlete;
  current: AthleteSectionNavPage;
  showSettings?: boolean;
};

export function AthleteSectionBottomNav({
  athlete,
  current,
  showSettings = false,
}: AthleteSectionBottomNavProps) {
  return <DashboardBottomNav {...athleteSectionNavHrefs(athlete, current, { showSettings })} />;
}
