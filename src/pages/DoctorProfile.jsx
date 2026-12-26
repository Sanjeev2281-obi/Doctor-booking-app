import React, { useState, useEffect } from 'react';
import { assets, doctorImages, specialityData } from '../assets/assets';

function DoctorProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEdit, setIsEdit] = useState(false);
  
  // Editable fields state
  const [name, setName] = useState('');
  const [speciality, setSpeciality] = useState('General physician');
  const [degree, setDegree] = useState('');
  const [image, setImage] = useState('doc1');
  const [experience, setExperience] = useState('');
  const [fees, setFees] = useState(0);
  const [about, setAbout] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [available, setAvailable] = useState(true);

  const imageOptions = Object.keys(doctorImages);
  const specialityOptions = specialityData.map((s) => s.speciality);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchProfile = async () => {
    if (!user.id) return;
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/doctors/${user.id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        }
      });
      if (res.ok) {
        const data = await res.json();
        // Resolve image URL/map
        const resolvedImage = (data.image && doctorImages[data.image]) ? doctorImages[data.image] : (data.image || assets.profile_pic);
        const resolvedProfile = { ...data, image: resolvedImage };

        setProfile(resolvedProfile);
        setName(data.name || '');
        setSpeciality(data.speciality || 'General physician');
        setDegree(data.degree || '');
        setImage(data.image && doctorImages[data.image] ? data.image : 'doc1');
        setExperience(data.experience || '');
        setFees(data.fees !== undefined ? data.fees : 0);
        setAbout(data.about || '');
        setLine1(data.address?.line1 || '');
        setLine2(data.address?.line2 || '');
        setAvailable(data.available !== undefined ? data.available : true);
      } else if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");
        localStorage.removeItem("loggedInUser");
        window.location.href = "/login";
      } else {
        console.error("Failed to load doctor profile");
      }
    } catch (e) {
      console.error("Error loading doctor profile:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSave = async () => {
    if (!user.id) return;
    const updated = {
      name,
      speciality,
      degree,
      image,
      experience,
      fees: Number(fees) || 0,
      about,
      address: {
        line1,
        line2
      },
      available
    };

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/doctors/${user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify(updated)
      });

      if (res.ok) {
        // Update user state locally
        const updatedUser = JSON.parse(localStorage.getItem("user") || "{}");
        updatedUser.name = name;
        localStorage.setItem("user", JSON.stringify(updatedUser));

        alert("Profile details saved successfully! ✅");
        setIsEdit(false);
        fetchProfile(); // reload profile
      } else if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");
        localStorage.removeItem("loggedInUser");
        window.location.href = "/login";
      } else if (res.status === 403) {
        alert("You do not have permission to update this profile.");
      } else {
        alert("Failed to save profile. Server error.");
      }
    } catch (err) {
      console.error("Error saving doctor profile:", err);
      alert("Error saving profile details.");
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-zinc-400">
        <span className="inline-block animate-spin mr-2">⏳</span> Loading profile from database...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-8 text-center text-red-500">
        Could not load profile details. Please verify your doctor ID.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-black text-zinc-900 tracking-tight">Practitioner Profile</h2>
        <p className="text-zinc-500 text-sm">Review clinical background, practice specialities, and clinic availability.</p>
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm flex flex-col md:flex-row">
        {/* Left Side: Avatar Banner */}
        <div className="md:w-1/3 bg-blue-600 p-8 flex flex-col items-center justify-center text-center text-white gap-3 shrink-0">
          <img 
            className="w-36 h-36 rounded-full object-cover border-4 border-white bg-white shadow-lg" 
            src={profile.image} 
            alt={profile.name} 
          />
          <div>
            <h3 className="font-extrabold text-xl">{profile.name}</h3>
            <p className="text-xs text-blue-100 font-semibold">{profile.speciality} • {profile.degree}</p>
          </div>
          
          <div className="mt-2 flex flex-col items-center gap-1.5">
            <span className="text-xs px-3 py-1 bg-blue-700/50 rounded-full font-bold">
              🏥 {profile.experience} Experience
            </span>
            <span className={`text-xs px-3 py-1 rounded-full font-extrabold ${
              profile.available 
                ? "bg-emerald-500/30 text-emerald-200" 
                : "bg-red-500/30 text-red-200"
            }`}>
              {profile.available ? "● Available for booking" : "○ Currently Unavailable"}
            </span>
          </div>
        </div>

        {/* Right Side: Profile Credentials details */}
        <div className="flex-1 p-6 md:p-8 flex flex-col justify-between gap-6 text-sm text-zinc-700">
          <div className="flex flex-col gap-5">
            {/* Header: Edit button */}
            <div className="flex justify-between items-center border-b border-zinc-100 pb-3">
              <span className="font-extrabold text-zinc-950 text-base">Professional Details</span>
              <button
                onClick={() => isEdit ? handleSave() : setIsEdit(true)}
                className={`px-5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all active:scale-95 border ${
                  isEdit 
                    ? "bg-blue-600 text-white border-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200" 
                    : "border-blue-200 text-blue-600 hover:bg-blue-50"
                }`}
              >
                {isEdit ? "💾 Save Changes" : "✏️ Edit Profile"}
              </button>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Full Doctor Name</span>
                {isEdit ? (
                  <input 
                    type="text" 
                    value={name} 
                    onChange={e => setName(e.target.value)}
                    className="w-full border border-zinc-300 rounded-lg p-2 outline-none focus:border-blue-500 transition font-medium"
                  />
                ) : (
                  <p className="font-bold text-zinc-800 text-sm">{profile.name}</p>
                )}
              </div>

              <div>
                <span className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Email (Immutable)</span>
                <p className="text-zinc-500 font-mono text-sm">{profile.email}</p>
              </div>

              <div>
                <span className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Speciality</span>
                {isEdit ? (
                  <select
                    value={speciality}
                    onChange={e => setSpeciality(e.target.value)}
                    className="w-full border border-zinc-300 rounded-lg p-2 bg-white outline-none focus:border-blue-500 transition font-medium"
                  >
                    {specialityOptions.map(spec => (
                      <option key={spec} value={spec}>{spec}</option>
                    ))}
                  </select>
                ) : (
                  <p className="text-zinc-800 font-semibold text-sm">{profile.speciality}</p>
                )}
              </div>

              <div>
                <span className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Degree</span>
                {isEdit ? (
                  <input
                    type="text"
                    value={degree}
                    onChange={e => setDegree(e.target.value)}
                    className="w-full border border-zinc-300 rounded-lg p-2 outline-none focus:border-blue-500 transition font-medium"
                  />
                ) : (
                  <p className="text-zinc-800 font-semibold text-sm">{profile.degree}</p>
                )}
              </div>

              {isEdit && (
                <div>
                  <span className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Profile Image</span>
                  <select
                    value={image}
                    onChange={e => setImage(e.target.value)}
                    className="w-full border border-zinc-300 rounded-lg p-2 bg-white outline-none focus:border-blue-500 transition font-medium"
                  >
                    {imageOptions.map(key => (
                      <option key={key} value={key}>{key}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <span className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Standard Fees (₹)</span>
                {isEdit ? (
                  <input 
                    type="number" 
                    value={fees} 
                    onChange={e => setFees(e.target.value)}
                    className="w-full border border-zinc-300 rounded-lg p-2 outline-none focus:border-blue-500 transition font-mono font-medium"
                  />
                ) : (
                  <p className="text-zinc-800 font-semibold text-sm">₹{profile.fees} per consultation</p>
                )}
              </div>

              <div>
                <span className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Experience Years</span>
                {isEdit ? (
                  <input 
                    type="text" 
                    value={experience} 
                    onChange={e => setExperience(e.target.value)}
                    className="w-full border border-zinc-300 rounded-lg p-2 outline-none focus:border-blue-500 transition font-medium"
                  />
                ) : (
                  <p className="text-zinc-800 font-semibold text-sm">{profile.experience}</p>
                )}
              </div>

              <div>
                <span className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Practice Availability</span>
                {isEdit ? (
                  <div className="flex items-center gap-2 mt-2">
                    <input 
                      type="checkbox" 
                      id="avail"
                      checked={available} 
                      onChange={e => setAvailable(e.target.checked)}
                      className="w-4 h-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500 cursor-pointer"
                    />
                    <label htmlFor="avail" className="font-semibold text-zinc-700 cursor-pointer">Available for new bookings</label>
                  </div>
                ) : (
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                    profile.available 
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                      : "bg-red-50 text-red-700 border border-red-200"
                  }`}>
                    {profile.available ? "🟢 AVAILABLE" : "🔴 UNAVAILABLE"}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-2">
              <span className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Practice Bio</span>
              {isEdit ? (
                <textarea 
                  rows={4}
                  value={about} 
                  onChange={e => setAbout(e.target.value)}
                  className="w-full border border-zinc-300 rounded-lg p-2.5 outline-none focus:border-blue-500 transition text-xs leading-relaxed"
                />
              ) : (
                <p className="text-zinc-600 leading-relaxed text-xs italic">"{profile.about}"</p>
              )}
            </div>

            <div className="mt-2">
              <span className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Clinic Address</span>
              {isEdit ? (
                <div className="flex flex-col gap-2">
                  <input 
                    type="text" 
                    value={line1} 
                    onChange={e => setLine1(e.target.value)}
                    placeholder="Line 1"
                    className="w-full border border-zinc-300 rounded-lg p-2 outline-none focus:border-blue-500 transition"
                  />
                  <input 
                    type="text" 
                    value={line2} 
                    onChange={e => setLine2(e.target.value)}
                    placeholder="Line 2"
                    className="w-full border border-zinc-300 rounded-lg p-2 outline-none focus:border-blue-500 transition"
                  />
                </div>
              ) : (
                <div className="text-zinc-700">
                  <p className="font-medium text-sm">{profile.address?.line1}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">{profile.address?.line2}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DoctorProfile;
