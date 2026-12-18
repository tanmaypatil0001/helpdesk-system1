export const getUser = () => JSON.parse(localStorage.getItem("user") || "{}");

// the first page each role sees after login
export const homeFor = (role) =>
  role === "admin" ? "/admin/dashboard" : role === "agent" ? "/agent/dashboard" : "/dashboard";
