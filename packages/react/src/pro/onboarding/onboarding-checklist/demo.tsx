import { OnboardingChecklist, type ChecklistStep } from "./index";

const steps: ChecklistStep[] = [
  { id: "workspace", title: "Create your workspace", description: "Pick a name and a logo." },
  { id: "invite", title: "Invite a teammate", description: "Work is better together.", action: { label: "Invite people", onClick: () => {} } },
  { id: "data", title: "Connect your data", description: "Import a CSV or link a database.", action: { label: "Connect data", href: "#connect" } },
  { id: "report", title: "Build your first report", description: "Start from a template in under a minute.", action: { label: "Browse templates", href: "#templates" } },
  { id: "alerts", title: "Turn on weekly summaries", description: "Get the numbers in your inbox every Monday." },
];

export default function Demo() {
  return (
    <div className="px-6 py-10">
      <OnboardingChecklist
        steps={steps}
        defaultCompleted={["workspace"]}
        description="Five quick steps to get the most out of your account."
        doneDescription="Your workspace is ready. Have fun."
        onDismiss={() => {}}
      />
    </div>
  );
}
