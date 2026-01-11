import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import axios from 'axios';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const SensorHistoryGraph = ({ sensorId }) => {
  const [graphData, setGraphData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
    const interval = setInterval(fetchHistory, 300000); // Update every 5 minutes
    return () => clearInterval(interval);
  }, [sensorId]);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/sensors/history${sensorId ? `?sensorId=${sensorId}` : ''}`);
      setGraphData(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching sensor history:', error);
      setLoading(false);
    }
  };

  const chartData = {
    labels: graphData.map(item => {
      const date = new Date(item.timestamp);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }),
    datasets: [
      {
        label: 'PM2.5 (μg/m³)',
        data: graphData.map(item => item.pm25),
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'PM10 (μg/m³)',
        data: graphData.map(item => item.pm10),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: {
            size: 11,
          },
        },
      },
      title: {
        display: true,
        text: sensorId ? `24-Hour History - ${sensorId}` : '24-Hour City Average',
        font: {
          size: 13,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          maxTicksLimit: 8,
          font: {
            size: 10,
          },
        },
      },
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Concentration (μg/m³)',
          font: {
            size: 11,
          },
        },
        ticks: {
          font: {
            size: 10,
          },
        },
      },
    },
  };

  if (loading) {
    return (
      <div className="graph-loading">
        Loading sensor history...
      </div>
    );
  }

  if (graphData.length === 0) {
    return (
      <div className="graph-empty">
        No historical data available
      </div>
    );
  }

  return (
    <div className="graph-container">
      <Line data={chartData} options={options} />
    </div>
  );
};

export default SensorHistoryGraph;