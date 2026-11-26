import positionsUrl from "../data/processed/positions.jsonl?url";
import type { PieceColor } from "./board.js";

export type PieceCountFilter = "all" | "under-10" | "10-20" | "20-plus";

export interface Position {
    board: {
        square: string;
        type: "p" | "r" | "n" | "b" | "q" | "k";
        color: PieceColor;
    }[];
}

let positionsPromise: Promise<Record<PieceCountFilter, Position[]>> | undefined;

async function loadPositions() {
    const response = await fetch(positionsUrl);
    if (!response.ok) {
        throw new Error(`Could not load positions: HTTP ${response.status}`);
    }

    const groups: Record<PieceCountFilter, Position[]> = {
        all: [], "under-10": [], "10-20": [], "20-plus": [],
    };

    for (const line of (await response.text()).split(/\r?\n/)) {
        if (line.trim() === "") continue;
        const position = JSON.parse(line) as Position;
        const count = position.board.length;
        const filter = count < 10 ? "under-10" : count <= 20 ? "10-20" : "20-plus";
        groups.all.push(position);
        groups[filter].push(position);
    }

    return groups;
}

export async function getRandomPosition(filter: PieceCountFilter): Promise<Position> {
    // Download once per page visit, but allow another attempt after a failed request.
    positionsPromise ??= loadPositions().catch((error: unknown) => {
        positionsPromise = undefined;
        throw error;
    });

    const positions = (await positionsPromise)[filter];
    const position = positions[Math.floor(Math.random() * positions.length)];
    if (position === undefined) {
        throw new Error(`No saved positions for ${filter}.`);
    }
    return position;
}
