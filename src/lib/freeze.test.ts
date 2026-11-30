import { describe, expect, it } from "vitest";
import type { Drink, Player } from "./data";
import { blockChartData, tripBlocks } from "./hours";
import { blockLabel, blockStart, dayKey, frozenNow, isTripOver, shownMoment, TRIP_END_MS } from "./time";

const players = [{ id: 1, name: "A", color: "#f00" }] as unknown as Player[];
const drink = (at: number) => ({ id: at, playerId: 1, at, points: 1 }) as unknown as Drink;

describe("time freezes at the trip end", () => {
  it("caps now at the end of the weekend", () => {
    expect(frozenNow(TRIP_END_MS - 5)).toBe(TRIP_END_MS - 5);
    expect(frozenNow(TRIP_END_MS + 86_400_000)).toBe(TRIP_END_MS);
    expect(isTripOver(TRIP_END_MS - 1)).toBe(false);
    expect(isTripOver(frozenNow(Date.UTC(2026, 11, 25)))).toBe(true);
  });

  it("shows the last block and Sunday as current once over", () => {
    const shown = shownMoment(frozenNow(Date.UTC(2026, 11, 25)));
    expect(blockLabel(blockStart(shown))).toBe(blockLabel(blockStart(TRIP_END_MS - 1)));
    expect(dayKey(shown)).toBe("2026-11-29");
  });

  it("adds no block after the trip to the charts or the strip", () => {
    const later = frozenNow(Date.UTC(2026, 11, 25));
    const drinks = [drink(Date.UTC(2026, 10, 29, 23))];
    const chart = blockChartData(drinks, players, later);
    expect(chart.points.at(-1)!.label).toBe(blockLabel(blockStart(TRIP_END_MS - 1)));
    expect(tripBlocks(drinks, later).at(-1)).toBe(blockStart(TRIP_END_MS - 1));
  });
});
