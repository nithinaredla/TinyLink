export default function Header() {
  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <h1 className="text-lg font-bold">TinyLink</h1>
        <nav>
          <a className="text-sm mr-4" href="/">Dashboard</a>
          <a className="text-sm" href="/healthz">Health</a>
        </nav>
      </div>
    </header>
  );
}
