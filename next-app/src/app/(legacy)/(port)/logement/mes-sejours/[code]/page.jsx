import ClientOnly from "@/port/ClientOnly.jsx";
import Page from "@/port/pages/lodge/TripDetail.jsx";

export const metadata = { title: "Trip Detail — H-Company" };
export default function P() { return <ClientOnly><Page /></ClientOnly>; }
