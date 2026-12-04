import ClientOnly from "@/port/ClientOnly.jsx";
import Page from "@/port/pages/resto/RestoPage.jsx";

export default function P() { return <ClientOnly><Page /></ClientOnly>; }
