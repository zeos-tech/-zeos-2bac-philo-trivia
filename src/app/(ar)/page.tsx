import { GameIsland } from "@/components/game/GameIsland";
import { DashboardIsland } from "@/components/game/DashboardIsland";
import { LandingPage } from "@/components/site/LandingPage";
import { PLAY_ANCHOR } from "@/lib/routes";

export default function HomePage() {
  return (
    <LandingPage
      locale="ar"
      playHref={`#${PLAY_ANCHOR}`}
      showStats={false}
      dashboard={<DashboardIsland />}
      game={<GameIsland />}
    />
  );
}
