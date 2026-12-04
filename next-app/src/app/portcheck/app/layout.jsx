import AppShell from "@/port/components/app/AppShell.jsx";
import { OutletProvider } from "@/port/router.jsx";
export default function L({ children }) { return <OutletProvider outlet={children}><AppShell /></OutletProvider>; }
