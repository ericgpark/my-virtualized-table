import type { Row, Column } from '../types/index';
import type { VirtualItem } from '@tanstack/react-virtual';

export default function RowRender({ vr, columns, row, rowSize }: { vr: VirtualItem; columns: Column[]; row: Row; rowSize: number }) {
  return (
    <div
      className="absolute inset-x-0 grid border-b border-gray-50 hover:bg-gray-50"
      style={{
        transform: `translateY(${vr.start}px)`,
        height: rowSize, // Changed from vr.size to rowHeight
        gridTemplateColumns: columns.map((c) => `${c.width}px`).join(" "),
      }}
    >
      {columns.map((col, i) => (
        <div
          key={col.id}
          className={`px-3 flex items-center text-sm ${i === 0 ? "font-medium text-gray-900" : "text-gray-700"}`}
          style={{ height: rowSize }}
          title={String(col.accessor(row))}
        >
          {col.id === "c1" ? (
            <div className="inline-flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gray-100 text-[11px] tabular-nums">
                {row.id}
              </span>
              <span className="truncate max-w-[240px]">{String(col.accessor(row))}</span>
            </div>
          ) : (
            <span className="truncate">
              {typeof col.accessor(row) === "number" ? (
                <span className="tabular-nums">{(col.accessor(row) as number).toLocaleString()}</span>
              ) : (
                String(col.accessor(row))
              )}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
