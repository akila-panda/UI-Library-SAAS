import { CareersJobs, type Job } from "./index";

const jobs: Job[] = [
  { id: "1", department: "Engineering", title: "Senior frontend engineer", location: "Berlin", type: "Full-time", remote: true, href: "#1" },
  { id: "2", department: "Engineering", title: "Backend engineer, payments", location: "Lisbon", type: "Full-time", href: "#2" },
  { id: "3", department: "Engineering", title: "Site reliability engineer", location: "Remote, Europe", type: "Full-time", remote: true, href: "#3" },
  { id: "4", department: "Design", title: "Product designer", location: "Amsterdam", type: "Full-time", remote: true, href: "#4" },
  { id: "5", department: "Design", title: "Design systems lead", location: "London", type: "Full-time", href: "#5" },
  { id: "6", department: "Customer success", title: "Customer success manager", location: "Remote, Americas", type: "Full-time", remote: true, href: "#6" },
  { id: "7", department: "Customer success", title: "Support engineer", location: "Dublin", type: "Contract", href: "#7" },
  { id: "8", department: "Marketing", title: "Content marketer", location: "Remote, worldwide", type: "Part-time", remote: true, href: "#8" },
];

export default function Demo() {
  return <CareersJobs title="Join the team" description="We are a small group building tools people enjoy using." jobs={jobs} />;
}
