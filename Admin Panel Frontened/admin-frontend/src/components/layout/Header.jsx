export default function Header({ title, onRefresh }) {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
      {onRefresh && (
        <button
          onClick={onRefresh}
          className="text-sm px-3 py-1.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
        >
          Sync Data
        </button>
      )}
    </header>
  );
}