import ClientOnly from "@/port/ClientOnly.jsx";
import Page from "@/port/pages/resto/RestoPage.jsx";

export const metadata = { title: "Resto Page — H-Company" };
export default function P() { return <ClientOnly><Page /></ClientOnly>; }
