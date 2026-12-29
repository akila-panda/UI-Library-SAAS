import { SettingsPage } from "./index";

const profile = { name: "Ada Lovelace", email: "ada@example.com", bio: "Writing the first program." };
const wait = () => new Promise<void>((r) => setTimeout(r, 700));

export default function SettingsDemo() {
  return (
    <div className="divide-y divide-border">
      <SettingsPage description="Manage your profile, account and notifications." profile={profile} onSaveProfile={wait} onChangePassword={wait} onSaveNotifications={wait} onDeleteAccount={wait} />
      <SettingsPage variant="sidebar" title="Preferences" profile={profile} onSaveProfile={wait} onChangePassword={wait} onSaveNotifications={wait} onDeleteAccount={wait} />
    </div>
  );
}
