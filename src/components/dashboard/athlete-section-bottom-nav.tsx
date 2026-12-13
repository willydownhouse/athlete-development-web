import type { AthleteBottomNavPage } from "./dashboard-nav";
import { DashboardBottomNav } from "./dashboard-bottom-nav";

type AthleteSectionBottomNavProps = {
  athlete: { id: string };
  current?: AthleteBottomNavPage;
};

export function AthleteSectionBottomNav({ athlete, current }: AthleteSectionBottomNavProps) {
  return <DashboardBottomNav athleteId={athlete.id} current={current} />;
}
