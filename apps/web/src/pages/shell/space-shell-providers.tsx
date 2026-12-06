import type { BotAvatarFinish } from "@rakazo/contracts";
import { resolveBotAvatarFinish } from "@rakazo/contracts";
import { AvatarFinishProvider } from "@rakazo/ui-web";
import type { ReactNode } from "react";
import { SpaceRpcProvider } from "../../lib/query/space-rpc";

/** The Space's RPC client and the account's Glint or Flat avatar finish, for everything in the shell. */
export function SpaceShellProviders({
  spaceId,
  botAvatarFinish,
  children,
}: {
  spaceId: string | null;
  botAvatarFinish: BotAvatarFinish | undefined;
  children: ReactNode;
}) {
  return (
    <AvatarFinishProvider value={resolveBotAvatarFinish(botAvatarFinish)}>
      <SpaceRpcProvider spaceId={spaceId}>{children}</SpaceRpcProvider>
    </AvatarFinishProvider>
  );
}
