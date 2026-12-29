import { KanbanBoard, type KanbanColumn } from "./index";

const columns: KanbanColumn[] = [
  { id: "todo", title: "To do", cards: [
    { id: "1", title: "Write the launch announcement", tags: ["Marketing"], assignee: "Maya Khan", due: "2027-01-12", priority: "medium" },
    { id: "2", title: "Audit keyboard navigation", description: "Check every dialog and menu.", tags: ["Accessibility"], assignee: "Tom Becker", priority: "high" },
    { id: "3", title: "Update pricing page copy", assignee: "Priya Nair", due: "2027-01-18", priority: "low" },
  ] },
  { id: "doing", title: "In progress", limit: 2, cards: [
    { id: "4", title: "Build the billing settings page", tags: ["Frontend"], assignee: "Aiko Sato", due: "2027-01-08", priority: "high" },
    { id: "5", title: "Migrate image storage", tags: ["Backend"], assignee: "Omar Haddad" },
  ] },
  { id: "review", title: "In review", cards: [
    { id: "6", title: "Dark mode colour pass", tags: ["Design"], assignee: "Lena Fischer", priority: "medium" },
  ] },
  { id: "done", title: "Done", cards: [
    { id: "7", title: "Set up error tracking", tags: ["Backend"], assignee: "Jack Moreau" },
    { id: "8", title: "Publish changelog for 3.4", tags: ["Marketing"], assignee: "Eva Novak" },
  ] },
];

export default function Demo() {
  return <KanbanBoard defaultColumns={columns} allowAdd />;
}
