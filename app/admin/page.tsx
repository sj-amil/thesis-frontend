// app/admin/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
	Users,
	FileText,
	ShoppingCart,
	CheckCircle,
	AlertCircle,
	Clock,
	BarChart3,
	ArrowUpRight,
	ArrowDownRight,
	Plus,
	Eye,
	ShieldCheck,
	Microscope,
} from "lucide-react";
import {
	Area,
	AreaChart,
	CartesianGrid,
	XAxis,
	Tooltip,
	ResponsiveContainer,
} from "recharts";

import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

// ─────────────────────────────────────────────────────────────
// 🔹 MOCK DATA
// ─────────────────────────────────────────────────────────────

type AdminStats = {
	pendingVerifications: number;
	verificationsChange: number;
	activeRfqs: number;
	rfqsChange: number;
	ordersInProduction: number;
	productionChange: number;
	pendingQc: number;
	qcChange: number;
};

const MOCK_STATS: AdminStats = {
	pendingVerifications: 12,
	verificationsChange: 15.4,
	activeRfqs: 34,
	rfqsChange: 8.2,
	ordersInProduction: 18,
	productionChange: -4.1,
	pendingQc: 5,
	qcChange: 0,
};

type ChartData = { name: string; transactions: number; revenue: number }[];
const MOCK_CHART_DATA: ChartData = [
	{ name: "Jan", transactions: 24, revenue: 4200 },
	{ name: "Feb", transactions: 31, revenue: 5800 },
	{ name: "Mar", transactions: 28, revenue: 5100 },
	{ name: "Apr", transactions: 39, revenue: 7200 },
	{ name: "May", transactions: 45, revenue: 8900 },
	{ name: "Jun", transactions: 52, revenue: 10400 },
];

type PendingVerification = {
	id: string;
	companyName: string;
	contactEmail: string;
	submittedAt: string;
	documents: number;
	status: "pending" | "approved" | "rejected";
};

const MOCK_VERIFICATIONS: PendingVerification[] = [
	{
		id: "v1",
		companyName: "Delta Seafood Processors",
		contactEmail: "info@deltaseafood.com",
		submittedAt: "2026-06-10",
		documents: 4,
		status: "pending",
	},
	{
		id: "v2",
		companyName: "Bengal Fish Traders Co.",
		contactEmail: "sales@bengalfish.bd",
		submittedAt: "2026-06-08",
		documents: 3,
		status: "pending",
	},
	{
		id: "v3",
		companyName: "Chittagong Export Hub",
		contactEmail: "ops@ctgexport.com",
		submittedAt: "2026-06-05",
		documents: 5,
		status: "pending",
	},
];

type QcQueue = {
	id: string;
	poNumber: string;
	supplier: string;
	stage: string;
	priority: "high" | "medium" | "low";
	requestedAt: string;
};

const MOCK_QC_QUEUE: QcQueue[] = [
	{
		id: "qc1",
		poNumber: "PO-2026-00789",
		supplier: "OceanFresh Exports Ltd.",
		stage: "Final Inspection",
		priority: "high",
		requestedAt: "2026-06-11",
	},
	{
		id: "qc2",
		poNumber: "PO-2026-00792",
		supplier: "Bengal Fish Traders Co.",
		stage: "In-Process Check",
		priority: "medium",
		requestedAt: "2026-06-10",
	},
	{
		id: "qc3",
		poNumber: "PO-2026-00795",
		supplier: "Delta Seafood Processors",
		stage: "Pre-Shipment Audit",
		priority: "low",
		requestedAt: "2026-06-09",
	},
];

// ─────────────────────────────────────────────────────────────
// 🔹 SIDEBAR MENU
// ─────────────────────────────────────────────────────────────

const ADMIN_MENU = [
	{ title: "Dashboard", url: "/admin", icon: "layout-dashboard", active: true },
	{ title: "Verifications", url: "/admin/verifications", icon: "shield-check" },
	{ title: "Quotes Review", url: "/admin/quotes", icon: "file-text" },
	{ title: "QC Inspections", url: "/admin/qc", icon: "microscope" },
	{ title: "Documents", url: "/admin/documents", icon: "folder" },
	{ title: "Users", url: "/admin/users", icon: "users" },
	{ title: "Settings", url: "/admin/settings", icon: "settings" },
];

// ─────────────────────────────────────────────────────────────
// 🔹 HELPER FUNCTIONS
// ─────────────────────────────────────────────────────────────

const formatDate = (isoString: string) =>
	new Date(isoString).toLocaleDateString("en-US", {
		year: "numeric",
		month: "short",
		day: "numeric",
	});

const formatCurrency = (amount: number) =>
	new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
		amount,
	);

const getStatusBadge = (status: string) => {
	const config: Record<
		string,
		{
			variant: "default" | "secondary" | "destructive" | "outline";
			label: string;
		}
	> = {
		pending: { variant: "secondary", label: "Pending" },
		approved: { variant: "default", label: "Approved" },
		rejected: { variant: "destructive", label: "Rejected" },
		high: { variant: "destructive", label: "High" },
		medium: { variant: "outline", label: "Medium" },
		low: { variant: "secondary", label: "Low" },
	};
	const cfg = config[status] || {
		variant: "secondary" as const,
		label: status,
	};
	return (
		<Badge variant={cfg.variant} className="text-xs">
			{cfg.label}
		</Badge>
	);
};

// ─────────────────────────────────────────────────────────────
// 🔹 MAIN PAGE COMPONENT
// ─────────────────────────────────────────────────────────────

export default function AdminDashboardPage() {
	const router = useRouter();
	const [stats] = useState<AdminStats>(MOCK_STATS);
	const [chartData] = useState<ChartData>(MOCK_CHART_DATA);
	const [verifications] = useState<PendingVerification[]>(MOCK_VERIFICATIONS);
	const [qcQueue] = useState<QcQueue[]>(MOCK_QC_QUEUE);

	return (
		<SidebarProvider
			style={
				{
					"--sidebar-width": "calc(var(--spacing) * 72)",
					"--header-height": "calc(var(--spacing) * 12)",
				} as React.CSSProperties
			}
		>
			<AppSidebar variant="inset" items={ADMIN_MENU} userRole="admin" />
			<SidebarInset>
				<SiteHeader />
				<div className="flex flex-1 flex-col">
					<div className="@container/main flex flex-1 flex-col gap-2">
						<div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
							{/* Header */}
							<div className="flex flex-col gap-4 px-4 lg:px-6">
								<div className="flex items-center justify-between">
									<div>
										<h1 className="text-2xl font-bold tracking-tight">
											Admin Operations Hub
										</h1>
										<p className="text-muted-foreground">
											Manage verifications, quotes, QC, and platform analytics
										</p>
									</div>
									<Button onClick={() => router.push("/admin/verifications")}>
										<Plus className="mr-2 h-4 w-4" /> View All Verifications
									</Button>
								</div>
							</div>

							{/* Stats Cards */}
							<div className="grid gap-4 px-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
								<Card>
									<CardHeader className="flex flex-row items-center justify-between pb-2">
										<CardTitle className="text-sm font-medium text-muted-foreground">
											Pending Verifications
										</CardTitle>
										<Users className="h-4 w-4 text-muted-foreground" />
									</CardHeader>
									<CardContent>
										<div className="text-2xl font-bold">
											{stats.pendingVerifications}
										</div>
										<div className="flex items-center text-xs text-muted-foreground">
											{stats.verificationsChange >= 0 ? (
												<ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
											) : (
												<ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
											)}
											{Math.abs(stats.verificationsChange)}% from last month
										</div>
									</CardContent>
								</Card>
								<Card>
									<CardHeader className="flex flex-row items-center justify-between pb-2">
										<CardTitle className="text-sm font-medium text-muted-foreground">
											Active RFQs
										</CardTitle>
										<FileText className="h-4 w-4 text-muted-foreground" />
									</CardHeader>
									<CardContent>
										<div className="text-2xl font-bold">{stats.activeRfqs}</div>
										<div className="flex items-center text-xs text-muted-foreground">
											{stats.rfqsChange >= 0 ? (
												<ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
											) : (
												<ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
											)}
											{Math.abs(stats.rfqsChange)}% from last month
										</div>
									</CardContent>
								</Card>
								<Card>
									<CardHeader className="flex flex-row items-center justify-between pb-2">
										<CardTitle className="text-sm font-medium text-muted-foreground">
											Orders in Production
										</CardTitle>
										<ShoppingCart className="h-4 w-4 text-muted-foreground" />
									</CardHeader>
									<CardContent>
										<div className="text-2xl font-bold">
											{stats.ordersInProduction}
										</div>
										<div className="flex items-center text-xs text-muted-foreground">
											{stats.productionChange >= 0 ? (
												<ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
											) : (
												<ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
											)}
											{Math.abs(stats.productionChange)}% from last month
										</div>
									</CardContent>
								</Card>
								<Card>
									<CardHeader className="flex flex-row items-center justify-between pb-2">
										<CardTitle className="text-sm font-medium text-muted-foreground">
											Pending QC
										</CardTitle>
										<Microscope className="h-4 w-4 text-muted-foreground" />
									</CardHeader>
									<CardContent>
										<div className="text-2xl font-bold">{stats.pendingQc}</div>
										<div className="flex items-center text-xs text-muted-foreground">
											{stats.qcChange >= 0 ? (
												<ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
											) : (
												<ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
											)}
											{Math.abs(stats.qcChange)}% from last month
										</div>
									</CardContent>
								</Card>
							</div>

							{/* Charts & Activity Grid */}
							<div className="grid gap-4 px-4 md:grid-cols-2 lg:gap-6">
								{/* Transaction & Revenue Trend */}
								<Card>
									<CardHeader>
										<CardTitle>Platform Transaction Trend</CardTitle>
										<CardDescription>
											Monthly transactions and revenue growth
										</CardDescription>
									</CardHeader>
									<CardContent>
										<div className="h-[220px] w-full">
											<ResponsiveContainer width="100%" height="100%">
												<AreaChart data={chartData}>
													<CartesianGrid
														strokeDasharray="3 3"
														className="stroke-muted"
													/>
													<XAxis
														dataKey="name"
														className="text-xs text-muted-foreground"
													/>
													<Tooltip
														contentStyle={{
															backgroundColor: "hsl(var(--card))",
															border: "1px solid hsl(var(--border))",
															borderRadius: "var(--radius)",
														}}
													/>
													<Area
														type="monotone"
														dataKey="transactions"
														stroke="hsl(var(--primary))"
														fill="hsl(var(--primary))"
														fillOpacity={0.15}
													/>
												</AreaChart>
											</ResponsiveContainer>
										</div>
									</CardContent>
								</Card>

								{/* Recent Audit Activity */}
								<Card>
									<CardHeader>
										<CardTitle>Recent Platform Activity</CardTitle>
										<CardDescription>
											Audit trail of critical admin actions
										</CardDescription>
									</CardHeader>
									<CardContent>
										<div className="space-y-4">
											{[
												{
													id: "a1",
													action: "Supplier Approved",
													target: "OceanFresh Exports Ltd.",
													time: "2026-06-12T10:30:00Z",
													type: "success",
												},
												{
													id: "a2",
													action: "Quote Locked",
													target: "QT-2026-00456 (RFQ-2026-00123)",
													time: "2026-06-12T09:15:00Z",
													type: "info",
												},
												{
													id: "a3",
													action: "QC Inspection Completed",
													target: "PO-2026-00790",
													time: "2026-06-11T16:45:00Z",
													type: "success",
												},
												{
													id: "a4",
													action: "Verification Rejected",
													target: "Chittagong Export Hub",
													time: "2026-06-11T11:20:00Z",
													type: "error",
												},
											].map((log) => (
												<div
													key={log.id}
													className="flex items-start gap-3 rounded-lg border p-3"
												>
													<div
														className={`mt-0.5 h-2.5 w-2.5 rounded-full ${
															log.type === "success"
																? "bg-green-500"
																: log.type === "error"
																	? "bg-red-500"
																	: "bg-blue-500"
														}`}
													/>
													<div className="flex-1 space-y-1">
														<div className="flex items-center justify-between">
															<p className="text-sm font-medium">
																{log.action}
															</p>
															<p className="text-xs text-muted-foreground">
																{new Date(log.time).toLocaleTimeString([], {
																	hour: "2-digit",
																	minute: "2-digit",
																})}
															</p>
														</div>
														<p className="text-xs text-muted-foreground">
															{log.target}
														</p>
													</div>
												</div>
											))}
										</div>
									</CardContent>
								</Card>
							</div>

							{/* Admin Workflow Tables */}
							<div className="grid gap-4 px-4 md:grid-cols-2 lg:gap-6">
								{/* Pending Verifications */}
								<Card>
									<CardHeader className="flex flex-row items-center justify-between">
										<div>
											<CardTitle>Pending Supplier Verifications</CardTitle>
											<CardDescription>
												Review compliance documents and approve/reject
											</CardDescription>
										</div>
										<Button
											variant="ghost"
											size="sm"
											onClick={() => router.push("/admin/verifications")}
										>
											View All <Eye className="ml-2 h-4 w-4" />
										</Button>
									</CardHeader>
									<CardContent>
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead>Company</TableHead>
													<TableHead>Submitted</TableHead>
													<TableHead>Docs</TableHead>
													<TableHead className="text-right">Action</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{verifications.map((v) => (
													<TableRow key={v.id}>
														<TableCell>
															<div>
																<p className="font-medium">{v.companyName}</p>
																<p className="text-xs text-muted-foreground">
																	{v.contactEmail}
																</p>
															</div>
														</TableCell>
														<TableCell className="text-muted-foreground">
															{formatDate(v.submittedAt)}
														</TableCell>
														<TableCell>
															<Badge variant="secondary" className="text-xs">
																{v.documents} files
															</Badge>
														</TableCell>
														<TableCell className="text-right">
															<Button
																variant="outline"
																size="sm"
																onClick={() =>
																	router.push(`/admin/verifications/${v.id}`)
																}
															>
																Review
															</Button>
														</TableCell>
													</TableRow>
												))}
											</TableBody>
										</Table>
									</CardContent>
								</Card>

								{/* QC Inspection Queue */}
								<Card>
									<CardHeader className="flex flex-row items-center justify-between">
										<div>
											<CardTitle>QC Inspection Queue</CardTitle>
											<CardDescription>
												Assigned inspections awaiting admin review
											</CardDescription>
										</div>
										<Button
											variant="ghost"
											size="sm"
											onClick={() => router.push("/admin/qc")}
										>
											View All <Eye className="ml-2 h-4 w-4" />
										</Button>
									</CardHeader>
									<CardContent>
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead>PO Number</TableHead>
													<TableHead>Supplier</TableHead>
													<TableHead>Priority</TableHead>
													<TableHead className="text-right">Action</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{qcQueue.map((qc) => (
													<TableRow key={qc.id}>
														<TableCell className="font-mono text-sm">
															{qc.poNumber}
														</TableCell>
														<TableCell className="max-w-[150px] truncate">
															{qc.supplier}
														</TableCell>
														<TableCell>{getStatusBadge(qc.priority)}</TableCell>
														<TableCell className="text-right">
															<Button
																variant="outline"
																size="sm"
																onClick={() =>
																	router.push(`/admin/qc/${qc.id}`)
																}
															>
																Inspect
															</Button>
														</TableCell>
													</TableRow>
												))}
											</TableBody>
										</Table>
									</CardContent>
								</Card>
							</div>

							{/* Demo Info */}
							<div className="px-4 lg:px-6">
								<Card className="bg-muted/30 border-dashed">
									<CardContent className="py-3">
										<p className="text-xs text-muted-foreground">
											💡 <strong>Demo Mode:</strong> All data shown is mock
											data. Replace with Go API fetches when connecting to
											backend. Audit logs auto-track admin actions via backend
											triggers.
										</p>
									</CardContent>
								</Card>
							</div>
						</div>
					</div>
				</div>
			</SidebarInset>
		</SidebarProvider>
	);
}
