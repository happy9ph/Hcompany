import ClientOnly from "@/port/ClientOnly.jsx";
import Page from "@/port/pages/lodge/TripDetail.jsx";

export default function P() { return <ClientOnly><Page /></ClientOnly>; }
