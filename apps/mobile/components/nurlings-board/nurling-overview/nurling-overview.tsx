import { NurlingTasks } from "./nurling-tasks";
import { RecentWorkStrip } from "./recent-work-strip";

/** What a Nurling is doing and what it made, above the settings on its screen. */
export function NurlingOverview({ botId }: { botId: string }) {
  if (!botId) return null;
  return (
    <>
      <NurlingTasks botId={botId} />
      <RecentWorkStrip botId={botId} />
    </>
  );
}
