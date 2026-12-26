import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { assets, doctorImages, specialityData } from '../assets/assets';

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  speciality: 'General physician',
  degree: 'MBBS',
  experience: '1 Year',
  fees: '',
  about: '',
  line1: '',
  line2: '',
  available: true,
  image: 'doc1',
};

function AdminDashboard() {
  const navigate = useNavigate();
  const { currency, fetchDoctors } = useContext(AppContext);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const [doctors, setDoctors] = useState([]);
  const [subscriptionsByDoctorId, setSubscriptionsByDoctorId] = useState({});
  const [stats, setStats] = useState({
    totalDoctors: 0,
    availableDoctors: 0,
    totalPatients: 0,
    totalAppointments: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [creating, setCreating] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const imageOptions = Object.keys(doctorImages);
  const specialityOptions = specialityData.map((item) => item.speciality);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    localStorage.removeItem('loggedInUser');
    navigate('/', { replace: true });
  };

  const resolveDoctorImage = (imageKey) => {
    if (imageKey && doctorImages[imageKey]) {
      return doctorImages[imageKey];
    }
    return imageKey || assets.profile_pic;
  };

  const loadDashboardData = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      handleLogout();
      return;
    }

    setLoading(true);
    try {
      const [statsRes, doctorsRes, subsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/admin/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_BASE_URL}/api/doctors`),
        fetch(`${API_BASE_URL}/api/admin/subscriptions`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (statsRes.status === 401) {
        handleLogout();
        return;
      }

      if (statsRes.status === 403) {
        setFeedback({ type: 'error', message: 'You do not have permission to view admin statistics.' });
        return;
      }

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats({
          totalDoctors: statsData.totalDoctors || 0,
          availableDoctors: statsData.availableDoctors || 0,
          totalPatients: statsData.totalPatients || 0,
          totalAppointments: statsData.totalAppointments || 0,
        });
      }

      if (doctorsRes.ok) {
        const doctorsData = await doctorsRes.json();
        setDoctors(Array.isArray(doctorsData) ? doctorsData : []);
      }

      if (subsRes.ok) {
        const subsData = await subsRes.json();
        const mapped = {};
        if (Array.isArray(subsData)) {
          subsData.forEach((s) => {
            mapped[s.doctorId] = s;
          });
        }
        setSubscriptionsByDoctorId(mapped);
      }
    } catch {
      setFeedback({ type: 'error', message: 'Unable to load admin dashboard data.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleFormChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreateDoctor = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    if (!form.name.trim() || !form.email.trim() || !form.password || !form.degree.trim() || !form.experience.trim()) {
      setFeedback({ type: 'error', message: 'Please fill in all required doctor fields.' });
      return;
    }

    if (form.password.length < 6) {
      setFeedback({ type: 'error', message: 'Password must be at least 6 characters.' });
      return;
    }

    const numericFees = Number(form.fees);
    if (Number.isNaN(numericFees) || numericFees < 0) {
      setFeedback({ type: 'error', message: 'Consultation fee must be 0 or greater.' });
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      handleLogout();
      return;
    }

    setCreating(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        speciality: form.speciality,
        degree: form.degree.trim(),
        experience: form.experience.trim(),
        fees: numericFees,
        about: form.about.trim(),
        image: form.image,
        available: form.available,
        address: {
          line1: form.line1.trim(),
          line2: form.line2.trim(),
        },
      };

      const res = await fetch(`${API_BASE_URL}/api/doctors`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        handleLogout();
        return;
      }

      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok) {
        const message =
          (data && typeof data.message === 'string' && data.message.trim()) ||
          'Unable to create doctor. Please check your input and try again.';
        setFeedback({ type: 'error', message });
        return;
      }

      setFeedback({ type: 'success', message: `${data?.name || 'Doctor'} added successfully.` });
      setForm(INITIAL_FORM);
      setShowAddForm(false);
      await Promise.all([loadDashboardData(), fetchDoctors()]);
    } catch {
      setFeedback({ type: 'error', message: 'Network error while creating doctor.' });
    } finally {
      setCreating(false);
    }
  };

  const handleToggleAvailability = async (doctorId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      handleLogout();
      return;
    }

    setTogglingId(doctorId);
    setFeedback({ type: '', message: '' });

    try {
      const res = await fetch(`${API_BASE_URL}/api/doctors/${doctorId}/availability`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        handleLogout();
        return;
      }

      if (!res.ok) {
        setFeedback({ type: 'error', message: 'Unable to update doctor availability.' });
        return;
      }

      await Promise.all([loadDashboardData(), fetchDoctors()]);
    } catch {
      setFeedback({ type: 'error', message: 'Network error while updating availability.' });
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <header className="h-16 bg-white border-b border-zinc-200 px-4 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xl sm:text-2xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            CAREFLOW
          </span>
          <span className="text-xs px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded-full font-bold">
            ADMIN
          </span>
          <h1 className="hidden sm:block text-base font-semibold text-zinc-800 ml-2">
            Admin Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setFeedback({ type: '', message: '' });
              setShowAddForm((prev) => !prev);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-medium px-4 py-2 rounded-full cursor-pointer transition-colors"
          >
            {showAddForm ? 'Close Form' : '+ Add Doctor'}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 rounded-full border border-red-200 text-red-600 hover:bg-red-50 text-xs sm:text-sm font-medium cursor-pointer transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-6">
        <div className="sm:hidden">
          <h1 className="text-xl font-bold text-zinc-900">Admin Dashboard</h1>
        </div>

        {feedback.message && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`rounded-xl border px-4 py-3 text-sm ${
              feedback.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}
          >
            {feedback.message}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs">
            <p className="text-xs uppercase font-bold text-zinc-400 tracking-wider">Total Doctors</p>
            <p className="mt-2 text-3xl font-bold text-zinc-900">{stats.totalDoctors}</p>
          </div>
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs">
            <p className="text-xs uppercase font-bold text-zinc-400 tracking-wider">Available Doctors</p>
            <p className="mt-2 text-3xl font-bold text-emerald-600">{stats.availableDoctors}</p>
          </div>
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs">
            <p className="text-xs uppercase font-bold text-zinc-400 tracking-wider">Total Patients</p>
            <p className="mt-2 text-3xl font-bold text-blue-600">{stats.totalPatients}</p>
          </div>
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs">
            <p className="text-xs uppercase font-bold text-zinc-400 tracking-wider">Total Appointments</p>
            <p className="mt-2 text-3xl font-bold text-zinc-900">{stats.totalAppointments}</p>
          </div>
        </div>

        {/* Add Doctor Form */}
        {showAddForm && (
          <section className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4 mb-5">
              <div>
                <h2 className="text-lg font-bold text-zinc-900">Add New Doctor</h2>
                <p className="text-xs text-zinc-500">Create a verified practitioner account in PostgreSQL.</p>
              </div>
            </div>

            <form onSubmit={handleCreateDoctor} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <label htmlFor="doc-name" className="block text-xs font-semibold text-zinc-600 mb-1">
                  Doctor Name *
                </label>
                <input
                  id="doc-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  placeholder="Dr. John Smith"
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="doc-email" className="block text-xs font-semibold text-zinc-600 mb-1">
                  Email *
                </label>
                <input
                  id="doc-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => handleFormChange('email', e.target.value)}
                  placeholder="john@example.com"
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="doc-password" className="block text-xs font-semibold text-zinc-600 mb-1">
                  Password *
                </label>
                <input
                  id="doc-password"
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => handleFormChange('password', e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="doc-speciality" className="block text-xs font-semibold text-zinc-600 mb-1">
                  Speciality *
                </label>
                <select
                  id="doc-speciality"
                  value={form.speciality}
                  onChange={(e) => handleFormChange('speciality', e.target.value)}
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-blue-500"
                >
                  {specialityOptions.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="doc-degree" className="block text-xs font-semibold text-zinc-600 mb-1">
                  Degree *
                </label>
                <input
                  id="doc-degree"
                  type="text"
                  required
                  value={form.degree}
                  onChange={(e) => handleFormChange('degree', e.target.value)}
                  placeholder="MBBS, MD"
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="doc-experience" className="block text-xs font-semibold text-zinc-600 mb-1">
                  Experience *
                </label>
                <input
                  id="doc-experience"
                  type="text"
                  required
                  value={form.experience}
                  onChange={(e) => handleFormChange('experience', e.target.value)}
                  placeholder="5 Years"
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="doc-fees" className="block text-xs font-semibold text-zinc-600 mb-1">
                  Consultation Fee ({currency}) *
                </label>
                <input
                  id="doc-fees"
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={form.fees}
                  onChange={(e) => handleFormChange('fees', e.target.value)}
                  placeholder="500"
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="doc-image" className="block text-xs font-semibold text-zinc-600 mb-1">
                  Doctor Image
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={resolveDoctorImage(form.image)}
                    alt="Selected doctor preview"
                    className="w-10 h-10 rounded-full object-cover bg-blue-50 border border-zinc-200 shrink-0"
                  />
                  <select
                    id="doc-image"
                    value={form.image}
                    onChange={(e) => handleFormChange('image', e.target.value)}
                    className="w-full border border-zinc-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-blue-500"
                  >
                    {imageOptions.map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="doc-line1" className="block text-xs font-semibold text-zinc-600 mb-1">
                  Address Line 1
                </label>
                <input
                  id="doc-line1"
                  type="text"
                  value={form.line1}
                  onChange={(e) => handleFormChange('line1', e.target.value)}
                  placeholder="Clinic street or area"
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="doc-line2" className="block text-xs font-semibold text-zinc-600 mb-1">
                  Address Line 2
                </label>
                <input
                  id="doc-line2"
                  type="text"
                  value={form.line2}
                  onChange={(e) => handleFormChange('line2', e.target.value)}
                  placeholder="City, State"
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="doc-about" className="block text-xs font-semibold text-zinc-600 mb-1">
                  About
                </label>
                <textarea
                  id="doc-about"
                  rows={3}
                  maxLength={2000}
                  value={form.about}
                  onChange={(e) => handleFormChange('about', e.target.value)}
                  placeholder="Brief clinical background and areas of focus..."
                  className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                <label className="inline-flex items-center gap-2 text-sm text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.available}
                    onChange={(e) => handleFormChange('available', e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded border-zinc-300"
                  />
                  <span>Available for appointments</span>
                </label>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setForm(INITIAL_FORM);
                      setShowAddForm(false);
                    }}
                    className="px-4 py-2 rounded-full border border-zinc-300 text-zinc-700 hover:bg-zinc-50 text-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium px-6 py-2 rounded-full cursor-pointer transition-colors disabled:cursor-not-allowed"
                  >
                    {creating ? 'Creating Doctor...' : 'Create Doctor'}
                  </button>
                </div>
              </div>
            </form>
          </section>
        )}

        {/* Doctor Management Table */}
        <section className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-bold text-zinc-900">Doctor Directory</h2>
              <p className="text-xs text-zinc-500">Manage doctors stored in PostgreSQL.</p>
            </div>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-zinc-500">Loading doctors...</p>
          ) : doctors.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-500">No doctors found.</p>
          ) : (
            <div className="overflow-x-auto border border-zinc-100 rounded-xl">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                    <th className="p-3 font-semibold">Doctor</th>
                    <th className="p-3 font-semibold">Speciality</th>
                    <th className="p-3 font-semibold">Experience</th>
                    <th className="p-3 font-semibold">Fees</th>
                    <th className="p-3 font-semibold">Plan</th>
                    <th className="p-3 font-semibold">Availability</th>
                    <th className="p-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {doctors.map((doc) => (
                    <tr key={doc.id} className="hover:bg-zinc-50/70">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveDoctorImage(doc.image)}
                            alt={doc.name}
                            className="w-10 h-10 rounded-full object-cover bg-blue-50 shrink-0"
                          />
                          <div>
                            <p className="font-medium text-zinc-900">{doc.name}</p>
                            <p className="text-xs text-zinc-500">{doc.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-zinc-700">{doc.speciality}</td>
                      <td className="p-3 text-zinc-600">{doc.experience}</td>
                      <td className="p-3 font-medium text-zinc-900">
                        {currency}
                        {doc.fees}
                      </td>
                      <td className="p-3">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                          {subscriptionsByDoctorId[doc.id]?.plan || 'FREE'}
                        </span>
                      </td>
                      <td className="p-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            doc.available
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-zinc-100 text-zinc-600 border border-zinc-200'
                          }`}
                        >
                          {doc.available ? 'Available' : 'Unavailable'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          disabled={togglingId === doc.id}
                          onClick={() => handleToggleAvailability(doc.id)}
                          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-300 hover:bg-zinc-100 text-zinc-700 cursor-pointer disabled:opacity-50"
                        >
                          {togglingId === doc.id
                            ? 'Updating...'
                            : doc.available
                              ? 'Mark Unavailable'
                              : 'Mark Available'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
