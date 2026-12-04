import PortProviders from "@/port/PortProviders.jsx";
export default async function HomeLayout({ children, params }) { const { lang } = await params; return <PortProviders lang={lang}>{children}</PortProviders>; }
