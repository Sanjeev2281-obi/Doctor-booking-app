import React, { useEffect, useState } from 'react';
import { assets, doctorImages } from '../assets/assets';

function DoctorDoctors() {
  const [doctorsList, setDoctorsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/doctors`);
      if (res.ok) {
        const data = await res.json();
        const mapped = data.map(doc => ({
          ...doc,
          _id: String(doc.id),
          image: (doc.image && doctorImages[doc.image]) ? doctorImages[doc.image] : (doc.image || assets.profile_pic)
        }));
        setDoctorsList(mapped);
      } else {
        console.error("Failed to load doctor directory");
      }
    } catch (e) {
      console.error("Error loading doctor directory:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center text-zinc-400">
        <span className="inline-block animate-spin mr-2">⏳</span> Loading practitioners...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Title Header */}
      <div>
        <h2 className="text-2xl font-black text-zinc-900 tracking-tight">Clinic Practitioners</h2>
        <p className="text-zinc-500 text-sm">Read-only directory of all clinical practices and practitioners.</p>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {doctorsList.map((doc) => (
          <div key={doc._id} className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:translate-y-[-2px] transition-all flex flex-col justify-between">
            <div>
              <div className="bg-blue-600 p-4 flex items-center justify-center min-h-[160px] relative">
                <img 
                  className="w-28 h-28 rounded-full border-4 border-white object-cover bg-white" 
                  src={doc.image} 
                  alt={doc.name} 
                />
                <span className="absolute top-3 right-3 text-xs bg-white text-blue-800 px-2.5 py-0.5 rounded-full font-bold">
                  {doc.experience}
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-extrabold text-zinc-800 text-base">{doc.name}</h3>
                <p className="text-xs font-semibold text-blue-600 mb-2.5">{doc.speciality} • {doc.degree}</p>
                <p className="text-xs text-zinc-400 line-clamp-4 mb-4 leading-relaxed">{doc.about}</p>
                <div className="flex justify-between items-center border-t border-zinc-100 pt-3 text-xs">
                  <span className="text-zinc-400">Consultation Fee</span>
                  <span className="font-black text-zinc-800 text-sm">₹{doc.fees}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DoctorDoctors;
