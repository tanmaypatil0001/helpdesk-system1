const slug = (t = "") => t.toLowerCase().replace(/\s+/g, "-");

export const StatusBadge = ({ value }) => (
  <span className={`badge status-${slug(value)}`}>{value}</span>
);

export const PriorityBadge = ({ value }) => (
  <span className={`badge priority-${slug(value)}`}>{value}</span>
);

export const RoleBadge = ({ value }) => (
  <span className={`badge role-${value}`}>{value}</span>
);

export const AccountBadge = ({ value }) => {
  const active = value !== "inactive";
  return (
    <span className={`badge ${active ? "acct-active" : "acct-inactive"}`}>
      {active ? "Active" : "Inactive"}
    </span>
  );
};
