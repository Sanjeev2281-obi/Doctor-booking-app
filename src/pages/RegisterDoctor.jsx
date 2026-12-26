import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { assets, doctorImages, specialityData } from '../assets/assets';

const INITIAL_STATE = {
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
  image: 'doc1',
};

function RegisterDoctor() {
  const navigate = useNavigate();
  const { currency, fetchDoctors } = useContext(AppContext);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const [form, setForm] = useState(INITIAL_STATE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const imageOptions = Object.keys(doctorImages);
  const specialityOptions = specialityData.map((s) => s.speciality);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name.trim() || !form.email.trim() || !form.password || !form.degree.trim() || !form.experience.trim()) {
      setError('Please fill in all required fields.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const numericFees = Number(form.fees);
    if (Number.isNaN(numericFees) || numericFees < 0) {
      setError('Consultation fee must be 0 or greater.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register-doctor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          speciality: form.speciality,
          degree: form.degree.trim(),
          experience: form.experience.trim(),
          fees: numericFees,
          about: form.about.trim(),
          image: form.image,
          available: true,
          address: {
            line1: form.line1.trim(),
            line2: form.line2.trim(),
          },
        }),
      });

      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok) {
        setError((data && data.message) || 'Unable to register doctor. Please check your details.');
        return;
      }

      await fetchDoctors();
      setSuccess('Doctor account created! Redirecting to login...');
      setForm(INITIAL_STATE);
      setTimeout(() => navigate('/login'), 1000);
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] py-10 px-4 flex items-center justify-center">
      <div className="w-full max-w-2xl bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-blue-600">Register as Doctor</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Create your practitioner profile to start receiving patient appointments.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-zinc-600 mb-1">
              Full Name *
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Dr. Priya Nair"
              className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-zinc-600 mb-1">
              Email *
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="priya@clinic.com"
              className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-zinc-600 mb-1">
              Password *
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="reg-speciality" className="block text-xs font-semibold text-zinc-600 mb-1">
              Speciality *
            </label>
            <select
              id="reg-speciality"
              value={form.speciality}
              onChange={(e) => handleChange('speciality', e.target.value)}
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
            <label htmlFor="reg-degree" className="block text-xs font-semibold text-zinc-600 mb-1">
              Degree *
            </label>
            <input
              id="reg-degree"
              type="text"
              required
              value={form.degree}
              onChange={(e) => handleChange('degree', e.target.value)}
              placeholder="MBBS, MD"
              className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="reg-experience" className="block text-xs font-semibold text-zinc-600 mb-1">
              Experience *
            </label>
            <input
              id="reg-experience"
              type="text"
              required
              value={form.experience}
              onChange={(e) => handleChange('experience', e.target.value)}
              placeholder="5 Years"
              className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="reg-fees" className="block text-xs font-semibold text-zinc-600 mb-1">
              Consultation Fee ({currency}) *
            </label>
            <input
              id="reg-fees"
              type="number"
              min={0}
              step="any"
              required
              value={form.fees}
              onChange={(e) => handleChange('fees', e.target.value)}
              placeholder="500"
              className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="reg-image" className="block text-xs font-semibold text-zinc-600 mb-1">
              Profile Image
            </label>
            <div className="flex items-center gap-3">
              <img
                src={doctorImages[form.image] || assets.profile_pic}
                alt="Doctor preview"
                className="w-10 h-10 rounded-full object-cover bg-blue-50 border border-zinc-200 shrink-0"
              />
              <select
                id="reg-image"
                value={form.image}
                onChange={(e) => handleChange('image', e.target.value)}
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
            <label htmlFor="reg-line1" className="block text-xs font-semibold text-zinc-600 mb-1">
              Clinic Address Line 1
            </label>
            <input
              id="reg-line1"
              type="text"
              value={form.line1}
              onChange={(e) => handleChange('line1', e.target.value)}
              placeholder="Street / Clinic Name"
              className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="reg-line2" className="block text-xs font-semibold text-zinc-600 mb-1">
              Clinic Address Line 2
            </label>
            <input
              id="reg-line2"
              type="text"
              value={form.line2}
              onChange={(e) => handleChange('line2', e.target.value)}
              placeholder="City, State"
              className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="reg-about" className="block text-xs font-semibold text-zinc-600 mb-1">
              About Your Practice
            </label>
            <textarea
              id="reg-about"
              rows={3}
              maxLength={2000}
              value={form.about}
              onChange={(e) => handleChange('about', e.target.value)}
              placeholder="Share your clinical background and focus areas..."
              className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="sm:col-span-2 pt-2 flex flex-col gap-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 rounded-xl cursor-pointer transition-colors"
            >
              {loading ? 'Creating Doctor Account...' : 'Register as Doctor'}
            </button>
            <p className="text-center text-xs text-zinc-500">
              Already registered?{' '}
              <Link to="/login" className="text-blue-600 font-semibold hover:underline">
                Login here
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RegisterDoctor;
