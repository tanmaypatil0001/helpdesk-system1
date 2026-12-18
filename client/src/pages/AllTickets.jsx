import Layout from "../components/Layout";
import TicketList from "../components/TicketList";

export default function AllTickets() {
  return (
    <Layout title="All Tickets">
      <TicketList mode="admin" endpoint="/tickets" />
    </Layout>
  );
}
