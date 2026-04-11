import React from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import CountUp from "react-countup";
import { PlusCircle, Calendar, Users, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import useOwnerDashboard from "@hooks/owner/useOwnerDashboard";
import DashboardSkeleton from "./DashboardSkeleton";

const QuickAction = ({ to, label, icon: Icon, color }) => (
  <Link to={to} className={`flex items-center p-4 bg-base-100 rounded-xl shadow-sm hover:shadow-md transition-all border-l-4 ${color}`}>
    <div className="p-3 rounded-full bg-base-200 mr-4">
      <Icon size={24} className="text-base-content" />
    </div>
    <span className="font-semibold">{label}</span>
  </Link>
);

const OwnerDashboard = () => {
  const { dashboardData, loading, error } = useOwnerDashboard();

  if (loading) return <DashboardSkeleton />;
  if (error) return <div className="alert alert-error shadow-lg">{error}</div>;

  const { totalBookings, totalRevenue, bookingsPerTurf, revenueOverTime } = dashboardData;

  const revenueChartData = revenueOverTime.map((item) => ({
    date: new Date(item._id).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    revenue: item.revenue,
  }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-base-content">Welcome back, Owner</h1>
        <div className="badge badge-primary badge-outline gap-2 p-4">
          <TrendingUp size={16} /> Dashboard Live
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Bookings" value={totalBookings} icon="📅" trend="+5% this week" />
        <StatCard title="Revenue" value={totalRevenue} icon="💰" prefix="₹" trend="+12% total" />
        <StatCard title="Active Turfs" value={bookingsPerTurf.length} icon="🏟️" />
        <StatCard title="Avg. Monthly" value={totalRevenue / 12} icon="📈" prefix="₹" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-xl font-bold mb-2">Quick Actions</h2>
          <QuickAction to="/owner/add-turf" label="Add New Turf" icon={PlusCircle} color="border-primary" />
          <QuickAction to="/owner/offline-bookings" label="New Offline Booking" icon={Users} color="border-secondary" />
          <QuickAction to="/owner/bookings" label="View All Bookings" icon={Calendar} color="border-accent" />
        </div>

        <div className="lg:col-span-2 bg-base-100 p-6 rounded-2xl shadow-sm border border-base-300">
          <h2 className="text-xl font-bold mb-6">Revenue Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueChartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
              />
              <Line type="monotone" dataKey="revenue" stroke="hsl(var(--p))" strokeWidth={3} dot={{ r: 4, fill: 'hsl(var(--p))' }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, prefix = "", trend }) => (
  <div className="bg-base-100 p-6 rounded-2xl shadow-sm border border-base-300 relative overflow-hidden">
    <div className="flex items-center justify-between mb-4">
      <span className="text-3xl">{icon}</span>
      {trend && <span className="text-xs font-bold text-success bg-success/10 px-2 py-1 rounded-full">{trend}</span>}
    </div>
    <h2 className="text-sm font-medium text-base-content/60 uppercase tracking-wider">{title}</h2>
    <p className="text-3xl font-black mt-1">
      {prefix}<CountUp end={value || 0} duration={2} separator="," />
    </p>
  </div>
);

export default OwnerDashboard;