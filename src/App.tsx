import VirtualizedTable from './components/VirtualizedTable';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-1">Virtualized Data Grid</h1>
        <p className="text-gray-600 mb-6">
          A grid that virtualizes <span className="font-medium">100,000+</span> rows. Includes sticky header, sortable columns, and adjustable row height.
        </p>

        <VirtualizedTable rows={100_000} cols={12} height={520} />

      </div>
    </div>
  );
}
