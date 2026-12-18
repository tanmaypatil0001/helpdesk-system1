// import { useState } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import api from "../services/api";
// import "../styles/auth.css";

// export default function Register() {
//   const [form, setForm] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     password: "",
//     confirmPassword: "",
//   });
//   const [showPassword, setShowPassword] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();

//   const handleChange = (e) =>
//     setForm({ ...form, [e.target.name]: e.target.value });

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setSuccess("");

//     if (form.password.length < 6)
//       return setError("Password must be at least 6 characters");
//     if (form.password !== form.confirmPassword)
//       return setError("Passwords do not match");
//     if (form.phone && !/^[0-9]{10}$/.test(form.phone))
//       return setError("Phone number must be 10 digits");

//     setLoading(true);
//     try {
//       const { data } = await api.post("/auth/register", form);
//       setSuccess(data.message + ". Redirecting to Sign In...");
//       setForm({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
//       setTimeout(() => navigate("/"), 2000);
//     } catch (err) {
//       setError(err.response?.data?.message || "Cannot connect to server");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="auth-page">
//       <form className="auth-card" onSubmit={handleSubmit}>
//         <h2>Create Account</h2>
//         <p className="subtitle">Register to raise and track your tickets</p>

//         {error && <div className="msg error">{error}</div>}
//         {success && <div className="msg success">{success}</div>}

//         <div className="field">
//           <label>Full Name</label>
//           <input
//             name="name"
//             placeholder="Tanmay Patil"
//             value={form.name}
//             onChange={handleChange}
//             required
//           />
//         </div>

//         <div className="field">
//           <label>Email Address</label>
//           <input
//             type="email"
//             name="email"
//             placeholder="you@example.com"
//             value={form.email}
//             onChange={handleChange}
//             required
//           />
//         </div>

//         <div className="field">
//           <label>Phone Number (Optional)</label>
//           <input
//             name="phone"
//             placeholder="10-digit mobile number"
//             value={form.phone}
//             onChange={handleChange}
//             maxLength={10}
//           />
//         </div>

//         <div className="field">
//           <label>Password</label>
//           <div className="password-wrap">
//             <input
//               type={showPassword ? "text" : "password"}
//               name="password"
//               placeholder="At least 6 characters"
//               value={form.password}
//               onChange={handleChange}
//               required
//             />
//             <button
//               type="button"
//               className="toggle-btn"
//               onClick={() => setShowPassword(!showPassword)}
//             >
//               {showPassword ? "Hide" : "Show"}
//             </button>
//           </div>
//         </div>

//         <div className="field">
//           <label>Confirm Password</label>
//           <input
//             type={showPassword ? "text" : "password"}
//             name="confirmPassword"
//             placeholder="Re-enter your password"
//             value={form.confirmPassword}
//             onChange={handleChange}
//             required
//           />
//         </div>

//         <button className="btn-primary" type="submit" disabled={loading}>
//           {loading ? "Creating account..." : "Register"}
//         </button>

//         <p className="switch-text">
//           Already have an account? <Link to="/">Sign In</Link>
//         </p>
//       </form>
//     </div>
//   );
// }


import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import "../styles/auth.css";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.password.length < 6)
      return setError("Password must be at least 6 characters");
    if (form.password !== form.confirmPassword)
      return setError("Passwords do not match");
    if (form.phone && !/^[0-9]{10}$/.test(form.phone))
      return setError("Phone number must be 10 digits");

    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", form);
      setSuccess(data.message + ". Redirecting to Sign In...");
      setForm({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
      setTimeout(() => navigate("/"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Cannot connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card register-card" onSubmit={handleSubmit}>
        <div className="auth-brand">
          <div className="brand-icon">H</div>
          <span>HelpDesk</span>
        </div>

        <div className="auth-heading">
          <h2>Create Account</h2>
          <p className="subtitle">Register to raise and track your tickets</p>
        </div>

        {error && <div className="msg error">{error}</div>}
        {success && <div className="msg success">{success}</div>}

        <div className="field">
          <label>Full Name</label>
          <input
            name="name"
            placeholder="Tanmay Patil"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field">
          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field">
          <label>Phone Number (Optional)</label>
          <input
            name="phone"
            placeholder="10-digit mobile number"
            value={form.phone}
            onChange={handleChange}
            maxLength={10}
          />
        </div>

        <div className="field">
          <label>Password</label>
          <div className="password-wrap">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <div className="field">
          <label>Confirm Password</label>
          <input
            type={showPassword ? "text" : "password"}
            name="confirmPassword"
            placeholder="Re-enter your password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />
        </div>

        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Create Account"}
          {!loading && <span>→</span>}
        </button>

        <div className="auth-divider">
          <span>ALREADY REGISTERED?</span>
        </div>

        <p className="switch-text">
          Already have an account? <Link to="/">Sign In</Link>
        </p>

        <p className="auth-footer">© 2026 HelpDesk. All rights reserved.</p>
      </form>
    </div>
  );
}
