import type { ScopedThreadRef } from "@t3tools/contracts";

import { selectThreadRightPanelState, useRightPanelStore } from "../rightPanelStore";
import { focusTerminal } from "./terminalFocus";

export function cycleThreadTerminal(
  threadRef: ScopedThreadRef,
  direction: "previous" | "next",
): boolean {
  const panels = useRightPanelStore.getState();
  const panelState = selectThreadRightPanelState(panels.byThreadKey, threadRef);
  const activeSurface = panelState.surfaces.find(
    (surface) => surface.id === panelState.activeSurfaceId,
  );
  const terminalIds = panelState.surfaces.flatMap((surface) =>
    surface.kind === "terminal" ? surface.terminalIds : [],
  );
  const activeTerminalId =
    activeSurface?.kind === "terminal" ? activeSurface.activeTerminalId : null;
  const index = activeTerminalId === null ? -1 : terminalIds.indexOf(activeTerminalId);
  if (index === -1 || !panelState.isOpen) return false;
  const offset = direction === "next" ? 1 : -1;
  const terminalId = terminalIds[(index + offset + terminalIds.length) % terminalIds.length];
  if (terminalId === undefined) return false;
  const surface = panelState.surfaces.find(
    (surface) => surface.kind === "terminal" && surface.terminalIds.includes(terminalId),
  );
  if (!surface) return false;
  panels.activateTerminal(threadRef, surface.id, terminalId);
  panels.activateSurface(threadRef, surface.id);
  focusTerminal(threadRef, terminalId);
  return true;
}
