import { Suspense } from "react";
import PortProviders from "@/port/PortProviders.jsx";
export const metadata = { robots: { index: false, follow: false } };
export default function L({ children }) { return <PortProviders clientOnly><Suspense fallback={null}>{children}</Suspense></PortProviders>; }
