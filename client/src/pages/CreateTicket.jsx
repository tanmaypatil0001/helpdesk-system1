import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Layout from "../components/Layout";

const CATEGORIES = ["Hardware", "Software", "Network", "Account", "Other"];
const PRIORITIES = ["Low", "Medium", "High"];

export default function CreateTicket() {
  const [form, setForm] = useState({ title: "", description: "", category: "Other", priority: "Medium" });
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (f && f.size > 5 * 1024 * 1024) {
      setError("File must be under 5 MB");
      e.target.value = "";
      return;
    }
    setError("");
    setFile(f || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const body = new FormData();
      Object.entries(form).forEach(([k, v]) => body.append(k, v));
      if (file) body.append("attachment", file);

      await api.post("/tickets", body);
      setSuccess("Ticket submitted successfully. Taking you to My Tickets...");
      setTimeout(() => navigate("/my-tickets"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Cannot connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Create New Ticket">
      <form className="panel form-card" onSubmit={handleSubmit}>
        {error && <div className="alert error">{error}</div>}
        {success && <div className="alert success">{success}</div>}

        <div className="form-group">
          <label>Ticket Title</label>
          <input className="input" name="title" placeholder="Example: Printer not working"
            value={form.title} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea className="textarea" name="description" placeholder="Describe the problem in detail"
            value={form.description} onChange={handleChange} required />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Category</label>
            <select className="select" name="category" value={form.category} onChange={handleChange}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Priority</label>
            <select className="select" name="priority" value={form.priority} onChange={handleChange}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Attachment (Optional)</label>
          <input className="input" type="file" accept=".png,.jpg,.jpeg,.pdf,.doc,.docx,.txt" onChange={handleFile} />
          <p className="hint">png, jpg, pdf, doc, docx or txt. Maximum 5 MB.</p>
        </div>

        <div className="btn-row">
          <button className="btn primary" type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Ticket"}
          </button>
          <button className="btn" type="button" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </Layout>
  );
}
