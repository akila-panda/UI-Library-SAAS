"use client";

import * as React from "react";
import { SettingsTeam, type TeamMember } from "./index";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const roles = [
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
];

const initial: TeamMember[] = [
  { id: "1", name: "Amara Okafor", email: "amara@example.com", role: "owner", locked: true, lastActive: "Active now" },
  { id: "2", name: "Diego Marín", email: "diego@example.com", role: "admin", lastActive: "Active 2 hours ago" },
  { id: "3", name: "Hana Sato", email: "hana@example.com", role: "editor", lastActive: "Active yesterday" },
  { id: "4", name: "Priya Nair", email: "priya@example.com", role: "viewer", status: "pending" },
];

export default function SettingsTeamDemo() {
  const [members, setMembers] = React.useState(initial);
  return (
    <div className="p-4 sm:p-8">
      <SettingsTeam
        members={members}
        roles={[{ value: "owner", label: "Owner" }, ...roles]}
        seatLimit={6}
        defaultInviteRole="editor"
        onInvite={async (email, role) => {
          await wait(700);
          if (email.startsWith("fail")) throw new Error("We couldn\u2019t send that invite.");
          setMembers((m) => [...m, { id: String(Date.now()), name: email.split("@")[0], email, role, status: "pending" }]);
        }}
        onChangeRole={async (id, role) => {
          await wait(500);
          setMembers((m) => m.map((x) => (x.id === id ? { ...x, role } : x)));
        }}
        onRemove={async (id) => {
          await wait(600);
          setMembers((m) => m.filter((x) => x.id !== id));
        }}
        onResendInvite={() => wait(500)}
      />
    </div>
  );
}
