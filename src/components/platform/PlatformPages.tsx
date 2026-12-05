"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Building2,
  ChevronRight,
  Database,
  FileText,
  Mail,
  Search,
  Settings,
  SlidersHorizontal,
  UserRound,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { ChangePasswordForm } from "@/components/auth/ChangePasswordForm";
import { usePlatformAppearance, usePlatformWorkspace } from "@/components/platform/PlatformShell";
import { ProfileEditor } from "@/components/shared/ProfileEditor";

type TableColumn = { label: string; key: string };
type TableFilter = { label: string; key: string; options: string[] };
type TableRow = Record<string, string>;

const metricDestinations: Record<string, string> = {
  "Total Clients": "/platform/clients",
  "Active Clients": "/platform/clients",
  "Total Users": "/platform/users",
  "Total Analysts": "/platform/users",
  "Total Datasets": "/platform/datasets",
  "Total Analyses": "/platform/analyses",
  "Total Reports": "/platform/reports",
  "Pending Invitations": "/platform/invitations",
};

interface PlatformDashboardData {
  metrics: { label: string; value: string; detail: string }[];
  clientsList: {
    id: string;
    name: string;
    client: string;
    users: number;
    datasets: number;
    analyses: number;
    reports: number;
    status: string;
    createdAt: string;
  }[];
  recentReports: {
    id: string;
    name: string;
    organization: string;
    generatedBy: string;
    status: string;
    createdAt: string;
  }[];
  recentActivity: {
    id: string;
    timestamp: string;
    user: string;
    role: string;
    organization: string;
    action: string;
    resource: string;
    status: string;
  }[];
  processingStatuses: { label: string; count: number }[];
}

export function PlatformDashboard({ data }: { data: PlatformDashboardData }) {
  const icons: Record<string, typeof Users> = {
    "Total Clients": Building2,
    "Active Clients": ShieldCheck,
    "Total Users": Users,
    "Total Analysts": Users,
    "Total Datasets": Database,
    "Total Analyses": BarChart3,
    "Total Reports": FileText,
    "Pending Invitations": Mail,
  };
  const mainLabels = ["Total Clients", "Total Users", "Total Datasets", "Total Analyses"];
  const metrics = data.metrics.map((metric) => ({ ...metric, icon: icons[metric.label] ?? Activity }));
  const mainMetrics = metrics.filter((metric) => mainLabels.includes(metric.label));
  const otherMetrics = metrics.filter((metric) => !mainLabels.includes(metric.label));
  const largestStatus = Math.max(1, ...data.processingStatuses.map((status) => status.count));

  return (
    <div className="space-y-8">
      <PageHeading title="Platform Dashboard" description="Overview of the BizPulse platform" />
      <section className="space-y-4" aria-label="Platform metrics">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {mainMetrics.map((metric) => <MetricCard key={metric.label} {...metric} href={metricDestinations[metric.label]} />)}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {otherMetrics.map(({ label, value, detail, icon: Icon }) => (
            <Link key={label} href={metricDestinations[label] ?? "/platform/dashboard"} title={detail} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm hover:shadow-md">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E4ECFA] text-[#2459C9]"><Icon className="h-5 w-5" /></span>
              <span><span className="block text-xl font-semibold text-[#17233B]">{value}</span><span className="block text-xs text-[#64748B]">{label}</span></span>
            </Link>
          ))}
        </div>
      </section>

      <Panel title="Clients" icon={Building2} action={<Link href="/platform/clients" className="text-sm font-semibold text-[#2459C9] hover:text-[#17233B]">View all</Link>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <TableHead columns={["Workspace", "Client", "Analysts", "Datasets", "Analyses", "Reports", "Status", "Created", "Action"]} />
            <tbody className="divide-y divide-[#E4EAF5]">
              {data.clientsList.map((client) => (
                <tr key={client.id}>
                  <td className="px-4 py-4 font-medium text-[#17233B]">{client.name}</td>
                  <td className="px-4 py-4 text-[#64748B]">{client.client}</td>
                  <td className="px-4 py-4 text-[#64748B]">{Math.max(client.users - 1, 0)}</td>
                  <td className="px-4 py-4 text-[#64748B]">{client.datasets}</td>
                  <td className="px-4 py-4 text-[#64748B]">{client.analyses}</td>
                  <td className="px-4 py-4 text-[#64748B]">{client.reports}</td>
                  <td className="px-4 py-4"><StatusBadge status={client.status} /></td>
                  <td className="px-4 py-4 text-[#64748B]">{client.createdAt}</td>
                  <td className="px-4 py-4"><Link href="/platform/clients" className="font-medium text-[#2459C9] hover:text-[#17233B]">View</Link></td>
                </tr>
              ))}
              {data.clientsList.length === 0 && <EmptyRow colSpan={9} text="No Client workspaces have been registered yet." />}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Recent Activity" icon={Activity}>
          {data.recentActivity.length > 0 ? (
            <div className="divide-y divide-[#E4EAF5]">
              {data.recentActivity.map((item) => (
                <div key={item.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#17233B]">{item.action}</p>
                    <p className="mt-1 text-xs text-[#64748B]">{item.user} · {item.organization} · {item.resource}</p>
                  </div>
                  <time className="shrink-0 text-xs text-[#64748B]">{item.timestamp}</time>
                </div>
              ))}
            </div>
          ) : <EmptyState text="No platform activity has been recorded yet." />}
          <Link href="/platform/activity" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#2459C9] hover:text-[#17233B]">Open activity log <ArrowRight className="h-4 w-4" /></Link>
        </Panel>

        <Panel title="Analysis Status" icon={BarChart3}>
          <div className="space-y-4">
            {data.processingStatuses.map((status) => (
              <div key={status.label}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="text-[#17233B]">{status.label}</span>
                  <span className="font-semibold text-[#2459C9]">{status.count}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#E4ECFA]">
                  <div className="h-full rounded-full bg-[#2459C9]" style={{ width: `${(status.count / largestStatus) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-5 text-[#64748B]">Counts reflect persisted Analysis records.</p>
        </Panel>
      </div>

      <Panel title="Recent Reports" icon={FileText} action={<Link href="/platform/reports" className="text-sm font-semibold text-[#2459C9] hover:text-[#17233B]">View all</Link>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <TableHead columns={["Report", "Organization", "Generated By", "Status", "Created", "Action"]} />
            <tbody className="divide-y divide-[#E4EAF5]">
              {data.recentReports.map((report) => (
                <tr key={report.id}>
                  <td className="px-4 py-4 font-medium text-[#17233B]">{report.name}</td>
                  <td className="px-4 py-4 text-[#64748B]">{report.organization}</td>
                  <td className="px-4 py-4 text-[#64748B]">{report.generatedBy}</td>
                  <td className="px-4 py-4"><StatusBadge status={report.status} /></td>
                  <td className="px-4 py-4 text-[#64748B]">{report.createdAt}</td>
                  <td className="px-4 py-4"><Link href="/platform/reports" className="font-medium text-[#2459C9] hover:text-[#17233B]">View</Link></td>
                </tr>
              ))}
              {data.recentReports.length === 0 && <EmptyRow colSpan={6} text="No reports have been generated yet." />}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

export function PlatformClients({ rows }: { rows: TableRow[] }) {
  return <TablePage
    title="Clients"
    description="Manage and monitor Client accounts and their workspaces."
    rows={rows}
    columns={[
      { label: "Client", key: "name" },
      { label: "Email", key: "email" },
      { label: "Workspace", key: "workspace" },
      { label: "Analysts", key: "members" },
      { label: "Datasets", key: "datasets" },
      { label: "Status", key: "status" },
      { label: "Created", key: "createdAt" },
      { label: "Action", key: "action" },
    ]}
    filters={[{ label: "Filter status", key: "status", options: ["All", "ACTIVE", "SUSPENDED"] }]}
  />;
}

export function PlatformUsers({ rows }: { rows: TableRow[] }) {
  return (
    <div className="space-y-4">
      <p className="text-xs leading-5 text-[#64748B]">SUPER_ADMIN is a platform role; CLIENT and ANALYST are workspace roles. Account status is tracked separately.</p>
      <TablePage
        title="Users"
        description="Platform accounts and their organization membership."
        rows={rows}
        columns={[
          { label: "Name", key: "name" },
          { label: "Email", key: "email" },
          { label: "Role", key: "role" },
          { label: "Organization", key: "organization" },
          { label: "Status", key: "status" },
          { label: "Created", key: "createdAt" },
          { label: "Action", key: "action" },
        ]}
        filters={[
          { label: "Filter role", key: "role", options: ["All", "SUPER_ADMIN", "CLIENT", "ANALYST"] },
          { label: "Filter status", key: "status", options: ["All", "ACTIVE", "SUSPENDED"] },
        ]}
      />
    </div>
  );
}

export function PlatformInvitations({ rows }: { rows: TableRow[] }) {
  return (
    <div className="space-y-8">
      <PageHeading title="Invitations" description="Monitor invitations sent to client organizations." />
      <Panel title="Invitation monitoring" icon={Mail}>
        <p className="mb-4 text-xs leading-5 text-[#64748B]">Monitor Client invitations and Analyst workspace invitations across workspaces.</p>
        <TableContent
          rows={rows}
          columns={[
            { label: "Email", key: "email" },
            { label: "Organization", key: "organization" },
            { label: "Role", key: "role" },
            { label: "Invited By", key: "invitedBy" },
            { label: "Status", key: "status" },
            { label: "Created", key: "createdAt" },
            { label: "Expires", key: "expiresAt" },
          ]}
          emptyText="No invitations have been created yet."
        />
      </Panel>
    </div>
  );
}

export function PlatformDatasets({ rows }: { rows: TableRow[] }) {
  return <TablePage
    title="Datasets"
    description="Monitor dataset records across all client organizations. Upload and processing workflows are not managed here."
    rows={rows}
    columns={[
      { label: "Dataset", key: "name" },
      { label: "Organization", key: "organization" },
      { label: "Uploaded By", key: "uploadedBy" },
      { label: "Format", key: "format" },
      { label: "Rows", key: "rows" },
      { label: "Status", key: "status" },
      { label: "Created", key: "createdAt" },
      { label: "Action", key: "action" },
    ]}
    filters={[{ label: "Filter status", key: "status", options: ["All", "Uploaded", "Processing", "Completed", "Failed"] }]}
    emptyText="No datasets have been uploaded yet."
  />;
}

export function PlatformAnalyses({ rows }: { rows: TableRow[] }) {
  return <TablePage
    title="Analyses"
    description="Review user-created analyses and their persisted status."
    rows={rows}
    columns={[
      { label: "Analysis", key: "name" },
      { label: "Organization", key: "organization" },
      { label: "Created By", key: "createdBy" },
      { label: "Type", key: "type" },
      { label: "Status", key: "status" },
      { label: "Created", key: "createdAt" },
      { label: "Completed", key: "completedAt" },
      { label: "Action", key: "action" },
    ]}
    filters={[{ label: "Filter status", key: "status", options: ["All", "Pending", "Processing", "Completed", "Failed"] }]}
    emptyText="No analyses have been created yet."
  />;
}

export function PlatformReports({ rows }: { rows: TableRow[] }) {
  return <TablePage
    title="Reports"
    description="Review generated reports across client organizations."
    rows={rows}
    columns={[
      { label: "Report", key: "name" },
      { label: "Organization", key: "organization" },
      { label: "Type", key: "type" },
      { label: "Generated By", key: "generatedBy" },
      { label: "Status", key: "status" },
      { label: "Created", key: "createdAt" },
      { label: "Action", key: "action" },
    ]}
    filters={[{ label: "Filter status", key: "status", options: ["All", "Completed"] }]}
    emptyText="No reports have been generated yet."
  />;
}

export function PlatformActivity({ rows, audit = false }: { rows: TableRow[]; audit?: boolean }) {
  return <TablePage
    title={audit ? "Audit Logs" : "Activity"}
    description={audit ? "Review recorded audit events. Sensitive details are intentionally excluded." : "Recent platform and organization activity."}
    rows={rows}
    columns={audit ? [
      { label: "Timestamp", key: "timestamp" },
      { label: "User", key: "user" },
      { label: "Role", key: "role" },
      { label: "Action", key: "action" },
      { label: "Resource", key: "resource" },
      { label: "Organization", key: "organization" },
      { label: "Status", key: "status" },
    ] : [
      { label: "Time", key: "timestamp" },
      { label: "User", key: "user" },
      { label: "Role", key: "role" },
      { label: "Organization", key: "organization" },
      { label: "Action", key: "action" },
      { label: "Resource", key: "resource" },
      { label: "Status", key: "status" },
    ]}
    filters={[
      { label: "Filter role", key: "role", options: ["All", "SUPER_ADMIN", "CLIENT", "ANALYST"] },
      { label: "Filter user", key: "user", options: ["All", ...new Set(rows.map((row) => row.user))] },
      { label: "Filter action", key: "action", options: ["All", ...new Set(rows.map((row) => row.action))] },
      { label: "Filter organization", key: "organization", options: ["All", ...new Set(rows.map((row) => row.organization))] },
      { label: "Filter status", key: "status", options: ["All", "Recorded"] },
    ]}
    emptyText="No audit activity has been recorded yet."
    dateFilter
  />;
}

export function PlatformProfile() {
  const { userName, email } = usePlatformWorkspace();
  return (
    <div className="space-y-8">
      <PageHeading title="Profile" description="Your Super Admin name, email and role." />
      <div className="max-w-2xl [&_section]:rounded-3xl [&_section]:bg-white [&_section]:p-7 [&_section]:shadow-sm">
        <ProfileEditor name={userName} email={email} role="SUPER_ADMIN" />
      </div>
    </div>
  );
}

const SETTINGS_SECTIONS = [
  { id: "account", title: "Manage account", text: "Your account details and profile", icon: UserRound },
  { id: "security", title: "Security", text: "Change your password", icon: ShieldCheck },
  { id: "preferences", title: "Preferences", text: "Appearance, language and timezone", icon: SlidersHorizontal },
] as const;

export function PlatformSettings() {
  const { userName, email } = usePlatformWorkspace();
  const [section, setSection] = useState<(typeof SETTINGS_SECTIONS)[number]["id"]>("account");
  const setPlatformAppearance = usePlatformAppearance();
  const preferenceKey = `bizpulse:platform-preferences:${email.toLowerCase()}`;
  const savedPreferences = useSyncExternalStore(
    (callback) => subscribeToPlatformPreferences(preferenceKey, callback),
    () => getPlatformPreferencesSnapshot(preferenceKey),
    () => null
  );
  const storedPreferenceState = useMemo(() => {
    if (savedPreferences === PLATFORM_PREFERENCES_READ_ERROR) {
      return {
        preferences: DEFAULT_PLATFORM_PREFERENCES,
        error: "Saved preferences could not be read from this browser.",
      };
    }
    if (savedPreferences === null) {
      return {
        preferences: DEFAULT_PLATFORM_PREFERENCES,
        error: "",
      };
    }
    try {
      const parsed: unknown = JSON.parse(savedPreferences);
      const normalized = normalizePlatformPreferences(parsed);
      if (!normalized) {
        throw new Error("Stored platform preferences are invalid.");
      }
      return { preferences: normalized, error: "" };
    } catch {
      return {
        preferences: DEFAULT_PLATFORM_PREFERENCES,
        error: "Saved preferences could not be loaded from this browser.",
      };
    }
  }, [savedPreferences]);
  const preferences = storedPreferenceState.preferences;
  const [preferencesMessage, setPreferencesMessage] = useState("");

  function updatePreference<K extends keyof typeof DEFAULT_PLATFORM_PREFERENCES>(
    key: K,
    value: (typeof DEFAULT_PLATFORM_PREFERENCES)[K]
  ) {
    const updated = { ...preferences, [key]: value };
    try {
      localStorage.setItem(preferenceKey, JSON.stringify(updated));
      window.dispatchEvent(new Event(PLATFORM_PREFERENCES_EVENT));
      setPreferencesMessage("Preferences are saved in this browser for this platform account.");
    } catch {
      setPreferencesMessage("This browser could not save the preferences.");
    }
  }

  function updateAppearance(appearance: PlatformPreferences["appearance"]) {
    updatePreference("appearance", appearance);
    setPlatformAppearance(appearance);
  }

  return (
    <div className="space-y-8">
      <PageHeading title="Settings" description="Manage your account, security and preferences." />
      <div className="grid items-start gap-6 lg:grid-cols-[20rem_1fr]">
        <nav aria-label="Settings sections" className="space-y-2 rounded-3xl bg-white p-3 shadow-sm">
          {SETTINGS_SECTIONS.map(({ id, title, text, icon: Icon }) => (
            <button key={id} type="button" aria-current={section === id ? "true" : undefined} onClick={() => setSection(id)} className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left ${section === id ? "bg-[#E4ECFA]" : "hover:bg-[#F1F5FC]"}`}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2459C9] text-white"><Icon className="h-5 w-5" /></span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-[#17233B]">{title}</span><span className="block text-xs text-[#64748B]">{text}</span></span>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#64748B]" />
            </button>
          ))}
        </nav>
        <div className="max-w-2xl">
          {section === "account" && (
            <Panel title="Manage account" icon={UserRound}>
              <p className="text-sm text-[#64748B]">Signed in as</p>
              <p className="mt-1 font-semibold text-[#17233B]">{userName}</p>
              <p className="break-all text-sm text-[#64748B]">{email}</p>
              <Link href="/platform/profile" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2459C9] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1B479F]">Open profile <ArrowRight className="h-4 w-4" /></Link>
            </Panel>
          )}
          {section === "security" && (
            <Panel title="Change password" icon={ShieldCheck}>
              <p className="mb-5 text-sm text-[#64748B]">You will be asked to log in again after changing it.</p>
              <ChangePasswordForm />
            </Panel>
          )}
          {section === "preferences" && (
            <Panel title="Preferences" icon={Settings}>
              <PreferenceSelect label="Appearance" value={preferences.appearance} options={["Light", "Dark"]} onChange={updateAppearance} />
              {["Language", "Timezone"].map((label) => (
                <div key={label} className="mt-4 flex items-center justify-between rounded-xl bg-[#F1F5FC] px-4 py-3 text-sm">
                  <span className="font-medium text-[#17233B]">{label}</span>
                  <span className="text-xs text-[#64748B]">Coming soon</span>
                </div>
              ))}
              <p role={(preferencesMessage || storedPreferenceState.error).includes("could not") ? "alert" : "status"} className="mt-4 text-xs text-[#64748B]">{preferencesMessage || storedPreferenceState.error || "Preferences are stored in this browser for this platform account."}</p>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}

type PlatformPreferences = {
  appearance: "Light" | "Dark";
  language: "English" | "Nepali";
  timezone: "UTC" | "Asia/Kathmandu" | "America/New_York";
};

const DEFAULT_PLATFORM_PREFERENCES: PlatformPreferences = {
  appearance: "Light",
  language: "English",
  timezone: "UTC",
};
const PLATFORM_PREFERENCES_EVENT = "bizpulse:platform-preferences";
const PLATFORM_PREFERENCES_READ_ERROR = "PLATFORM_PREFERENCES_READ_ERROR";

function getPlatformPreferencesSnapshot(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return PLATFORM_PREFERENCES_READ_ERROR;
  }
}

function subscribeToPlatformPreferences(key: string, callback: () => void) {
  const handleChange = (event: Event) => {
    if (event instanceof StorageEvent && event.key !== key) return;
    callback();
  };
  window.addEventListener("storage", handleChange);
  window.addEventListener(PLATFORM_PREFERENCES_EVENT, handleChange);
  return () => {
    window.removeEventListener("storage", handleChange);
    window.removeEventListener(PLATFORM_PREFERENCES_EVENT, handleChange);
  };
}

function normalizePlatformPreferences(value: unknown): PlatformPreferences | null {
  if (typeof value !== "object" || value === null) return null;
  const preferences = value as Record<string, unknown>;
  const appearance = preferences.appearance === "System" ? "Light" : preferences.appearance;
  const language = preferences.language;
  const timezone = preferences.timezone;
  if (appearance !== "Light" && appearance !== "Dark") return null;
  if (language !== "English" && language !== "Nepali") return null;
  if (timezone !== "UTC" && timezone !== "Asia/Kathmandu" && timezone !== "America/New_York") return null;
  return { appearance, language, timezone };
}

function TablePage({
  title,
  description,
  rows,
  columns,
  filters = [],
  emptyText,
  dateFilter = false,
}: {
  title: string;
  description: string;
  rows: TableRow[];
  columns: TableColumn[];
  filters?: TableFilter[];
  emptyText?: string;
  dateFilter?: boolean;
}) {
  return (
    <div className="space-y-8">
      <PageHeading title={title} description={description} />
      <Panel title={title} icon={FileText}>
        <TableContent rows={rows} columns={columns} filters={filters} emptyText={emptyText} dateFilter={dateFilter} />
      </Panel>
    </div>
  );
}

function TableContent({
  rows,
  columns,
  filters = [],
  emptyText = "No records found.",
  dateFilter = false,
}: {
  rows: TableRow[];
  columns: TableColumn[];
  filters?: TableFilter[];
  emptyText?: string;
  dateFilter?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string>>({});
  const [date, setDate] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedRecord, setSelectedRecord] = useState<TableRow | null>(null);
  const [recordDetails, setRecordDetails] = useState<unknown>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [actionPending, setActionPending] = useState(false);
  const endpoint = platformDetailsEndpoint(pathname);
  const filteredRows = useMemo(() => rows.filter((row) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || Object.values(row).some((value) => value.toLowerCase().includes(query));
    const matchesFilters = filters.every((filter) => {
      const selected = selectedFilters[filter.key] ?? "All";
      if (selected === "All") return true;
      if (filter.key === "users" && selected === "Has users") return Number(row.users) > 0;
      if (filter.key === "users" && selected === "No users") return Number(row.users) === 0;
      return row[filter.key] === selected;
    });
    const matchesDate = !date || (row.dateKey ?? "").startsWith(date);
    return matchesSearch && matchesFilters && matchesDate;
  }), [rows, search, filters, selectedFilters, date]);

  async function openRecord(row: TableRow) {
    if (!endpoint || !row.id) {
      setNotice("This record does not have a details page.");
      return;
    }
    setSelectedRecord(row);
    setRecordDetails(null);
    setDetailsError("");
    setDetailsLoading(true);
    try {
      const response = await fetch(`${endpoint}/${encodeURIComponent(row.id)}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error ?? "Record details could not be loaded.");
      }
      setRecordDetails(result.data);
    } catch (error) {
      setDetailsError(error instanceof Error ? error.message : "Record details could not be loaded.");
    } finally {
      setDetailsLoading(false);
    }
  }

  async function updateAccountStatus() {
    if (!endpoint || !selectedRecord?.id) return;
    const status = selectedRecord.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    setActionPending(true);
    setDetailsError("");
    try {
      const response = await fetch(`${endpoint}/${encodeURIComponent(selectedRecord.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error ?? "Account status could not be updated.");
      }
      setNotice(`Account status changed to ${status}.`);
      setSelectedRecord(null);
      router.refresh();
    } catch (error) {
      setDetailsError(error instanceof Error ? error.message : "Account status could not be updated.");
    } finally {
      setActionPending(false);
    }
  }

  function downloadDetails() {
    if (!recordDetails || !selectedRecord) return;
    const blob = new Blob([JSON.stringify(recordDetails, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${selectedRecord.name || "platform-record"}.json`.replace(/[^a-zA-Z0-9._-]/g, "_");
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:flex-wrap">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search {columns[0]?.label ?? "records"}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${columns[0]?.label.toLowerCase() ?? "records"}`} className="h-11 w-full rounded-xl border border-[#E4EAF5] bg-white pl-9 pr-3 text-sm outline-none focus:border-[#2459C9]" />
        </label>
        {dateFilter && (
          <label>
            <span className="sr-only">Filter by date</span>
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="h-11 w-full rounded-xl border border-[#E4EAF5] bg-white px-3 text-sm text-[#2459C9] outline-none focus:border-[#2459C9]" />
          </label>
        )}
        {filters.map((filter) => (
          <label key={filter.key}>
            <span className="sr-only">{filter.label}</span>
            <select value={selectedFilters[filter.key] ?? "All"} onChange={(event) => setSelectedFilters((current) => ({ ...current, [filter.key]: event.target.value }))} className="h-11 w-full min-w-40 rounded-xl border border-[#E4EAF5] bg-white px-3 text-sm text-[#2459C9] outline-none focus:border-[#2459C9]">
              {filter.options.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
        ))}
      </div>
      {notice && <InlineNotice onClose={() => setNotice("")}>{notice}</InlineNotice>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <TableHead columns={columns.map((column) => column.label)} />
          <tbody className="divide-y divide-[#E4EAF5]">
            {filteredRows.map((row) => (
              <tr key={row.id ?? Object.values(row).join("-")}>
                {columns.map((column) => (
                  <td key={column.key} className={`px-4 py-4 ${column.key === "name" || column.key === "email" ? "font-medium text-[#17233B]" : "text-[#64748B]"}`}>
                    {column.key === "status" ? <StatusBadge status={row[column.key] ?? "Not tracked"} /> :
                      column.key === "role" ? <RoleBadge role={row[column.key] ?? "Unknown"} /> :
                        column.key === "action" ? <button type="button" className="font-medium text-[#2459C9] hover:text-[#17233B]" onClick={() => void openRecord(row)}>{row[column.key] ?? "View"}</button> :
                          row[column.key] || "—"}
                  </td>
                ))}
              </tr>
            ))}
            {filteredRows.length === 0 && <EmptyRow colSpan={columns.length} text={search || date || Object.keys(selectedFilters).length ? "No records match these filters." : emptyText} />}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-[#64748B]">{filteredRows.length} of {rows.length} records</p>
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B4D]/40 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="platform-record-title" className="max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-3xl border border-[#E4EAF5] bg-white shadow-xl">
            <header className="flex items-center justify-between border-b border-[#E4EAF5] px-5 py-4">
              <div>
                <h2 id="platform-record-title" className="font-semibold text-[#17233B]">{selectedRecord.name || selectedRecord.email || "Record details"}</h2>
                <p className="text-xs text-[#64748B]">{selectedRecord.email ?? selectedRecord.id}</p>
              </div>
              <button type="button" onClick={() => setSelectedRecord(null)} className="rounded-xl px-3 py-1.5 text-sm text-[#2459C9] hover:bg-[#F1F5FC]">Close</button>
            </header>
            <div className="max-h-[calc(85vh-4.5rem)] space-y-4 overflow-y-auto p-5">
              {detailsLoading && <p role="status" className="text-sm text-[#64748B]">Loading record details…</p>}
              {detailsError && <p role="alert" className="text-sm text-red-700">{detailsError}</p>}
              {recordDetails !== null && (
                <pre className="overflow-x-auto rounded-xl bg-[#F1F5FC] p-4 text-xs leading-5 text-[#17233B]">{JSON.stringify(recordDetails, null, 2)}</pre>
              )}
              {recordDetails !== null && pathname === "/platform/datasets" && (
                <a href={`/api/v1/platform/datasets/${encodeURIComponent(selectedRecord.id)}/download`} className="inline-flex rounded-xl bg-[#2459C9] px-4 py-2 text-sm font-medium text-white">Download original file</a>
              )}
              {recordDetails !== null && (pathname === "/platform/reports" || pathname === "/platform/analyses") && (
                <button type="button" onClick={downloadDetails} className="rounded-xl border border-[#C9D6EE] px-4 py-2 text-sm font-medium text-[#2459C9]">Download details</button>
              )}
              {recordDetails !== null && (pathname === "/platform/clients" || pathname === "/platform/users") && selectedRecord.status && (
                <button
                  type="button"
                  disabled={actionPending}
                  onClick={() => void updateAccountStatus()}
                  className="rounded-xl bg-[#2459C9] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  {actionPending ? "Saving…" : selectedRecord.status === "ACTIVE" ? "Suspend account" : "Activate account"}
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}

function platformDetailsEndpoint(pathname: string | null): string | null {
  const endpoints: Record<string, string> = {
    "/platform/clients": "/api/v1/platform/clients",
    "/platform/users": "/api/v1/platform/users",
    "/platform/datasets": "/api/v1/platform/datasets",
    "/platform/analyses": "/api/v1/platform/analyses",
    "/platform/reports": "/api/v1/platform/reports",
  };
  return pathname ? endpoints[pathname] ?? null : null;
}

function PageHeading({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <p className="text-sm font-medium text-[#2459C9]">Platform Administration</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#17233B]">{title}</h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-[#64748B]">{description}</p>
    </div>
  );
}

function Panel({ title, icon: Icon, action, children }: { title: string; icon: typeof Users; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-[#E4EAF5] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2"><Icon className="h-5 w-5 text-[#2459C9]" /><h2 className="font-semibold text-[#17233B]">{title}</h2></div>
        {action}
      </div>
      {children}
    </section>
  );
}

function MetricCard({ label, value, detail, href, icon: Icon }: { label: string; value: string; detail: string; href?: string; icon: typeof Users }) {
  const content = <><div className="flex items-center justify-between gap-3"><span className="text-sm font-medium text-[#64748B]">{label}</span><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2E66D8] to-[#1F4AA3] text-white [&_svg]:text-white"><Icon className="h-5 w-5" /></span></div><p className="mt-3 text-3xl font-semibold text-[#17233B]">{value}</p><p className="mt-1 text-xs leading-5 text-[#64748B]">{detail}</p></>;
  const className = "block rounded-3xl bg-white p-5 shadow-lg shadow-[#2459C9]/10 transition-shadow hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2459C9]";
  return href ? <Link href={href} aria-label={`View ${label.toLowerCase()}`} className={className}>{content}</Link> : <div className={className}>{content}</div>;
}

function TableHead({ columns }: { columns: string[] }) {
  return <thead className="bg-[#F1F5FC] text-xs text-[#64748B]"><tr>{columns.map((column) => <th key={column} className="px-4 py-3 font-medium">{column}</th>)}</tr></thead>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="rounded-xl border border-dashed border-[#C9D6EE] bg-white px-4 py-8 text-center text-sm text-[#64748B]">{text}</div>;
}

function EmptyRow({ colSpan, text }: { colSpan: number; text: string }) {
  return <tr><td colSpan={colSpan} className="px-4 py-8 text-center text-sm text-[#64748B]">{text}</td></tr>;
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const styles: Record<string, string> = {
    active: "bg-[#E7F4EA] text-[#256B3A]",
    completed: "bg-[#E7F4EA] text-[#256B3A]",
    accepted: "bg-[#E7F4EA] text-[#256B3A]",
    ready: "bg-[#E7F4EA] text-[#256B3A]",
    pending: "bg-[#FFF4D9] text-[#8A5A00]",
    uploaded: "bg-[#E4ECFA] text-[#1F4AA3]",
    processing: "bg-[#E4ECFA] text-[#1F4AA3]",
    running: "bg-[#E4ECFA] text-[#1F4AA3]",
    recorded: "bg-[#E4ECFA] text-[#1F4AA3]",
    suspended: "bg-[#F1E7E7] text-[#9B3535]",
    expired: "bg-[#F1E7E7] text-[#9B3535]",
    failed: "bg-[#F1E7E7] text-[#9B3535]",
  };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[normalized] ?? "bg-[#F1F5FC] text-[#64748B]"}`}>{status}</span>;
}

function RoleBadge({ role }: { role: string }) {
  const style = role === "SUPER_ADMIN" ? "bg-[#17233B] text-white" : role === "ANALYST" ? "bg-[#E4ECFA] text-[#2459C9]" : "bg-[#F1F5FC] text-[#64748B]";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${style}`}>{role}</span>;
}

function PreferenceSelect<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: T[]; onChange: (value: T) => void }) {
  return <label className="mt-4 block text-sm font-medium text-[#17233B] first:mt-0">{label}<select value={value} onChange={(event) => {
    const selected = options.find((option) => option === event.target.value);
    if (selected !== undefined) onChange(selected);
  }} className="mt-2 h-11 w-full rounded-xl border border-[#E4EAF5] bg-white px-3 text-sm font-normal text-[#2459C9]">{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
}

function InlineNotice({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return <div role="status" className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-[#E4EAF5] bg-[#F1F5FC] px-4 py-3 text-sm text-[#2459C9]"><span>{children}</span><button type="button" onClick={onClose} className="rounded p-1 hover:bg-[#E4ECFA]" aria-label="Dismiss message"><X className="h-4 w-4" /></button></div>;
}

