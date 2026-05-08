import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutLead } from '@/store/slices/leadAuthSlice';
import {
  fetchLeadAnalytics,
  fetchMonthlyLeads,
  fetchServiceWiseLeads,
  fetchTrendComparison
} from '@/store/slices/leadAnalyticsSlice';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend,
  ArcElement, PointElement, LineElement, Filler
);

const DashboardPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.leadAuth);
  const { summary, monthlyData, serviceWiseData, trendData, loading } = useSelector(state => state.leadAnalytics);

  useEffect(() => {
    if (user?.id) {
      dispatch(fetchLeadAnalytics(user.id));
      dispatch(fetchMonthlyLeads({ leadId: user.id, year: new Date().getFullYear().toString() }));
      dispatch(fetchServiceWiseLeads(user.id));
      dispatch(fetchTrendComparison(user.id));
    }
  }, [dispatch, user?.id]);

  const handleLogout = () => {
    dispatch(logoutLead());
    navigate('/lead/login');
  };

  const trend = summary ? {
    diff: summary.leadsThisMonth - summary.leadsLastMonth,
    percent: summary.leadsLastMonth > 0
      ? (((summary.leadsThisMonth - summary.leadsLastMonth) / summary.leadsLastMonth) * 100).toFixed(1)
      : summary.leadsThisMonth > 0 ? 100 : 0,
    isPositive: summary.leadsThisMonth >= summary.leadsLastMonth
  } : null;

  const chartOptions = { responsive: true, maintainAspectRatio: true, aspectRatio: 2 };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Lead Dashboard</h1>
            <p className="text-gray-500">Welcome, {user?.name}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="flex items-center justify-center min-h-[300px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7e22ce]"></div>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Total Leads</p>
                    <p className="text-3xl font-bold text-gray-800">{summary?.totalLeads || 0}</p>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-full">
                    <svg className="w-6 h-6 text-[#7e22ce]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">This Month</p>
                    <p className="text-3xl font-bold text-gray-800">{summary?.leadsThisMonth || 0}</p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-full">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">vs Last Month</p>
                    <div className="flex items-center gap-2">
                      <p className="text-3xl font-bold text-gray-800">
                        {trend?.isPositive ? '+' : ''}{trend?.diff || 0}
                      </p>
                      {trend?.isPositive
                        ? <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                        : <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
                      }
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${trend?.isPositive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {trend?.percent}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Monthly Leads</h2>
                {monthlyData?.labels?.length > 0
                  ? <Bar data={monthlyData} options={chartOptions} />
                  : <div className="text-center text-gray-400 py-12">No monthly data available</div>
                }
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Leads by Service</h2>
                {serviceWiseData?.labels?.length > 0
                  ? <Doughnut data={serviceWiseData} options={{ ...chartOptions, plugins: { legend: { position: 'bottom' } } }} />
                  : <div className="text-center text-gray-400 py-12">No service data available</div>
                }
              </div>
            </div>

            {/* Trend Chart */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">This Month vs Last Month</h2>
              {trendData?.labels?.length > 0
                ? <Line data={trendData} options={{ ...chartOptions, plugins: { legend: { position: 'top' } } }} />
                : <div className="text-center text-gray-400 py-12">No trend data available</div>
              }
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
