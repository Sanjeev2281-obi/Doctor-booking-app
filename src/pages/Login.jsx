import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Login() {
  const navigate = useNavigate();
  const [state, setState] = useState("signup"); // signup or login
  const [loginRole, setLoginRole] = useState("PATIENT"); // PATIENT or DOCTOR (only applies to login state)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL + '/api/auth';

  const fetchWithTimeout = (url, options, timeout = 60000) => {
    return Promise.race([
      fetch(url, options),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Server timeout")), timeout)
      )
    ]);
  };

  const handleRoleToggle = (role) => {
    setLoginRole(role);
    setMessage('');
    setEmail("");
    setPassword("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (state === "signup" && (!name || !email || !password)) {
      alert("Please fill all fields!");
      return;
    }

    if (state === "login" && (!email || !password)) {
      alert("Please enter email and password!");
      return;
    }

    setLoading(true);
    setMessage("Connecting to server... Please wait.");

    try {
      const endpoint = state === "signup" ? "/signup" : "/login";

      const res = await fetchWithTimeout(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          state === "signup"
            ? { name, email, password }
            : { email, password, role: loginRole }
        ),
      });

      if (!res.ok) {
        const errorText = await res.text();
        let errorMessage = errorText;
        try {
          const parsed = JSON.parse(errorText);
          if (parsed && typeof parsed.message === "string" && parsed.message.trim()) {
            errorMessage = parsed.message;
          }
        } catch {
          // keep plain text error
        }
        throw new Error(errorMessage || "Invalid credentials or email already exists");
      }

      const data = await res.json();

      if (state === "signup") {
        setEmail(data.email || email);
        setPassword("");
        setName("");
        navigate("/");
      } else {
        // Successful login
        localStorage.setItem("token", data.token || "");  
        localStorage.setItem("user", JSON.stringify(data.user || {}));
        localStorage.setItem("role", data.user?.role || "PATIENT");
        localStorage.setItem("loggedInUser", JSON.stringify(data.user || {})); // compatibility for patient flows
        localStorage.removeItem("profile"); 

        if (data.user?.role === "ADMIN") {
          navigate("/admin-dashboard", { replace: true });
        } else if (data.user?.role === "DOCTOR") {
          navigate("/doctor-dashboard", { replace: true });
        } else {
          navigate("/my-appointment", { replace: true });
        }
      }

    } catch (err) {
      console.error(err);
      if (err.message.includes("Email already exists") || err.message.includes("already exists with this email")) {
        setMessage(err.message);
      } else if (err.message.includes("Invalid login role")) {
        setMessage(err.message);
      } else if (err.message.includes("Invalid credentials") || err.message.includes("401")) {
        setMessage("Wrong email or password.");
      } else {
        setMessage(err.message || "Authentication failed. Please verify credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4">
      <form 
        className="flex flex-col gap-4 items-start p-8 m-auto w-full max-w-[420px] border border-gray-200 rounded-2xl text-zinc-700 text-sm shadow-xl bg-white"
        onSubmit={handleSubmit}
      >
        <div className="w-full text-center mb-2">
          <p className="text-3xl font-extrabold text-blue-600 tracking-tight">
            {state === 'signup' ? "Create Account" : "Welcome Back"}
          </p>
          <p className="text-zinc-400 mt-1">
            {state === "signup" ? "Sign up to book appointments" : "Log in to access your dashboard"}
          </p>
        </div>

        {/* Login Role Toggle Tabs (Only shown in Login state) */}
        {state === "login" && (
          <div className="flex w-full bg-zinc-100 p-1.5 rounded-xl mb-4 border border-zinc-200 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => handleRoleToggle("PATIENT")}
              className={`flex-1 py-2 text-center rounded-lg font-medium transition-all cursor-pointer ${
                loginRole === "PATIENT"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              Patient
            </button>
            <button
              type="button"
              onClick={() => handleRoleToggle("DOCTOR")}
              className={`flex-1 py-2 text-center rounded-lg font-medium transition-all cursor-pointer ${
                loginRole === "DOCTOR"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              Doctor
            </button>
            <button
              type="button"
              onClick={() => handleRoleToggle("ADMIN")}
              className={`flex-1 py-2 text-center rounded-lg font-medium transition-all cursor-pointer ${
                loginRole === "ADMIN"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              Admin
            </button>
          </div>
        )}

        {state === "signup" && (
          <div className="w-full">
            <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Full Name</label>
            <input
              className="border border-zinc-300 rounded-lg w-full p-2.5 outline-none focus:border-blue-500 transition"
              type="text"
              placeholder="e.g. Sanjeev"
              onChange={(e) => setName(e.target.value)}
              value={name}
              required
            />
          </div>
        )}

        <div className="w-full">
          <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Email Address</label>
          <input
            className="border border-zinc-300 rounded-lg w-full p-2.5 outline-none focus:border-blue-500 transition"
            type="email"
            placeholder="name@email.com"
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            required
          />
        </div>

        <div className="w-full mb-2">
          <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Password</label>
          <input
            className="border border-zinc-300 rounded-lg w-full p-2.5 outline-none focus:border-blue-500 transition"
            type="password"
            placeholder="••••••••"
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            required
          />
        </div>

        {message && (
          <p className="text-sm font-medium text-blue-600 bg-blue-50 w-full p-2 rounded-lg text-center animate-pulse">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`w-full p-3 rounded-xl text-base font-semibold text-white shadow-md transition-all ${
            loading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 hover:shadow-lg active:scale-95 cursor-pointer"
          }`}
        >
          {loading
            ? "Please wait..."
            : state === "signup"
              ? "Create Account"
              : `Login as ${loginRole === "DOCTOR" ? "Doctor" : loginRole === "ADMIN" ? "Admin" : "Patient"}`}
        </button>

        <div className="w-full text-center mt-3 pt-3 border-t border-zinc-100">
          {state === "signup" ? (
            <p className="text-zinc-500">
              Already have an account?{" "}
              <span
                onClick={() => {
                  setState("login");
                  setMessage("");
                }}
                className="text-blue-600 font-bold hover:underline cursor-pointer ml-1"
              >
                Login here
              </span>
            </p>
          ) : (
            <p className="text-zinc-500">
              New to our clinic?{" "}
              <span
                onClick={() => {
                  setState("signup");
                  setLoginRole("PATIENT");
                  setMessage("");
                  setEmail("");
                  setPassword("");
                }}
                className="text-blue-600 font-bold hover:underline cursor-pointer ml-1"
              >
                Create an account
              </span>
            </p>
          )}
          <p className="text-zinc-500 mt-2 text-xs">
            Joining as a practitioner?{" "}
            <Link to="/register-doctor" className="text-blue-600 font-semibold hover:underline">
              Register as Doctor
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}

export default Login;
