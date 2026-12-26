import React, { useContext, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { assets, doctorImages } from '../assets/assets';

const FALLBACK_DISCLAIMER =
  'AI recommendations are for guidance only and are not a medical diagnosis. For emergencies, seek immediate medical attention.';

function AiDoctorRecommender() {
  const { currency } = useContext(AppContext);
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const textareaRef = useRef(null);

  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [resultVersion, setResultVersion] = useState(0);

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
          'Please try again, or browse doctors by speciality.';
        setError(message);
        setResult(null);
        return;
      }

      if (!data || typeof data !== 'object' || !Array.isArray(data.recommendations)) {
        setError('Please try again, or browse doctors by speciality.');
        setResult(null);
        return;
      }

      setResult(data);
      setResultVersion((prev) => prev + 1);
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

  const handleTryAgain = () => {
    setError('');
    textareaRef.current?.focus();
  };

  return (
    <section
      aria-labelledby="ai-doctor-finder-heading"
      className="my-10 sm:my-14 md:mx-6 px-4 sm:px-8 py-8 sm:py-12 bg-gradient-to-b from-blue-50/60 to-white border border-slate-200/90 rounded-2xl text-gray-800"
    >
      <div className="max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200/80 px-3 py-1 text-xs font-medium text-blue-700">
          <span aria-hidden="true">✦</span>
          <span>AI-powered</span>
        </div>

        <h2
          id="ai-doctor-finder-heading"
          className="mt-3 text-2xl sm:text-3xl font-medium tracking-tight text-gray-900"
        >
          Find the right doctor with AI
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
          Describe what you&apos;re experiencing and we&apos;ll suggest the most suitable speciality and available doctors.
        </p>

        <form onSubmit={handleRecommend} className="mt-6 text-left">
          <label htmlFor="ai-symptom-input" className="sr-only">
            Describe your symptoms
          </label>

          <div
            className={`relative overflow-hidden rounded-xl bg-white border transition-all duration-200 shadow-xs ${
              loading
                ? 'border-blue-300 ring-4 ring-blue-500/10'
                : 'border-slate-200 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10'
            }`}
          >
            {loading && (
              <div
                aria-hidden="true"
                className="h-0.5 w-full ai-shimmer-bar"
              />
            )}

            <textarea
              ref={textareaRef}
              id="ai-symptom-input"
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Describe your symptoms, such as fever, cough, headache..."
              disabled={loading}
              className="w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-sm sm:text-base text-gray-900 placeholder-slate-400 focus:outline-none disabled:text-slate-500"
            />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 pb-3.5 pt-2 border-t border-slate-100">
              <p className="text-xs text-slate-500">
                Example: I have fever, cough and sore throat.
              </p>

              <button
                type="submit"
                disabled={loading}
                aria-busy={loading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium px-5 py-2.5 rounded-full cursor-pointer transition-all duration-200 hover:shadow-sm hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:translate-y-0 whitespace-nowrap"
              >
                {loading ? (
                  <>
                    <svg
                      className="h-4 w-4 animate-spin text-white"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="3"
                      />
                      <path
                        className="opacity-90"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    <span>Analyzing your symptoms...</span>
                  </>
                ) : (
                  <>
                    <span>Find the Right Doctor</span>
                    <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-500 text-center leading-relaxed">
            {result?.disclaimer || FALLBACK_DISCLAIMER}
          </p>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 text-left ai-fade-up"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  Unable to get recommendations
                </h3>
                <p className="mt-1 text-sm text-slate-600">{error}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleTryAgain}
                  className="px-4 py-2 rounded-full border border-slate-300 bg-white hover:bg-slate-100 text-xs font-medium text-gray-800 cursor-pointer transition-colors"
                >
                  Try Again
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/doctors');
                    window.scrollTo(0, 0);
                  }}
                  className="px-4 py-2 rounded-full bg-blue-50 hover:bg-blue-100 text-xs font-medium text-blue-700 cursor-pointer transition-colors"
                >
                  Browse Doctors
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {result && (
        <div key={resultVersion} className="mt-8 sm:mt-10 max-w-5xl mx-auto">
          <div className="border-t border-slate-200/80 pt-7">
            <div className="ai-fade-up flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Based on what you described
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2.5">
                  <h3 className="text-xl sm:text-2xl font-medium text-gray-900">
                    {result.speciality}
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200/80 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                    <span aria-hidden="true">✦</span>
                    <span>AI Recommended</span>
                  </span>
                </div>
              </div>
            </div>

            {result.note && (
              <div
                style={{ animationDelay: '90ms' }}
                className="ai-fade-up mt-4 rounded-xl bg-blue-50/50 border border-blue-100 p-4 text-left"
              >
                <p className="text-xs font-medium text-blue-800 flex items-center gap-1.5">
                  <span aria-hidden="true">✦</span>
                  <span>Why this speciality?</span>
                </p>
                <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                  {result.note}
                </p>
              </div>
            )}

            {result.recommendations.length === 0 ? (
              <div
                style={{ animationDelay: '160ms' }}
                className="ai-fade-up mt-6 rounded-xl bg-white border border-slate-200 p-6 text-center"
              >
                <p className="text-sm text-slate-700">
                  No suitable available doctors were found for this speciality right now.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/doctors');
                    window.scrollTo(0, 0);
                  }}
                  className="mt-4 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium px-5 py-2 rounded-full cursor-pointer transition-colors"
                >
                  Browse All Doctors
                </button>
              </div>
            ) : (
              <div className="mt-6">
                <p
                  style={{ animationDelay: '140ms' }}
                  className="ai-fade-up text-xs font-medium uppercase tracking-wider text-slate-500 mb-3"
                >
                  Recommended doctors
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {result.recommendations.map(({ doctor, reason }, index) => (
                    <article
                      key={doctor.id}
                      style={{ animationDelay: `${160 + index * 70}ms` }}
                      className="ai-fade-up group bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                    >
                      <div>
                        <div className="aspect-[4/3] w-full bg-blue-50 overflow-hidden">
                          <img
                            className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                            src={resolveDoctorImage(doctor.image)}
                            alt={doctor.name}
                          />
                        </div>

                        <div className="p-4 sm:p-5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span
                              className={`inline-flex items-center gap-1.5 font-medium ${
                                doctor.available ? 'text-emerald-600' : 'text-slate-500'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  doctor.available ? 'bg-emerald-500' : 'bg-slate-400'
                                }`}
                              />
                              <span>{doctor.available ? 'Available' : 'Unavailable'}</span>
                            </span>
                            <span className="font-medium text-gray-900">
                              {currency}
                              {doctor.fees}
                            </span>
                          </div>

                          <h4 className="mt-2 text-lg font-medium text-gray-900 leading-snug">
                            {doctor.name}
                          </h4>
                          <p className="text-sm text-blue-600 font-medium">
                            {doctor.speciality}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {doctor.experience}
                            {doctor.degree ? ` · ${doctor.degree}` : ''}
                          </p>

                          <div className="mt-3.5 pt-3 border-t border-slate-100">
                            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                              Why recommended
                            </p>
                            <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                              {reason}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="px-4 sm:px-5 pb-4 sm:pb-5">
                        <button
                          type="button"
                          onClick={() => handleBookAppointment(doctor.id)}
                          className="group/btn w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2.5 px-4 rounded-lg cursor-pointer transition-colors"
                        >
                          <span>Book Appointment</span>
                          <span
                            aria-hidden="true"
                            className="transition-transform duration-200 group-hover/btn:translate-x-0.5"
                          >
                            →
                          </span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default AiDoctorRecommender;
