import React, { useEffect, useState } from 'react';
import { useNavigate, Link, Outlet, useLocation } from 'react-router-dom';
import MockAdBanner from '../components/MockAdBanner';

function DoctorDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState(null);
  const [stats, setStats] = useState({
    totalAppointments: 0,
    todaysAppointments: 0,
    totalRevenue: 0,
    patientCount: 0,
    paidAppointments: 0,
    unpaidAppointments: 0
  });

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const doctorName = user.name || "Dr. Richard James";

  // Check if we are on sub-pages (Doctors, Profile, or Subscription)
  const isSubPage =
    location.pathname.includes('/doctors') ||
    location.pathname.includes('/profile') ||
    location.pathname.includes('/subscription');

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("loggedInUser");
    navigate("/login");
  };

  // Fetch dashboard stats from secure API
  const fetchDashboardData = async () => {
    if (!user.id) return;
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/doctors/${user.id}/dashboard`, {
        method: "GET",
        headers:{
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        }
      });
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments || []);
        setStats({
          totalAppointments: data.totalAppointments || 0,
          todaysAppointments: data.todaysAppointments || 0,
          totalRevenue: data.totalRevenue || 0,
          patientCount: data.patientCount || 0,
          paidAppointments: data.paidAppointments || 0,
          unpaidAppointments: data.unpaidAppointments || 0
        });
      } else if (res.status === 401) {
        handleLogout();
      } else if (res.status === 403) {
        console.warn("Access denied to doctor dashboard");
      } else {
        console.warn("Failed to fetch dashboard statistics from backend");
      }
    } catch (err) {
      console.error("Error fetching dashboard statistics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleUpdateStatus = async (appointmentId, nextStatus) => {
    const token = localStorage.getItem("token");
    setUpdatingId(appointmentId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/appointments/${appointmentId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.status === 401) {
        handleLogout();
        return;
      }
      if (res.ok) {
        const updated = await res.json();
        setAppointments(prev => prev.map(app => (app.id === appointmentId ? updated : app)));
      }
    } catch (err) {
      console.error("Error updating appointment status:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  // Search and filter appointments
  const filteredAppointments = appointments.filter(app => {
    const matchesSearch =
      (app.userEmail || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (app.doctorName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const appStatus = (app.status || 'BOOKED').toUpperCase();
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'PENDING' && appStatus === 'BOOKED') ||
      (statusFilter === 'UPCOMING' && appStatus === 'CONFIRMED') ||
      (statusFilter === 'COMPLETED' && appStatus === 'COMPLETED') ||
      (statusFilter === 'CANCELLED' && (appStatus === 'CANCELLED' || appStatus === 'REJECTED'));
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-zinc-50 flex">
      {/* Sidebar Component */}
      <aside className="w-64 bg-white border-r border-zinc-200 hidden md:flex flex-col justify-between shrink-0">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <span className="text-2xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              CAREFLOW
            </span>
            <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full font-bold">
              DOCTOR
            </span>
          </div>

          <nav className="flex flex-col gap-1.5">
            <Link
              to="/doctor-dashboard"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                !isSubPage
                  ? "bg-blue-50 text-blue-600"
                  : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
              }`}
            >
              📊 Dashboard
            </Link>
            <Link
              to="/doctor-dashboard/doctors"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                location.pathname.includes('/doctors')
                  ? "bg-blue-50 text-blue-600"
                  : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
              }`}
            >
              👨‍⚕️ Doctors
            </Link>
            <Link
              to="/doctor-dashboard/profile"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                location.pathname.includes('/profile')
                  ? "bg-blue-50 text-blue-600"
                  : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
              }`}
            >
              👤 Profile
            </Link>
            <Link
              to="/doctor-dashboard/subscription"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                location.pathname.includes('/subscription')
                  ? "bg-blue-50 text-blue-600"
                  : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
              }`}
            >
              💎 Subscription
            </Link>
          </nav>
        </div>

        <div className="p-6 border-t border-zinc-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-semibold cursor-pointer active:scale-95 transition-all"
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-zinc-200 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-2 md:hidden">
            <span className="text-xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              CAREFLOW
            </span>
          </div>
          <div className="hidden md:block">
            <h1 className="text-lg font-bold text-zinc-900">Doctor Control Console</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-zinc-700 bg-zinc-100 px-3 py-1.5 rounded-full">
              👨‍⚕️ Welcome, <span className="text-blue-600 font-extrabold">{doctorName}</span>
            </span>
            <button 
              onClick={handleLogout}
              className="md:hidden p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
            >
              🚪
            </button>
          </div>
        </header>

        {/* Dynamic Route Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {isSubPage ? (
            <Outlet />
          ) : (
            // Core Dashboard Content
            <div className="flex flex-col gap-6">
              {/* Responsive Layout Navigation on Mobile */}
              <div className="md:hidden flex bg-white border border-zinc-200 rounded-xl p-1 mb-2 text-xs">
                <Link to="/doctor-dashboard" className="flex-1 py-2 text-center rounded-lg font-bold bg-blue-50 text-blue-600">📊 Dash</Link>
                <Link to="/doctor-dashboard/doctors" className="flex-1 py-2 text-center rounded-lg font-medium text-zinc-600">👨‍⚕️ Docs</Link>
                <Link to="/doctor-dashboard/profile" className="flex-1 py-2 text-center rounded-lg font-medium text-zinc-600">👤 Profile</Link>
                <Link to="/doctor-dashboard/subscription" className="flex-1 py-2 text-center rounded-lg font-medium text-zinc-600">💎 Plan</Link>
              </div>

              {/* Header Title */}
              <div>
                <h2 className="text-2xl font-black text-zinc-900 tracking-tight">Practice Dashboard</h2>
                <p className="text-zinc-500 text-sm">Real-time indicators and appointments database overview.</p>
              </div>

              {/* Analytics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {/* 1. Total Patients */}
                <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase font-extrabold text-zinc-400 tracking-wider">Unique Patients</span>
                    <span className="p-2 bg-blue-50 text-blue-600 rounded-xl font-bold text-lg">👥</span>
                  </div>
                  <div className="text-3xl font-black text-zinc-900">{stats.patientCount}</div>
                  <p className="text-zinc-400 text-xs mt-1.5">Unique patient consultations</p>
                </div>

                {/* 2. Bookings */}
                <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase font-extrabold text-zinc-400 tracking-wider">Total Bookings</span>
                    <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-lg font-mono">📅</span>
                  </div>
                  <div className="text-3xl font-black text-zinc-900">{stats.totalAppointments}</div>
                  <p className="text-zinc-400 text-xs mt-1.5">Assigned to your clinic</p>
                </div>

                {/* 3. Today's Appointments */}
                <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase font-extrabold text-zinc-400 tracking-wider">Today's Bookings</span>
                    <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl font-bold text-lg">⚡</span>
                  </div>
                  <div className="text-3xl font-black text-zinc-900">{stats.todaysAppointments}</div>
                  <p className="text-zinc-400 text-xs mt-1.5">For {new Date().toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</p>
                </div>

                {/* 4. Revenue */}
                <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase font-extrabold text-zinc-400 tracking-wider">Total Revenue</span>
                    <span className="p-2 bg-amber-50 text-amber-600 rounded-xl font-bold text-lg">₹</span>
                  </div>
                  <div className="text-3xl font-black text-zinc-900">₹{stats.totalRevenue}</div>
                  <p className="text-zinc-400 text-xs mt-1.5">Based on paid bookings</p>
                </div>
              </div>

              {/* Main Content Split: Appointments and Statistics Widgets */}
              <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
                {/* Booked Appointments Table */}
                <div className="xl:col-span-3 bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-extrabold text-zinc-900 text-lg">Active Bookings</h3>
                      <p className="text-xs text-zinc-400">Total matched: {filteredAppointments.length} bookings</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {['ALL', 'PENDING', 'UPCOMING', 'COMPLETED', 'CANCELLED'].map(tab => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setStatusFilter(tab)}
                          className={`text-xs px-2.5 py-1.5 rounded-lg font-medium cursor-pointer transition-colors ${
                            statusFilter === tab
                              ? 'bg-blue-600 text-white'
                              : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                          }`}
                        >
                          {tab === 'ALL' ? 'All' : tab.charAt(0) + tab.slice(1).toLowerCase()}
                        </button>
                      ))}
                      <input 
                        type="text"
                        placeholder="Search patient email..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="text-xs border border-zinc-300 rounded-lg p-2 outline-none focus:border-blue-500 w-full sm:w-44 bg-zinc-50"
                      />
                    </div>
                  </div>

                  {/* Appointments Table */}
                  <div className="overflow-x-auto border border-zinc-100 rounded-xl">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="bg-zinc-50 border-b border-zinc-200">
                          <th className="p-3 text-xs uppercase font-extrabold text-zinc-500 tracking-wider">Patient Email</th>
                          <th className="p-3 text-xs uppercase font-extrabold text-zinc-500 tracking-wider">Date & Time</th>
                          <th className="p-3 text-xs uppercase font-extrabold text-zinc-500 tracking-wider text-center">Payment</th>
                          <th className="p-3 text-xs uppercase font-extrabold text-zinc-500 tracking-wider text-center">Status</th>
                          <th className="p-3 text-xs uppercase font-extrabold text-zinc-500 tracking-wider text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {loading ? (
                          <tr>
                            <td colSpan={5} className="p-8 text-center text-zinc-400">
                              <span className="inline-block animate-spin mr-2">⏳</span> Loading appointments from database...
                            </td>
                          </tr>
                        ) : filteredAppointments.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-8 text-center text-zinc-400">
                              No appointments found.
                            </td>
                          </tr>
                        ) : (
                          filteredAppointments.map(app => {
                            const isPaid = app.paymentStatus?.toUpperCase() === "PAID";
                            const appStatus = (app.status || "BOOKED").toUpperCase();
                            return (
                              <tr key={app.id} className="hover:bg-zinc-50/50 transition-colors">
                                <td className="p-3 font-semibold text-zinc-900">{app.userEmail}</td>
                                <td className="p-3 text-zinc-600 font-mono text-xs">{app.date} · {app.time}</td>
                                <td className="p-3 text-center">
                                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                    isPaid 
                                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                                      : "bg-amber-50 text-amber-700 border border-amber-200"
                                  }`}>
                                    {isPaid ? "PAID" : "UNPAID"}
                                  </span>
                                </td>
                                <td className="p-3 text-center">
                                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                    appStatus === "CONFIRMED"
                                      ? "bg-blue-50 text-blue-700 border border-blue-200"
                                      : appStatus === "COMPLETED"
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                        : appStatus === "REJECTED" || appStatus === "CANCELLED"
                                          ? "bg-red-50 text-red-700 border border-red-200"
                                          : "bg-zinc-100 text-zinc-700 border border-zinc-200"
                                  }`}>
                                    {appStatus}
                                  </span>
                                </td>
                                <td className="p-3 text-right">
                                  <div className="inline-flex items-center gap-1.5">
                                    {appStatus === "BOOKED" && (
                                      <>
                                        <button
                                          type="button"
                                          disabled={updatingId === app.id}
                                          onClick={() => handleUpdateStatus(app.id, "CONFIRMED")}
                                          className="px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer disabled:opacity-50"
                                        >
                                          Accept
                                        </button>
                                        <button
                                          type="button"
                                          disabled={updatingId === app.id}
                                          onClick={() => handleUpdateStatus(app.id, "REJECTED")}
                                          className="px-2.5 py-1 rounded-md text-xs font-semibold border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-50"
                                        >
                                          Reject
                                        </button>
                                      </>
                                    )}
                                    {(appStatus === "BOOKED" || appStatus === "CONFIRMED") && (
                                      <button
                                        type="button"
                                        disabled={updatingId === app.id}
                                        onClick={() => handleUpdateStatus(app.id, "COMPLETED")}
                                        className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-50"
                                      >
                                        Complete
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Billing & Appointment Statistics Widget */}
                <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                  <div>
                    <h3 className="font-extrabold text-zinc-900 text-lg">Billing & Stats</h3>
                    <p className="text-xs text-zinc-400">Detailed overview of booking status</p>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-xs">🟢</span>
                        <div className="text-sm">
                          <div className="font-bold text-zinc-800">Paid Bookings</div>
                          <div className="text-xs text-zinc-400">Settled consults</div>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-black">
                        {stats.paidAppointments} Paid
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-xs">🟡</span>
                        <div className="text-sm">
                          <div className="font-bold text-zinc-800">Unpaid Bookings</div>
                          <div className="text-xs text-zinc-400">Pending settlement</div>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 bg-amber-50 text-amber-800 rounded-lg text-xs font-black">
                        {stats.unpaidAppointments} Unpaid
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-xs">📅</span>
                        <div className="text-sm">
                          <div className="font-bold text-zinc-800">Today's Bookings</div>
                          <div className="text-xs text-zinc-400">Scheduled for today</div>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 bg-blue-50 text-blue-800 rounded-lg text-xs font-black">
                        {stats.todaysAppointments} Today
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-xs">📊</span>
                        <div className="text-sm">
                          <div className="font-bold text-zinc-800">Total Consults</div>
                          <div className="text-xs text-zinc-400">Cumulative volume</div>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 bg-purple-50 text-purple-800 rounded-lg text-xs font-black">
                        {stats.totalAppointments} Bookings
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sponsored Practice Tools */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <MockAdBanner adKey="software" variant="card" />
                <MockAdBanner adKey="equipment" variant="card" />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default DoctorDashboard;
