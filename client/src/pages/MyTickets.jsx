import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import TicketList from "../components/TicketList";

export default function MyTickets() {
  return (
    <Layout title="My Tickets">
      <div className="btn-row" style={{ marginBottom: 16 }}>
        <Link className="btn primary" to="/create-ticket">Create New Ticket</Link>
      </div>
      <TicketList mode="user" endpoint="/tickets/mine" />
    </Layout>
  );
}
