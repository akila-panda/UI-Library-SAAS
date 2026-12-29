import { MaintenancePage } from "./index";

export default function Demo() {
  return (
    <MaintenancePage
      description="We are upgrading our database to make everything faster. Your data is safe."
      eta="2026-12-20T09:30:00Z"
      steps={[
        { id: "1", label: "Back up all data", status: "done" },
        { id: "2", label: "Upgrade the database", status: "active" },
        { id: "3", label: "Check everything works", status: "pending" },
      ]}
      onSubscribe={async () => { await new Promise((r) => setTimeout(r, 600)); }}
      statusHref="#"
    />
  );
}
