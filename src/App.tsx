import { useShallow } from "zustand/react/shallow";
import { useStore } from "./state/store";
import { RosterScreen } from "./screens/RosterScreen";
import { CreateScreen } from "./screens/CreateScreen";
import { BattleScreen } from "./screens/BattleScreen";

export function App() {
  const { screen, battle, battleKey } = useStore(
    useShallow(s => ({
      screen: s.screen,
      battle: s.battle,
      battleKey: s.battleKey,
    })),
  );

  return (
    <div
      style={{
        width: "100vw",
        height: "100dvh",
        overflow: "hidden",
        position: "relative",
        animation: "fade-in .3s ease-out",
      }}
    >
      {screen === "roster" && <RosterScreen />}
      {screen === "create" && <CreateScreen />}
      {screen === "battle" && battle && <BattleScreen key={battleKey} battle={battle} />}
    </div>
  );
}
