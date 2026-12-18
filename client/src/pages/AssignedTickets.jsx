import Layout from "../components/Layout";
import TicketList from "../components/TicketList";

export default function AssignedTickets() {
  return (
    <Layout title="Assigned Tickets">
      <TicketList mode="agent" endpoint="/tickets/assigned" />
    </Layout>
  );
}
