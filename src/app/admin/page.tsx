import AdminTopbar from "@/components/admin/AdminTopbar";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const instant = false;

export default function Page() {
  return (
    <>
      <AdminTopbar title="Admin Dashboard" />
      <AdminDashboard />
    </>
  );
}