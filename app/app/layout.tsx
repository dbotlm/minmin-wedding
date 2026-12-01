import { DemoProvider } from "@/components/app/demo-provider";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <div className="app-theme"><DemoProvider>{children}</DemoProvider></div>;
}
