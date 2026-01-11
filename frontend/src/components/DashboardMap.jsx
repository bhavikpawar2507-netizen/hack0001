import React from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { AlertTriangle, Hammer, Factory } from 'lucide-react';
import ReactDOMServer from 'react-dom/server';

const DashboardMap = ({ sensors }) => {
  // Center map on Bangalore (approx)
  const position = [12.9716, 77.5946];

  const getColor = (pm25) => {
    if (pm25 > 200) return '#e74c3c'; // Red
    if (pm25 > 100) return '#f39c12'; // Orange
    if (pm25 > 50) return '#f1c40f'; // Yellow
    return '#2ecc71'; // Green
  };

  // Custom Icon Creator
  const createIcon = (type, pm25) => {
    let iconColor = getColor(pm25);
    let iconComponent = null;

    if (type === 'construction') {
      iconComponent = <Hammer size={24} color="white" fill={iconColor} />;
    } else if (type === 'industrial') {
      iconComponent = <Factory size={24} color="white" fill={iconColor} />;
    } else {
        // For normal sensors, we stick to CircleMarkers, so this might not be used directly as an icon
        // unless we want consistent markers for everything.
        // Let's use a default marker style for special types.
        return null; 
    }

    return L.divIcon({
      className: 'custom-icon',
      html: `<div style="background-color: ${iconColor}; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);">
              ${ReactDOMServer.renderToString(iconComponent)}
             </div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      popupAnchor: [0, -16]
    });
  };

  return (
    <MapContainer center={position} zoom={12} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {sensors.map((sensor) => {
        if (sensor.type === 'construction' || sensor.type === 'industrial') {
             return (
                <Marker 
                    key={sensor.id} 
                    position={[sensor.lat, sensor.lng]} 
                    icon={createIcon(sensor.type, sensor.pm25)}
                >
                    <Popup>
                        <strong>{sensor.name || sensor.id}</strong><br />
                        Type: {sensor.type.charAt(0).toUpperCase() + sensor.type.slice(1)}<br />
                        PM2.5: {sensor.pm25}<br />
                        PM10: {sensor.pm10}<br />
                        Status: {sensor.pm25 > 200 ? 'Critical' : 'Normal'}
                    </Popup>
                </Marker>
             );
        } else {
            return (
                <CircleMarker
                  key={sensor.id}
                  center={[sensor.lat, sensor.lng]}
                  pathOptions={{ color: getColor(sensor.pm25), fillColor: getColor(sensor.pm25), fillOpacity: 0.7 }}
                  radius={15}
                >
                  <Popup>
                    <strong>{sensor.name || sensor.id}</strong><br />
                    Type: Normal Sensor<br />
                    PM2.5: {sensor.pm25}<br />
                    PM10: {sensor.pm10}<br />
                    Status: {sensor.pm25 > 200 ? 'Critical' : 'Normal'}
                  </Popup>
                </CircleMarker>
            );
        }
      })}
    </MapContainer>
  );
};

export default DashboardMap;

