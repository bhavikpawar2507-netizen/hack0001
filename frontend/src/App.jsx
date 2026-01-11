import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import axios from 'axios';
import DashboardMap from './components/DashboardMap';
import SensorHistoryGraph from './components/SensorHistoryGraph';
import UserMenu from './components/UserMenu';
import Login from './components/Login';
import Signup from './components/Signup';
import './App.css';
import { Cloud, Truck, AlertTriangle, FileText, Activity, MapPin, LogOut, TrendingUp } from 'lucide-react';

const socket = io('http://localhost:5000');

function Dashboard() {
  const [sensors, setSensors] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState({ avgPm25: 0, criticalZones: 0 });
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    // In a real app, you'd decode the token to get user info
    const currentUser = JSON.parse(localStorage.getItem('user'));
    if (currentUser) {
        setUser(currentUser);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }

    socket.on('sensor-update', (data) => {
      setSensors(prev => {
        const existing = prev.find(s => s.id === data.sensorId);
        if (existing) {
          return prev.map(s => s.id === data.sensorId ? { ...s, ...data } : s);
        } else {
          return [...prev, { ...data, id: data.sensorId, name: data.name || `Sensor ${data.sensorId}` }];
        }
      });
    });

    socket.on('new-alert', (alert) => {
      setAlerts(prev => [alert, ...prev].slice(0, 10)); // Keep last 10
    });

    return () => {
      socket.off('sensor-update');
      socket.off('new-alert');
    };
  }, [navigate]);

  useEffect(() => {
    if (sensors.length > 0) {
      const avg = sensors.reduce((acc, curr) => acc + curr.pm25, 0) / sensors.length;
      const critical = sensors.filter(s => s.pm25 > 200).length;
      setStats({ avgPm25: Math.round(avg), criticalZones: critical });
    }
  }, [sensors]);

  const handleReportIssue = async () => {
    const desc = prompt("Describe the issue (e.g., Construction Dust):");
    if (desc) {
      try {
        await axios.post('http://localhost:5000/api/reports', {
          type: 'User Report',
          lat: 12.9716, // Mock location
          lng: 77.5946,
          description: desc
        });
        alert("Report Submitted! Admin notified.");
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="app-container">
      <header className="header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Cloud size={28} color="#3498db" />
          <h1>AeroClean 360</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <span className="user-welcome">Welcome, {user?.name || 'User'}</span>
          <button onClick={handleLogout} className="logout-btn" title="Logout">
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <div className="main-content">
        <div className="map-section">
          <DashboardMap sensors={sensors} />
        </div>

        <aside className="sidebar">
          {/* Stats Card */}
          <div className="card">
            <h3><Activity size={20} /> City Vitality</h3>
            <div className="stat-grid">
              <div className="stat-box">
                <div className="stat-value">{stats.avgPm25}</div>
                <div className="stat-label">Avg PM2.5</div>
              </div>
              <div className="stat-box" style={{ background: stats.criticalZones > 0 ? '#fff5f5' : '#f0fff4', borderColor: stats.criticalZones > 0 ? '#feb2b2' : '#9ae6b4' }}>
                <div className="stat-value" style={{ color: stats.criticalZones > 0 ? '#e53e3e' : '#38a169' }}>
                  {stats.criticalZones}
                </div>
                <div className="stat-label">Critical Zones</div>
              </div>
            </div>
          </div>

          {/* Alerts Card */}
          <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <h3><AlertTriangle size={20} /> Live Alerts</h3>
            <div className="alert-list">
              {alerts.length === 0 && <p style={{ color: '#a0aec0', textAlign: 'center', marginTop: '20px' }}>No active alerts. City is clean.</p>}
              {alerts.map((alert, idx) => (
                <div key={idx} className={`alert-item ${alert.level === 'CRITICAL' ? 'alert-critical' : 'alert-warning'}`}>
                  <div className="alert-header">
                    <span>{alert.level}</span>
                    <span className="alert-time">{new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                  <div style={{ fontSize: '0.9rem', color: '#4a5568' }}>
                    Sensor {alert.sensorId} • PM2.5: <strong>{alert.pm25}</strong>
                  </div>
                  {alert.level === 'CRITICAL' && (
                     <button className="dispatch-btn">Dispatch Truck</button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 24-Hour History Graph */}
          <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '350px' }}>
            <h3><TrendingUp size={20} /> 24-Hour History</h3>
            <div style={{ flex: 1, marginTop: '1rem' }}>
              <SensorHistoryGraph />
            </div>
          </div>

          {/* Actions Card */}
          <div className="card">
            <h3>Actions</h3>
            <button className="report-btn" onClick={handleReportIssue}>
              <FileText size={18} />
              Submit Citizen Report
            </button>
            <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px', color: '#718096', fontSize: '0.9rem', background: '#f7fafc', padding: '0.75rem', borderRadius: '6px' }}>
              <Truck size={18} color="#4a5568" />
              <span><strong>3 Sweepers</strong> currently active in Sector 4</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
