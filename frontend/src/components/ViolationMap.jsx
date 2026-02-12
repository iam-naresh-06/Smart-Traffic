import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// import { useTheme } from '../context/ThemeContext'; // Removed theme usage

const ViolationMap = ({ violations }) => {
    // const { theme } = useTheme(); // Removed theme hook
    // Default center (Bangalore approx)
    const center = [12.9716, 77.5946];

    return (
        <div className="h-[400px] w-full rounded-xl overflow-hidden shadow-lg border border-gray-200 dark:border-gray-800 transition-colors duration-200">
            <MapContainer
                center={center}
                zoom={13}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />

                {violations.map((v) => (
                    <Marker
                        key={v.id}
                        position={[v.latitude || center[0], v.longitude || center[1]]}
                    >
                        <Popup>
                            <div className="text-gray-900">
                                <strong>{v.vehicleNumber}</strong><br />
                                {v.type}
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
};

export default ViolationMap;
