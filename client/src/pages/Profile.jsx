import { useEffect, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";
import { RoleBadge } from "../components/Badges";
import { getUser } from "../utils/auth";
import { formatDate } from "../utils/format";

// shrink the picture to 200x200 so it stays small in the database
const resizeImage = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 200;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const min = Math.min(img.width, img.height);
        canvas.getContext("2d").drawImage(img, (img.width - min) / 2, (img.height - min) / 2, min, min, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const EMPTY_PW = { currentPassword: "", newPassword: "", confirmPassword: "" };

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", profilePicture: "" });
  const [editing, setEditing] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [pw, setPw] = useState(EMPTY_PW);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/profile")
      .then((res) => setProfile(res.data))
      .catch((err) => setError(err.response?.data?.message || "Cannot load profile"));
  }, []);

  const startEdit = () => {
    setForm({ name: profile.name, phone: profile.phone || "", profilePicture: profile.profilePicture || "" });
    setEditing(true);
    setChangingPw(false);
    setError("");
    setSuccess("");
  };

  const handlePicture = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Please choose an image file");
    try {
      setError("");
      setForm({ ...form, profilePicture: await resizeImage(file) });
    } catch {
      setError("Cannot read this image");
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (form.phone && !/^[0-9]{10}$/.test(form.phone)) return setError("Phone number must be 10 digits");

    setBusy(true);
    try {
      const { data } = await api.put("/profile", form);
      setProfile(data);
      localStorage.setItem("user", JSON.stringify({ ...getUser(), name: data.name, profilePicture: data.profilePicture || "" }));
      setEditing(false);
      setSuccess("Profile updated successfully");
    } catch (err) {
      setError(err.response?.data?.message || "Cannot save profile");
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const { data } = await api.put("/profile/password", pw);
      setPw(EMPTY_PW);
      setChangingPw(false);
      setSuccess(data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Cannot change password");
    } finally {
      setBusy(false);
    }
  };

  const picture = editing ? form.profilePicture : profile?.profilePicture;

  return (
    <Layout title="My Profile">
      {error && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}
      {!profile && !error && <p className="empty">Loading...</p>}

      {profile && (
        <div className="panel form-card">
          <div className="profile-top">
            <div className="avatar large">
              {picture ? <img src={picture} alt="" /> : profile.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2>{profile.name}</h2>
              <p><RoleBadge value={profile.role} /></p>
            </div>
          </div>

          {!editing ? (
            <>
              <div className="detail-grid" style={{ marginBottom: 20 }}>
                <div className="detail-item"><div className="k">Full Name</div><div className="v">{profile.name}</div></div>
                <div className="detail-item"><div className="k">Email Address</div><div className="v">{profile.email}</div></div>
                <div className="detail-item"><div className="k">Phone Number</div><div className="v">{profile.phone || "-"}</div></div>
                <div className="detail-item"><div className="k">Role</div><div className="v" style={{ textTransform: "capitalize" }}>{profile.role}</div></div>
                <div className="detail-item"><div className="k">Account Created</div><div className="v">{formatDate(profile.createdAt)}</div></div>
              </div>
              <div className="btn-row">
                <button className="btn primary" onClick={startEdit}>Edit Profile</button>
                <button className="btn" onClick={() => { setChangingPw(!changingPw); setError(""); setSuccess(""); }}>
                  Change Password
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={saveProfile}>
              <div className="form-group">
                <label>Profile Picture (Optional)</label>
                <input className="input" type="file" accept="image/*" onChange={handlePicture} />
                {form.profilePicture && (
                  <button type="button" className="btn small" style={{ marginTop: 8 }}
                    onClick={() => setForm({ ...form, profilePicture: "" })}>
                    Remove picture
                  </button>
                )}
              </div>
              <div className="form-group">
                <label>Full Name</label>
                <input className="input" value={form.name} required onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input className="input" value={profile.email} disabled />
                <p className="hint">Email cannot be changed.</p>
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input className="input" value={form.phone} maxLength={10} placeholder="10-digit mobile number"
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="btn-row">
                <button className="btn primary" type="submit" disabled={busy}>{busy ? "Saving..." : "Save Changes"}</button>
                <button className="btn" type="button" onClick={() => { setEditing(false); setError(""); }}>Cancel</button>
              </div>
            </form>
          )}

          {changingPw && !editing && (
            <form onSubmit={savePassword} style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid #e2e8f0" }}>
              <h3 style={{ marginTop: 0 }}>Change Password</h3>
              <div className="form-group">
                <label>Current Password</label>
                <input className="input" type="password" value={pw.currentPassword} required
                  onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input className="input" type="password" value={pw.newPassword} required placeholder="At least 6 characters"
                  onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input className="input" type="password" value={pw.confirmPassword} required
                  onChange={(e) => setPw({ ...pw, confirmPassword: e.target.value })} />
              </div>
              <div className="btn-row">
                <button className="btn primary" type="submit" disabled={busy}>{busy ? "Saving..." : "Save Changes"}</button>
                <button className="btn" type="button" onClick={() => { setChangingPw(false); setPw(EMPTY_PW); setError(""); }}>Cancel</button>
              </div>
            </form>
          )}
        </div>
      )}
    </Layout>
  );
}
