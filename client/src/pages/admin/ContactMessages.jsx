import ResourcePage from "../../components/ui/ResourcePage.jsx";
import { Badge } from "../../components/ui/index.jsx";
import { send } from "../../store/index.js";

const TOPICS = { demo: "Demo", setup: "Setup", help: "Help", other: "Other" };

const config = {
  title: "Contact messages", subtitle: "Messages sent from the website's contact page", url: "/admin/messages", export: false, timeline: false,
  filters: [
    { key: "status", label: "Status", options: [{ value: "pending", label: "Pending" }, { value: "done", label: "Done" }] },
    { key: "topic", label: "Topic", options: Object.entries(TOPICS).map(([value, label]) => ({ value, label })) },
  ],
  columns: [
    { key: "name", label: "Name" },
    { key: "phone", label: "Phone", render: (r) => <a className="link whitespace-nowrap" href={`tel:${r.phone}`} onClick={(e) => e.stopPropagation()}>{r.phone}</a> },
    { key: "business", label: "Business" },
    { key: "topic", label: "Topic", render: (r, ctx) => ctx.t(TOPICS[r.topic] || "Other") },
    { key: "message", label: "Message", render: (r) => <span className="line-clamp-2 max-w-xs">{r.message}</span> },
    { key: "createdAt", label: "Date", type: "datetime" },
    { key: "status", label: "Status", render: (r) => <Badge value={r.status} /> },
  ],
  more: [
    { key: "email", label: "Email", render: (r) => (r.email ? <a className="link" href={`mailto:${r.email}`}>{r.email}</a> : "–") },
    { key: "city", label: "City" },
  ],
  detail: (r, ctx) => <div><h3 className="mb-1 text-sm font-semibold">{ctx.t("Message")}</h3><p className="text-sm break-words whitespace-pre-wrap text-stone-700">{r.message}</p></div>,
  actions: (row, ctx, { run }) => [{ label: row.status === "done" ? "Mark as pending" : "Mark as done", onClick: () => run(() => send("patch", `/admin/messages/${row._id}/status`, { status: row.status === "done" ? "pending" : "done" })) }],
};
export default function ContactMessages() {
  return <ResourcePage config={config} />;
}
