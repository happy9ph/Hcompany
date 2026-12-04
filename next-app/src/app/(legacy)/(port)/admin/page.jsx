import ClientOnly from "@/port/ClientOnly.jsx";
import Page from "@/port/pages/AdminDashboard.jsx";
import AdminConfirmGate from "@/port/components/admin/AdminConfirmGate.jsx";

export const metadata = { title: "Admin Dashboard — H-Company" };
export default function P() { return <ClientOnly><AdminConfirmGate><Page /></AdminConfirmGate></ClientOnly>; }
