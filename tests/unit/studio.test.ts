import { describe, it, expect } from "vitest";
import { project, course, pointAt, projectSchema, type Stroke } from "@/modules/studio/project";
import { buildKit, kits } from "@/modules/studio/kits";
import { grid, distribute, blocks } from "@/modules/studio/ground";
import { crossing, Race, raceDefinition, coherent } from "@/modules/studio/race";
import { validateMap } from "@/modules/maps/schema";
import { blank } from "@/modules/studio/document";
const ARENA = { ...blank("Arena").manifest, studio: undefined, ground: {height:0, halfSize:10} };
import { pack, hydrate, externalize, unpack } from "@/modules/studio/library";

const brush: Stroke = {
  points: [[0, 0]],
  tool: "raise",
  strength: 1,
  radius: 4,
  level: 0,
  material: { color: "#eeeeee" },
};
describe("editable maps", () => {
  it("uses the same sampled diagonals and edges across terrain blocks", () => {
    const p = project();
    p.strokes.push(brush);
    const g = grid(p),
      tiles = blocks(g);
    expect(g.at(0, 0)).toBeCloseTo(1);
    expect(tiles[0].vertices.at(-1)).toBeCloseTo(1);
    expect(tiles[3].vertices[2]).toBeCloseTo(1);
    p.strokes.push({ ...brush, tool: "smooth" });
    expect(grid(p).at(0, 0)).toBeLessThan(1);
    p.strokes.push({ ...brush, tool: "flatten", level: 3 });
    expect(grid(p).at(0, 0)).toBe(3);
    p.strokes.push({ ...brush, tool: "dig" });
    expect(grid(p).at(0, 0)).toBe(2);
    p.strokes.push({ ...brush, tool: "paint" });
    expect(grid(p).levels).toContain(2);
  });
  it("bounds projects, duplicate identifiers and asset lengths before rendering", () => {
    const p = project();
    p.objects = kits.flatMap((k) => buildKit(k, 0, 0, 0));
    expect(projectSchema.safeParse(p).success).toBe(true);
    expect(projectSchema.safeParse({ ...p, objects: [p.objects[0], ...p.objects] }).success).toBe(false);
    expect(
      projectSchema.safeParse({
        ...p,
        span: 500,
        strokes: [{ ...brush, radius: 1000, points: Array(256).fill([0, 0]) }],
      }).success,
    ).toBe(false);
    expect(() => unpack(new Uint32Array([0xffff_ffff]).buffer)).toThrow();
    expect(distribute(7, 15, 20)).toEqual(distribute(7, 15, 20));
  });
  it("keeps hull coordinates out of metadata and restores verified geometry", async () => {
    const p = project();
    p.objects = buildKit("wall", 0, 0, 0);
    const piece = p.objects[0];
    piece.collision = "mesh";
    piece.hull = { vertices: [0, 0, 0, 0, 1, 0, 1, 0, 0], indices: [0, 1, 2] };
    const data = await externalize(p, []);
    expect(data.project.objects[0].hull).toBeUndefined();
    const bytes = await pack(data.assets).arrayBuffer();
    expect((await hydrate(data.project, bytes)).objects[0].hull).toEqual(piece.hull);
    data.project.objects[0].hullRef = "a".repeat(64);
    await expect(hydrate(data.project, bytes)).rejects.toThrow("geometry");
  });
  it("supports distant launch pads without loosening the bounds of legacy scans", () => {
    const spawn = pointAt(-1250, 1125, 45);
    expect(() => validateMap({ ...ARENA, spawn })).toThrow();
    expect(validateMap({ ...ARENA, studio: project(), spawn }).spawn).toEqual(spawn);
  });
});
describe("courses", () => {
  it("counts directional plane intersections, skips missed gates and requires every lap", () => {
    const c = course(pointAt());
    c.laps = 2;
    const r = new Race(c);
    const pass = (x: number, y = 0) => r.tick(pointAt(x - 1, y, 1.5), pointAt(x + 1, y, 1.5));
    pass(6);
    expect(r.state.elapsed).toBe(0);
    r.state.phase = "running";
    pass(14);
    pass(6, 1.6);
    pass(6);
    pass(14);
    expect(r.state.splits).toEqual([3, 4]);
    r.tick(pointAt(7, 0, 1.5), pointAt(5, 0, 1.5));
    pass(14);
    pass(6);
    pass(14);
    expect(r.state.splits).toEqual([3, 4, 7, 8]);
    expect(r.state.phase).toBe("finished");
    const pitched = { ...c.finish, pitch: 90 };
    expect(crossing(pitched, pointAt(14), pointAt(14, 0, 3))).toBeCloseTo(0.5);
  });
  it("keeps decorative revisions and splits physically different leaderboards", () => {
    const p = project();
    p.course = course(pointAt());
    p.objects = buildKit("wall", 0, 3, 0);
    const definition = () => raceDefinition({ ...ARENA, studio: p });
    const first = definition();
    p.atmosphere.sky = "#ffaa00";
    p.objects[0].color = "#00ffff";
    p.strokes.push({ ...brush, tool: "paint" });
    p.objects.push({ ...buildKit("tree", 8, 5, 0)[0], collision: "none" });
    expect(definition()).toBe(first);
    p.objects[0].position.x++;
    expect(definition()).not.toBe(first);
    p.objects[0].position.x--;
    p.strokes.push(brush);
    expect(definition()).not.toBe(first);
    p.strokes.pop();
    p.course.laps++;
    expect(definition()).not.toBe(first);
  });
  it("rejects impossible segment times and out-of-order splits", () => {
    const c = course(pointAt());
    const run = {
      intent: "publish" as const,
      revision: 1,
      elapsed: 1100,
      splits: [300, 1100],
      gates: [c.gates[0].id, c.finish.id],
      drone: "A",
      assistance: "off" as const,
    };
    expect(coherent(c, run)).toBe(true);
    expect(coherent(c, { ...run, splits: [1, 1100] })).toBe(false);
    expect(coherent(c, { ...run, gates: run.gates.reverse() })).toBe(false);
  });
});
