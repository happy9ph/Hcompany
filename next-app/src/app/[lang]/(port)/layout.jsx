import { Suspense } from "react";
import PortProviders from "@/port/PortProviders.jsx";
export default async function PortLayout({ children, params }) { const { lang } = await params; return <PortProviders clientOnly lang={lang}><Suspense fallback={null}>{children}</Suspense></PortProviders>; }
