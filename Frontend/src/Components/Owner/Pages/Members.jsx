import {
  Users,
  UserPlus,
  Search,
  Mail,
  ShieldCheck,
  MoreHorizontal,
} from "lucide-react";
import PageHeader from "../Components/PageHeader";
import TableWrapper from "../Components/TableWrapper";
import StatusBadge from "../Components/StatusBadge";

export const Members = () => {
  const members = [
    { name: "John Smith", email: "john@example.com", role: "Admin", status: "Active" },
    { name: "Sarah Wilson", email: "sarah@example.com", role: "Manager", status: "Active" },
    { name: "David Brown", email: "david@example.com", role: "Member", status: "Active" },
    { name: "Alex Johnson", email: "alex@example.com", role: "Member", status: "Pending" },
  ];

  return (
    <div>
      <PageHeader
        title="Organization Members"
        description="Manage organization members and their roles."
        action="Invite Member"
        onAction={() => alert("Connect your Invite Member modal here.")}
      />

      <TableWrapper headers={["Member", "Email", "Role", "Status", "Action"]}>
        {members.map((member) => (
          <tr key={member.email}>
            <td className="px-5 py-4 text-sm font-semibold text-slate-800">{member.name}</td>
            <td className="px-5 py-4 text-sm text-slate-600">{member.email}</td>
            <td className="px-5 py-4 text-sm text-slate-600">{member.role}</td>
            <td className="px-5 py-4"><StatusBadge status={member.status} /></td>
            <td className="px-5 py-4"><button aria-label="Member options"><MoreHorizontal size={20} /></button></td>
          </tr>
        ))}
      </TableWrapper>
    </div>
  );
};
