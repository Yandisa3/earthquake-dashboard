import { useEffect, useState } from "react";
import EarthquakeMap from "./components/EarthquakeMap";
import StatsBar from "./components/StatsBar";
import QuakeTable from "./components/QuakeTable";


const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const WS_URL = API.replace(/^http/, "ws") + "/ws";

function App() {
  const [quakes, setQuakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);

  // 1. Load the history once
  useEffect(() => {
    async function loadQuakes() {
      try {
        const response = await fetch(`${API}/earthquakes`);
        const data = await response.json();
        setQuakes(data);
      } catch (err) {
        setError("Could not reach the backend. Is it running?");
      } finally {
        setLoading(false);
      }
    }
    loadQuakes();
  }, []);

  // 2. Open the live line (and reconnect if it drops)
  useEffect(() => {
    let socket;
    let retryTimer;
    let stopped = false;

    function connect() {
      socket = new WebSocket(WS_URL);

      socket.onopen = () => setConnected(true);

      socket.onclose = () => {
        if (stopped) return;
        setConnected(false);
        retryTimer = setTimeout(connect, 3000);
      };

      socket.onmessage = (event) => {
        const message = JSON.parse(event.data);
        if (message.type === "new_earthquakes") {
          setQuakes((current) => {
            const knownIds = new Set(current.map((q) => q.id));
            const fresh = message.data.filter((q) => !knownIds.has(q.id));
            return [...fresh, ...current].sort((a, b) => b.time - a.time);
          });
        }
      };
    }

    connect();

    return () => {
      stopped = true;
      clearTimeout(retryTimer);
      socket.close();
    };
  }, []);

  if (loading) return <p className="message">Loading...</p>;
  if (error) return <p className="message">{error}</p>;

  return (
    <div className="page">
      <header>
        <h1>Live Earthquake Dashboard</h1>
        <p className="subtitle">
          Real-time data from USGS, stored by a FastAPI backend and pushed to
          the browser over WebSockets.
        </p>
      </header>

      <StatsBar quakes={quakes} connected={connected} />

      <div className="card map-card">
        <EarthquakeMap quakes={quakes} />
      </div>

      <QuakeTable quakes={quakes} />
    </div>
  );
}

export default App;