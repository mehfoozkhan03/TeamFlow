import {
  CheckSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  Filter,
  Search,
  CheckCircle,
} from "lucide-react";
import PageHeader from "../Components/PageHeader";
import StatCard from "../Components/StatCard";
import TableWrapper from "../Components/TableWrapper";
import StatusBadge from "../Components/StatusBadge";

export const Tasks = () => {
  const tasks = [
    { title: "Design homepage", project: "Website Redesign", assigned: "Sarah Wilson", status: "Active" },
    { title: "Fix authentication issue", project: "Mobile Application", assigned: "John Smith", status: "Pending" },
    { title: "Prepare documentation", project: "CRM Development", assigned: "David Brown", status: "Completed" },
    { title: "Review marketing content", project: "Marketing Campaign", assigned: "Alex Johnson", status: "Overdue" },
  ];

  return (
    <div>
      <PageHeader
        title="Tasks"
        description="View and monitor tasks across your organization."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard title="Total Tasks" value="156" icon={CheckSquare} />
        <StatCard title="In Progress" value="42" icon={Clock} />
        <StatCard title="Completed" value="98" icon={CheckCircle} />
      </div>

      <TableWrapper headers={["Task", "Project", "Assigned To", "Status"]}>
        {tasks.map((task) => (
          <tr key={task.title}>
            <td className="px-5 py-4 text-sm font-semibold text-slate-800">{task.title}</td>
            <td className="px-5 py-4 text-sm text-slate-600">{task.project}</td>
            <td className="px-5 py-4 text-sm text-slate-600">{task.assigned}</td>
            <td className="px-5 py-4"><StatusBadge status={task.status} /></td>
          </tr>
        ))}
      </TableWrapper>
    </div>
  );
};
