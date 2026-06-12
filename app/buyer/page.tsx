"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	FileText,
	Handshake,
	ShoppingCart,
	ArrowUpRight,
	ArrowDownRight,
	Clock,
	CheckCircle,
	AlertCircle,
	Plus,
} from "lucide-react";
import { useRouter } from "next/navigation";

// ─────────────────────────────────────────────────────────────
// 🔹 TYPES & MOCK DATA
// ─────────────────────────────────────────────────────────────

type DashboardStats = {
	totalRfqs: number;
	rfqsChange: number;
	totalQuotations: number;
	quotationsChange: number;
	activeOrders: number;
	ordersChange: number;
	pendingQC: number;
	qcChange: number;
};

type RecentActivity = {
	id: string;
	type: "rfq" | "quotation" | "order" | "qc";
	title: string;
	description: string;
	status: "pending" | "in_progress" | "completed" | "rejected";
	timestamp: string;
};

type ProductionProgress = {
	id: string;
	poNumber: string;
	supplier: string;
	progress: number;
	currentStage: string;
	estimatedCompletion: string;
	status: "on_track" | "delayed" | "at_risk";
};

const MOCK_STATS: DashboardStats = {
	totalRfqs: 24,
	rfqsChange: 12.5,
	totalQuotations: 67,
	quotationsChange: 8.3,
	activeOrders: 12,
	ordersChange: -3.2,
	pendingQC: 3,
	qcChange: 0,
};

const MOCK_RECENT_ACTIVITY: RecentActivity[] = [
	{
		id: "act-1",
		type: "rfq",
		title: "New RFQ Created",
		description: "Frozen Hilsa Fillets - Premium Grade",
		status: "pending",
		timestamp: "2026-06-12T09:30:00Z",
	},
	{
		id: "act-2",
		type: "quotation",
		title: "Quotation Received",
		description: "OceanFresh Exports Ltd. - $14.38/kg",
		status: "pending",
		timestamp: "2026-06-11T14:20:00Z",
	},
	{
		id: "act-3",
		type: "order",
		title: "Order Confirmed",
		description: "PO-2026-00789 - OceanFresh Exports",
		status: "in_progress",
		timestamp: "2026-06-10T11:00:00Z",
	},
	{
		id: "act-4",
		type: "qc",
		title: "QC Inspection Completed",
		description: "PO-2026-00790 - Passed with minor notes",
		status: "completed",
		timestamp: "2026-06-09T16:45:00Z",
	},
];

const MOCK_PRODUCTION_PROGRESS: ProductionProgress[] = [
	{
		id: "prod-1",
		poNumber: "PO-2026-00789",
		supplier: "OceanFresh Exports Ltd.",
		progress: 65,
		currentStage: "Quality Control Inspection",
		estimatedCompletion: "2026-07-28",
		status: "on_track",
	},
	{
		id: "prod-2",
		poNumber: "PO-2026-00790",
		supplier: "Delta Seafood Processors",
		progress: 30,
		currentStage: "Material Sourcing",
		estimatedCompletion: "2026-07-22",
		status: "delayed",
	},
	{
		id: "prod-3",
		poNumber: "PO-2026-00791",
		supplier: "Bengal Fish Traders Co.",
		progress: 90,
		currentStage: "Final Packaging",
		estimatedCompletion: "2026-07-10",
		status: "on_track",
	},
];

// ─────────────────────────────────────────────────────────────
// 🔹 SIDEBAR MENU
// ─────────────────────────────────────────────────────────────

const BUYER_MENU = [
	{
		title: "Dashboard",
		url: "/dashboard",
		icon: "layout-dashboard",
		active: true,
	},
	{ title: "RFQs", url: "/dashboard/buyer/rfqs", icon: "file-text" },
	{ title: "Orders", url: "/dashboard/buyer/orders", icon: "shopping-cart" },
	{ title: "Documents", url: "/dashboard/buyer/documents", icon: "folder" },
	{ title: "Settings", url: "/dashboard/buyer/settings", icon: "settings" },
];

// ─────────────────────────────────────────────────────────────
// 🔹 HELPER FUNCTIONS
// ─────────────────────────────────────────────────────────────

const formatDate = (isoString: string) =>
	new Date(isoString).toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});

const getStatusBadge = (
	status: RecentActivity["status"] | ProductionProgress["status"],
) => {
	const config: Record<
		string,
		{
			variant: "default" | "secondary" | "destructive" | "outline";
			label: string;
			icon: React.ReactNode;
		}
	> = {
		// Activity statuses
		pending: {
			variant: "secondary",
			label: "Pending",
			icon: <Clock className="mr-1 h-3 w-3" />,
		},
		in_progress: {
			variant: "default",
			label: "In Progress",
			icon: <Clock className="mr-1 h-3 w-3" />,
		},
		completed: {
			variant: "default",
			label: "Completed",
			icon: <CheckCircle className="mr-1 h-3 w-3" />,
		},
		rejected: {
			variant: "destructive",
			label: "Rejected",
			icon: <AlertCircle className="mr-1 h-3 w-3" />,
		},
		// Production statuses
		on_track: {
			variant: "default",
			label: "On Track",
			icon: <CheckCircle className="mr-1 h-3 w-3" />,
		},
		delayed: {
			variant: "destructive",
			label: "Delayed",
			icon: <AlertCircle className="mr-1 h-3 w-3" />,
		},
		at_risk: {
			variant: "outline",
			label: "At Risk",
			icon: <AlertCircle className="mr-1 h-3 w-3" />,
		},
	};
	const cfg = config[status];
	return (
		<Badge variant={cfg.variant} className="text-xs">
			{cfg.icon}
			{cfg.label}
		</Badge>
	);
};

// ─────────────────────────────────────────────────────────────
// 🔹 MAIN PAGE COMPONENT
// ─────────────────────────────────────────────────────────────

export default function BuyerDashboardPage() {
	const router = useRouter();
	const stats = MOCK_STATS;
	const recentActivity = MOCK_RECENT_ACTIVITY;
	const productionProgress = MOCK_PRODUCTION_PROGRESS;

	return (
		<SidebarProvider
			style={
				{
					"--sidebar-width": "calc(var(--spacing) * 72)",
					"--header-height": "calc(var(--spacing) * 12)",
				} as React.CSSProperties
			}
		>
			<AppSidebar variant="inset" items={BUYER_MENU} userRole="buyer" />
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
											Buyer Dashboard
										</h1>
										<p className="text-muted-foreground">
											Overview of your sourcing activities and orders
										</p>
									</div>
									<Button
										onClick={() => router.push("/dashboard/buyer/rfqs/new")}
									>
										<Plus className="mr-2 h-4 w-4" />
										Create RFQ
									</Button>
								</div>
							</div>

							{/* Stats Cards */}
							<div className="grid gap-4 px-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
								<Card>
									<CardHeader className="flex flex-row items-center justify-between pb-2">
										<CardTitle className="text-sm font-medium text-muted-foreground">
											Total RFQs
										</CardTitle>
										<FileText className="h-4 w-4 text-muted-foreground" />
									</CardHeader>
									<CardContent>
										<div className="text-2xl font-bold">{stats.totalRfqs}</div>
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
											Quotations Received
										</CardTitle>
										<Handshake className="h-4 w-4 text-muted-foreground" />
									</CardHeader>
									<CardContent>
										<div className="text-2xl font-bold">
											{stats.totalQuotations}
										</div>
										<div className="flex items-center text-xs text-muted-foreground">
											{stats.quotationsChange >= 0 ? (
												<ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
											) : (
												<ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
											)}
											{Math.abs(stats.quotationsChange)}% from last month
										</div>
									</CardContent>
								</Card>
								<Card>
									<CardHeader className="flex flex-row items-center justify-between pb-2">
										<CardTitle className="text-sm font-medium text-muted-foreground">
											Active Orders
										</CardTitle>
										<ShoppingCart className="h-4 w-4 text-muted-foreground" />
									</CardHeader>
									<CardContent>
										<div className="text-2xl font-bold">
											{stats.activeOrders}
										</div>
										<div className="flex items-center text-xs text-muted-foreground">
											{stats.ordersChange >= 0 ? (
												<ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
											) : (
												<ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
											)}
											{Math.abs(stats.ordersChange)}% from last month
										</div>
									</CardContent>
								</Card>
								<Card>
									<CardHeader className="flex flex-row items-center justify-between pb-2">
										<CardTitle className="text-sm font-medium text-muted-foreground">
											Pending QC
										</CardTitle>
										<CheckCircle className="h-4 w-4 text-muted-foreground" />
									</CardHeader>
									<CardContent>
										<div className="text-2xl font-bold">{stats.pendingQC}</div>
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

							{/* Main Content Grid */}
							<div className="grid gap-4 px-4 md:grid-cols-2 lg:gap-6">
								{/* Recent Activity */}
								<Card className="md:col-span-1">
									<CardHeader>
										<CardTitle>Recent Activity</CardTitle>
										<CardDescription>
											Latest updates from your sourcing workflow
										</CardDescription>
									</CardHeader>
									<CardContent>
										<div className="space-y-4">
											{recentActivity.map((activity) => (
												<div
													key={activity.id}
													className="flex items-start gap-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors"
												>
													<div className="mt-0.5">
														{activity.type === "rfq" && (
															<FileText className="h-4 w-4 text-blue-500" />
														)}
														{activity.type === "quotation" && (
															<Handshake className="h-4 w-4 text-purple-500" />
														)}
														{activity.type === "order" && (
															<ShoppingCart className="h-4 w-4 text-green-500" />
														)}
														{activity.type === "qc" && (
															<CheckCircle className="h-4 w-4 text-amber-500" />
														)}
													</div>
													<div className="flex-1 space-y-1">
														<div className="flex items-center justify-between">
															<p className="text-sm font-medium">
																{activity.title}
															</p>
															{getStatusBadge(activity.status)}
														</div>
														<p className="text-xs text-muted-foreground">
															{activity.description}
														</p>
														<p className="text-xs text-muted-foreground">
															{formatDate(activity.timestamp)}
														</p>
													</div>
												</div>
											))}
										</div>
										<div className="mt-4 text-center">
											<Button variant="ghost" size="sm" className="text-xs">
												View All Activity
											</Button>
										</div>
									</CardContent>
								</Card>

								{/* Production Progress */}
								<Card className="md:col-span-1">
									<CardHeader>
										<CardTitle>Production Progress</CardTitle>
										<CardDescription>
											Track manufacturing status of active orders
										</CardDescription>
									</CardHeader>
									<CardContent>
										<div className="space-y-4">
											{productionProgress.map((order) => (
												<div key={order.id} className="space-y-2">
													<div className="flex items-center justify-between">
														<div>
															<p className="text-sm font-medium">
																{order.poNumber}
															</p>
															<p className="text-xs text-muted-foreground">
																{order.supplier}
															</p>
														</div>
														{getStatusBadge(order.status)}
													</div>
													<div className="space-y-1">
														<div className="flex items-center justify-between text-xs">
															<span className="text-muted-foreground">
																{order.currentStage}
															</span>
															<span className="font-medium">
																{order.progress}%
															</span>
														</div>
														<Progress value={order.progress} className="h-2" />
														<p className="text-xs text-muted-foreground">
															Est. completion: {order.estimatedCompletion}
														</p>
													</div>
												</div>
											))}
										</div>
										<div className="mt-4 text-center">
											<Button
												variant="ghost"
												size="sm"
												className="text-xs"
												onClick={() => router.push("/dashboard/buyer/orders")}
											>
												View All Orders
											</Button>
										</div>
									</CardContent>
								</Card>
							</div>

							{/* Quick Actions & RFQ Status Table */}
							<div className="grid gap-4 px-4 md:grid-cols-3 lg:gap-6">
								{/* Quick Actions */}
								<Card className="md:col-span-1">
									<CardHeader>
										<CardTitle>Quick Actions</CardTitle>
										<CardDescription>Common tasks for buyers</CardDescription>
									</CardHeader>
									<CardContent className="space-y-2">
										<Button
											variant="outline"
											className="w-full justify-start"
											onClick={() => router.push("/dashboard/buyer/rfqs/new")}
										>
											<Plus className="mr-2 h-4 w-4" /> Create New RFQ
										</Button>
										<Button
											variant="outline"
											className="w-full justify-start"
											onClick={() => router.push("/dashboard/buyer/rfqs")}
										>
											<FileText className="mr-2 h-4 w-4" /> View RFQs
										</Button>
										<Button
											variant="outline"
											className="w-full justify-start"
											onClick={() => router.push("/dashboard/buyer/orders")}
										>
											<ShoppingCart className="mr-2 h-4 w-4" /> Manage Orders
										</Button>
										<Button
											variant="outline"
											className="w-full justify-start"
											onClick={() => router.push("/dashboard/buyer/documents")}
										>
											<Handshake className="mr-2 h-4 w-4" /> Export Documents
										</Button>
									</CardContent>
								</Card>

								{/* RFQ Status Overview */}
								<Card className="md:col-span-2">
									<CardHeader className="flex flex-row items-center justify-between">
										<div>
											<CardTitle>RFQ Status Overview</CardTitle>
											<CardDescription>
												Summary of your request-for-quotation pipeline
											</CardDescription>
										</div>
										<Select defaultValue="30">
											<SelectTrigger className="w-[100px]">
												<SelectValue placeholder="30 days" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="7">7 days</SelectItem>
												<SelectItem value="30">30 days</SelectItem>
												<SelectItem value="90">90 days</SelectItem>
											</SelectContent>
										</Select>
									</CardHeader>
									<CardContent>
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead>Status</TableHead>
													<TableHead className="text-right">Count</TableHead>
													<TableHead className="text-right">Action</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												<TableRow>
													<TableCell className="font-medium">
														<Badge variant="secondary" className="text-xs">
															<Clock className="mr-1 h-3 w-3" /> Draft
														</Badge>
													</TableCell>
													<TableCell className="text-right font-medium">
														3
													</TableCell>
													<TableCell className="text-right">
														<Button
															variant="ghost"
															size="sm"
															className="h-7 px-2 text-xs"
														>
															Edit
														</Button>
													</TableCell>
												</TableRow>
												<TableRow>
													<TableCell className="font-medium">
														<Badge variant="default" className="text-xs">
															<Clock className="mr-1 h-3 w-3" /> Open
														</Badge>
													</TableCell>
													<TableCell className="text-right font-medium">
														8
													</TableCell>
													<TableCell className="text-right">
														<Button
															variant="ghost"
															size="sm"
															className="h-7 px-2 text-xs"
														>
															View Quotes
														</Button>
													</TableCell>
												</TableRow>
												<TableRow>
													<TableCell className="font-medium">
														<Badge variant="outline" className="text-xs">
															<Clock className="mr-1 h-3 w-3" /> Closed
														</Badge>
													</TableCell>
													<TableCell className="text-right font-medium">
														5
													</TableCell>
													<TableCell className="text-right">
														<Button
															variant="ghost"
															size="sm"
															className="h-7 px-2 text-xs"
														>
															Review
														</Button>
													</TableCell>
												</TableRow>
												<TableRow>
													<TableCell className="font-medium">
														<Badge variant="default" className="text-xs">
															<CheckCircle className="mr-1 h-3 w-3" /> Converted
														</Badge>
													</TableCell>
													<TableCell className="text-right font-medium">
														8
													</TableCell>
													<TableCell className="text-right">
														<Button
															variant="ghost"
															size="sm"
															className="h-7 px-2 text-xs"
														>
															View PO
														</Button>
													</TableCell>
												</TableRow>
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
											backend.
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
