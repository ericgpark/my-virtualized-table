import type { Row, Column } from '../types/index';

function seededRandom(seed: number) {
  let t = seed + 0x6D2B79F5;
  return function () {
    t += 0x6D2B79F5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateData(rows = 50_000, cols = 10): { data: Row[]; columns: Column[] } {
  const rand = seededRandom(42);

  const columns: Column[] = Array.from({ length: cols }, (_, i) => {
    const id = `c${i + 1}`;
    return {
      id,
      header: `Column ${i + 1}`,
      width: i === 0 ? 160 : 140,
      accessor: (row: Row) => row[id],
    } as Column;
  });

  const data: Row[] = Array.from({ length: rows }, (_, r) => {
    const row: Row = { id: r + 1 };
    for (let c = 0; c < cols; c++) {
      const id = `c${c + 1}`;
      // Mix of strings and numbers for realism
      row[id] = c % 3 === 0 ? Math.floor(rand() * 100000) : `val-${r + 1}-${c + 1}`;
    }
    return row;
  });

  return { data, columns };
}