import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { assets, doctorImages } from '../assets/assets';

const FALLBACK_DISCLAIMER =
  'AI recommendations are for guidance only and are not a medical diagnosis. For emergencies, seek immediate medical attention.';

function AiDoctorRecommender() {
  const { currency } = useContext(AppContext);
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const resolveDoctorImage = (imageKey) => {
    if (imageKey && doctorImages[imageKey]) {
      return doctorImages[imageKey];
    }
    return imageKey || assets.profile_pic;
  };

  const handleRecommend = async (e) => {
    e.preventDefault();
    const trimmed = symptoms.trim();

    if (!trimmed) {
      setError('Please describe your symptoms before searching.');
      setResult(null);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/ai/recommend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ symptoms: trimmed }),
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        const message =
          (data && typeof data.message === 'string' && data.message.trim()) ||
          'Unable to get doctor recommendations right now. Please try again.';
        setError(message);
        setResult(null);
        return;
      }

      if (!data || typeof data !== 'object' || !Array.isArray(data.recommendations)) {
        setError('Received an unexpected response from the server. Please try again.');
        setResult(null);
        return;
      }

      setResult(data);
    } catch {
      setError('Unable to reach the recommendation service. Please check your connection and try again.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleBookAppointment = (doctorId) => {
    navigate(`/my-appointment/${doctorId}`);
    window.scrollTo(0, 0);
  };

  return (
    <section className="my-12 md:mx-6 px-4 sm:px-8 py-10 bg-blue-50/70 border border-blue-100 rounded-2xl text-gray-800">
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-3xl font-medium text-gray-900">Find the Right Doctor with AI</h2>
        <p className="mt-2 text-sm text-gray-600">
          Describe your symptoms and our AI will suggest the most suitable medical speciality and available doctors.
        </p>

        <form onSubmit={handleRecommend} className="mt-6 flex flex-col gap-3 text-left">
          <textarea
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="Describe your symptoms..."
            disabled={loading}
            className="w-full rounded-xl border border-blue-200 bg-white p-4 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-xs text-gray-500">
              {result?.disclaimer || FALLBACK_DISCLAIMER}
            </p>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium px-6 py-3 rounded-full cursor-pointer transition-colors whitespace-nowrap"
            >
              {loading ? 'Finding suitable doctors...' : 'Find the Right Doctor'}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 text-left">
            {error}
          </div>
        )}
      </div>

      {result && (
        <div className="mt-8 max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-blue-200">
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500">Recommended Speciality</p>
              <h3 className="text-2xl font-medium text-blue-700">{result.speciality}</h3>
            </div>
            {result.note && (
              <p className="text-sm text-gray-700 bg-white border border-blue-100 rounded-lg px-4 py-2 sm:max-w-md">
                {result.note}
              </p>
            )}
          </div>

          {result.recommendations.length === 0 ? (
            <div className="mt-6 rounded-xl bg-white border border-blue-100 p-6 text-center">
              <p className="text-sm text-gray-700">
                No suitable available doctors were found for this speciality right now.
              </p>
              <button
                type="button"
                onClick={() => {
                  navigate('/doctors');
                  window.scrollTo(0, 0);
                }}
                className="mt-4 bg-blue-100 hover:bg-blue-200 text-gray-900 text-sm px-6 py-2.5 rounded-full cursor-pointer transition-colors"
              >
                Browse All Doctors
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {result.recommendations.map(({ doctor, reason }) => (
                <div
                  key={doctor.id}
                  className="bg-white border border-blue-200 rounded-xl overflow-hidden flex flex-col justify-between hover:-translate-y-1 transition-all duration-300"
                >
                  <div>
                    <img
                      className="w-full bg-blue-100 object-cover"
                      src={resolveDoctorImage(doctor.image)}
                      alt={doctor.name}
                    />
                    <div className="p-4">
                      <div className="flex items-center gap-2 text-xs text-green-600">
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        <span>{doctor.available ? 'Available' : 'Unavailable'}</span>
                      </div>
                      <h4 className="mt-1 text-lg font-medium text-gray-900">{doctor.name}</h4>
                      <p className="text-sm text-blue-700">{doctor.speciality}</p>
                      <div className="mt-2 flex items-center justify-between text-xs text-gray-600">
                        <span>{doctor.experience}</span>
                        <span className="font-medium text-gray-800">
                          {currency}
                          {doctor.fees}
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-gray-600 bg-blue-50/70 rounded-lg p-3">
                        {reason}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4">
                    <button
                      type="button"
                      onClick={() => handleBookAppointment(doctor.id)}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2.5 rounded-full cursor-pointer transition-colors"
                    >
                      Book Appointment
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default AiDoctorRecommender;
