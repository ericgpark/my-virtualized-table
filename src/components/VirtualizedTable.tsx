import { useMemo, useRef, useState, useEffect } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { generateData } from '../util/helpers';
import RowRender from './RowRender';

export default function VirtualizedTable({
  rows = 100_000,
  cols = 12,
  height = 520,
  rowSize = 36,
  overscan = 8,
}: {
  rows?: number;
  cols?: number;
  height?: number;
  rowSize?: number;
  overscan?: number;
}) {
  const { data: rawData, columns: rawColumns } = useMemo(() => generateData(rows, cols), [rows, cols]);

  const [sort, setSort] = useState<{ id: string; dir: 'asc' | 'desc' } | null>(null);

  const columns = rawColumns; // static widths for simplicity
  // If columns needed to be virtualized, could use a 2D virtualizer (e.g. VariableSizeGrid from react-window)

  const data = useMemo(() => {
    if (!sort) return rawData;
    const sorted = [...rawData].sort((a, b) => {
      const va = a[sort.id];
      const vb = b[sort.id];
      if (typeof va === 'number' && typeof vb === 'number') {
        return sort.dir === 'asc' ? va - vb : vb - va;
      }
      return sort.dir === 'asc'
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });
    return sorted;
  }, [rawData, sort]);

  const totalWidth = columns.reduce((acc, c) => acc + c.width, 0);

  const parentRef = useRef<HTMLDivElement | null>(null);
  const theadRef = useRef<HTMLDivElement | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);

  // Row virtualizer
  const rowVirtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => scrollAreaRef.current, // <-- use scrollAreaRef here
    estimateSize: () => rowSize,
    overscan,
  });

  // Keep header horizontally synced with body scroll
  useEffect(() => {
    const scroller = scrollAreaRef.current;
    const header = theadRef.current;
    if (!scroller || !header) return;
    const onScroll = () => {
      header.scrollLeft = scroller.scrollLeft;
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="w-full max-w-[1200px] mx-auto">
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <span className="text-sm text-gray-500">Rows: {data.length.toLocaleString()}</span>
        <span className="text-sm text-gray-500">Columns: {columns.length}</span>
      </div>

      <div
        ref={theadRef}
        className="overflow-x-hidden border border-gray-200 rounded-t-xl bg-white sticky top-0 z-10"
        style={{
          boxShadow: "inset 0 -1px 0 rgba(0,0,0,0.06)",
        }}
      >
        <div className="min-w-full" style={{ width: totalWidth }}>
          <div className="grid" style={{ gridTemplateColumns: columns.map((c) => `${c.width}px`).join(' ') }}>
            {columns.map((col) => (
              <button
                key={col.id}
                className="text-left font-semibold text-sm px-3 py-2 whitespace-nowrap border-r border-gray-100 hover:bg-gray-50 focus:outline-none focus:ring rounded-none"
                style={{ width: col.width }}
                onClick={() =>
                  setSort((s) => {
                    if (!s || s.id !== col.id) return { id: col.id, dir: 'asc' };
                    return s.dir === 'asc' ? { id: col.id, dir: 'desc' } : null; // third click clears
                  })
                }
                title="Click to sort"
              >
                <span className="inline-flex items-center gap-2 select-none">
                  {col.header}
                  <SortIcon active={sort?.id === col.id} dir={sort?.dir} />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        ref={parentRef}
        className="border-x border-b border-gray-200 rounded-b-xl overflow-auto bg-white"
        style={{ height }}
      >
        <div ref={scrollAreaRef} className="overflow-auto" style={{ height: '100%', width: '100%' }}>
          <div style={{ width: totalWidth, height: rowVirtualizer.getTotalSize(), position: 'relative' }}>
            {rowVirtualizer.getVirtualItems().map((vr) => (
              <RowRender
                key={vr.key}
                vr={vr}
                columns={columns}
                row={data[vr.index]}
                rowSize={rowSize}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SortIcon({ active, dir }: { active?: boolean; dir?: 'asc' | 'desc' }) {
  if (!active) return <span className="opacity-30">↕</span>;
  return <span>{dir === 'asc' ? '▲' : '▼'}</span>;
}
