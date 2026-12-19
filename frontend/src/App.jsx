import Dashboard from './pages/Dashboard';
import './App.css';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="container header-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">B</span>
            <span className="brand-name">BugBase</span>
          </div>
          <span className="brand-tagline">Bug tracking dashboard</span>
        </div>
      </header>

      <main className="container app-main">
        <Dashboard />
      </main>
    </div>
  );
}

export default App;
