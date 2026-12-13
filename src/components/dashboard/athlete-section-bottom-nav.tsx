import type { AthleteBottomNavPage } from "./dashboard-nav";
import { DashboardBottomNav } from "./dashboard-bottom-nav";

type AthleteSectionBottomNavProps = {
  athlete: { id: string };
  current?: AthleteBottomNavPage;
  topBorder?: boolean;
};

export function AthleteSectionBottomNav({
  athlete,
  current,
  topBorder = false,
}: AthleteSectionBottomNavProps) {
  return <DashboardBottomNav athleteId={athlete.id} current={current} topBorder={topBorder} />;
}
