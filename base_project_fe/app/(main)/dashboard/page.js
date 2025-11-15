'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { Card } from 'primereact/card';
import { Chart } from 'primereact/chart';
import { ProgressSpinner } from 'primereact/progressspinner';

export default function Dashboard() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const [loading, setLoading] = useState(false);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalRelations, setTotalRelations] = useState(0);

  const [chartBar, setChartBar] = useState(null);
  const [chartPie, setChartPie] = useState(null);
  const [chartOptions, setChartOptions] = useState({});

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const users = await axios.get(`${API_URL}/users`);
      const relations = await axios.get(`${API_URL}/relations`);

      const userCount = users.data.data.length;
      const relationCount = relations.data.data.length;

      setTotalUsers(userCount);
      setTotalRelations(relationCount);

      // === Chart Bar ===
      setChartBar({
        labels: ['Users', 'Relations'],
        datasets: [
          {
            label: 'Total Data',
            backgroundColor: ['#42A5F5', '#FFA726'],
            data: [userCount, relationCount],
          },
        ],
      });

      // === Chart Pie ===
      setChartPie({
        labels: ['Users', 'Relations'],
        datasets: [
          {
            data: [userCount, relationCount],
            backgroundColor: ['#42A5F5', '#FFA726'],
            hoverBackgroundColor: ['#64B5F6', '#FFB74D'],
          },
        ],
      });

      setChartOptions({
        plugins: {
          legend: { position: 'bottom' },
        },
        responsive: true,
        maintainAspectRatio: false,
      });

    } catch (err) {
      console.error('Gagal fetch dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return (
    <div className="grid">

      {/* === CARD STATISTIK === */}
      <div className="col-12 md:col-6">
        <Card className="shadow-2">
          <h2 className="text-center">{totalUsers}</h2>
          <p className="text-center text-500 m-0">Total Users</p>
        </Card>
      </div>

      <div className="col-12 md:col-6">
        <Card className="shadow-2">
          <h2 className="text-center">{totalRelations}</h2>
          <p className="text-center text-500 m-0">Total Relations</p>
        </Card>
      </div>

      {/* === CHART BAR === */}
      <div className="col-12 md:col-6">
        <Card title="Statistik Users & Relations">
          {chartBar ? (
            <div style={{ height: '300px' }}>
              <Chart type="bar" data={chartBar} options={chartOptions} className="w-full h-full" />
            </div>
          ) : (
            <div className="flex justify-content-center p-5">
              <ProgressSpinner />
            </div>
          )}
        </Card>
      </div>

      {/* === CHART DONUT === */}
      <div className="col-12 md:col-6">
        <Card title="Perbandingan Users & Relations">
          {chartPie ? (
            <div style={{ height: '300px' }}>
              <Chart type="doughnut" data={chartPie} options={chartOptions} className="w-full h-full" />
            </div>
          ) : (
            <div className="flex justify-content-center p-5">
              <ProgressSpinner />
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
