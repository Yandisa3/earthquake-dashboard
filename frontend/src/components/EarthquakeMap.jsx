import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import { colorFor } from "../utils";

function EarthquakeMap({ quakes }) {
  return (
    <MapContainer
      center={[20, 0]}
      zoom={2}
      style={{ height: "450px", width: "100%" }}
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {quakes.slice(0, 500).map((quake) => {
        const magnitude = quake.magnitude ?? 0;
        return (
          <CircleMarker
            key={quake.id}
            center={[quake.latitude, quake.longitude]}
            radius={Math.max(3, magnitude * 3)}
            pathOptions={{
              color: colorFor(magnitude),
              fillColor: colorFor(magnitude),
              fillOpacity: 0.6,
            }}
          >
            <Popup>
              <strong>M{quake.magnitude ?? "?"}</strong>
              <br />
              {quake.place}
              <br />
              {new Date(quake.time).toLocaleString()}
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}

export default EarthquakeMap;