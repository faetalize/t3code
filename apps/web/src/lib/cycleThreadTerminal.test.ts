import { scopeThreadRef } from "@t3tools/client-runtime/environment";
import { EnvironmentId, ThreadId } from "@t3tools/contracts";
import { expect, it } from "vite-plus/test";

import { selectThreadRightPanelState, useRightPanelStore } from "../rightPanelStore";
import { cycleThreadTerminal } from "./cycleThreadTerminal";

function setup() {
  useRightPanelStore.setState({ byThreadKey: {} });
  return scopeThreadRef(EnvironmentId.make("local"), ThreadId.make("cycle"));
}

it("cycles panel terminal surfaces and splits", () => {
  const ref = setup();
  const panels = useRightPanelStore.getState();
  panels.openTerminal(ref, "a");
  const firstSurfaceId = selectThreadRightPanelState(
    useRightPanelStore.getState().byThreadKey,
    ref,
  ).activeSurfaceId!;
  panels.splitTerminal(ref, firstSurfaceId, "b");
  panels.openFile(ref, "notes.md");
  expect(cycleThreadTerminal(ref, "next")).toBe(false);
  panels.openTerminal(ref, "c");
  for (const [direction, expected] of [
    ["next", "a"],
    ["previous", "c"],
    ["previous", "b"],
  ] as const) {
    expect(cycleThreadTerminal(ref, direction)).toBe(true);
    const state = selectThreadRightPanelState(useRightPanelStore.getState().byThreadKey, ref);
    const active = state.surfaces.find((surface) => surface.id === state.activeSurfaceId);
    expect(active).toMatchObject({ kind: "terminal", activeTerminalId: expected });
  }
  panels.close(ref);
  expect(cycleThreadTerminal(ref, "next")).toBe(false);
});
