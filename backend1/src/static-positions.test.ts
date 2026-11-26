import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

function position(count: number) {
    return { board: Array.from({ length: count }, () => ({ square: "a1", type: "p", color: "w" })) };
}

beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllGlobals());

describe("saved positions", () => {
    test("keeps filter boundaries and shares one download across requests", async () => {
        const fetchMock = vi.fn().mockResolvedValue(new Response(
            [position(9), position(10), position(20), position(21)].map((item) => JSON.stringify(item)).join("\r\n") + "\r\n",
        ));
        vi.stubGlobal("fetch", fetchMock);
        const { getRandomPosition } = await import("./static-positions.js");
        const [small, medium, large, any] = await Promise.all([
            getRandomPosition("under-10"), getRandomPosition("10-20"),
            getRandomPosition("20-plus"), getRandomPosition("all"),
        ]);
        expect(small.board).toHaveLength(9);
        expect([10, 20]).toContain(medium.board.length);
        expect(large.board).toHaveLength(21);
        expect([9, 10, 20, 21]).toContain(any.board.length);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    test("retries after an HTTP failure", async () => {
        const fetchMock = vi.fn()
            .mockResolvedValueOnce(new Response("Not found", { status: 404 }))
            .mockResolvedValueOnce(new Response(JSON.stringify(position(9))));
        vi.stubGlobal("fetch", fetchMock);
        const { getRandomPosition } = await import("./static-positions.js");
        await expect(getRandomPosition("under-10")).rejects.toThrow("HTTP 404");
        expect((await getRandomPosition("under-10")).board).toHaveLength(9);
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    test("reports an empty filter", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(position(9)))));
        const { getRandomPosition } = await import("./static-positions.js");
        await expect(getRandomPosition("20-plus")).rejects.toThrow("No saved positions");
    });
});
