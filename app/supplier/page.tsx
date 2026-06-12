"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
	FileText,
	Handshake,
	ShoppingCart,
	Package,
	ArrowUpRight,
	ArrowDownRight,
	Clock,
	CheckCircle,
	AlertCircle,
	Plus,
	BarChart3,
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
// 🔹 TYPES & MOCK DATA
// ─────────────────────────────────────────────────────────────

type DashboardStats = {
	availableRfqs: number;
	rfqsChange: number;
	submittedQuotes: number;
	quotesChange: number;
	activeOrders: number;
	ordersChange: number;
	productionOnTrack: number;
	productionChange: number;
};

type RecentActivity = {
	id: string;
	type: "rfq" | "quotation" | "order";
	title: string;
	description: string;
	status: "pending" | "in_progress" | "completed";
	timestamp: string;
};

type ProductionOrder = {
	id: string;
	poNumber: string;
	buyer: string;
	progress: number;
	currentStage: string;
	estimatedCompletion: string;
	status: "on_track" | "delayed" | "at_risk";
};

const MOCK_STATS: DashboardStats = {
	availableRfqs: 18,
	rfqsChange: 22.5,
	submittedQuotes: 42,
	quotesChange: 8.3,
	activeOrders: 7,
	ordersChange: -5.2,
	productionOnTrack: 5,
	productionChange: 0,
};

const MOCK_CHART_DATA = [
	{ name: "Jan", quotes: 4 },
	{ name: "Feb", quotes: 6 },
	{ name: "Mar", quotes: 8 },
	{ name: "Apr", quotes: 5 },
	{ name: "May", quotes: 9 },
	{ name: "Jun", quotes: 12 },
];

const MOCK_RECENT_ACTIVITY: RecentActivity[] = [
	{
		id: "a1",
		type: "rfq",
		title: "New RFQ Received",
		description: "Dried Salted Fish Mix - Nordic Foods AB",
		status: "pending",
		timestamp: "2026-06-12T09:30:00Z",
	},
	{
		id: "a2",
		type: "quotation",
		title: "Quotation Accepted",
		description: "QT-2026-00456 - Global Retail Corp",
		status: "completed",
		timestamp: "2026-06-11T14:20:00Z",
	},
	{
		id: "a3",
		type: "order",
		title: "Order Confirmed",
		description: "PO-2026-00789 - OceanFresh Exports",
		status: "in_progress",
		timestamp: "2026-06-10T11:00:00Z",
	},
];

const MOCK_PRODUCTION: ProductionOrder[] = [
	{
		id: "p1",
		poNumber: "PO-2026-00789",
		buyer: "Global Retail Corp",
		progress: 65,
		currentStage: "Quality Control",
		estimatedCompletion: "2026-07-28",
		status: "on_track",
	},
	{
		id: "p2",
		poNumber: "PO-2026-00790",
		buyer: "Nordic Foods AB",
		progress: 30,
		currentStage: "Material Sourcing",
		estimatedCompletion: "2026-07-22",
		status: "delayed",
	},
	{
		id: "p3",
		poNumber: "PO-2026-00791",
		buyer: "Oceanic Imports LLC",
		progress: 90,
		currentStage: "Final Packaging",
		estimatedCompletion: "2026-07-10",
		status: "on_track",
	},
];

// ─────────────────────────────────────────────────────────────
// 🔹 SIDEBAR MENU
// ─────────────────────────────────────────────────────────────

const SUPPLIER_MENU = [
	{
		title: "Dashboard",
		url: "/supplier",
		icon: "layout-dashboard",
		active: true,
	},
	{ title: "RFQs", url: "/supplier/rfqs", icon: "file-text" },
	{ title: "Quotations", url: "/supplier/quotations", icon: "handshake" },
	{ title: "Orders", url: "/supplier/orders", icon: "shopping-cart" },
	{ title: "Production", url: "/supplier/production", icon: "package" },
	{ title: "Settings", url: "/supplier/settings", icon: "settings" },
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
	status: RecentActivity["status"] | ProductionOrder["status"],
) => {
	const config: Record<
		string,
		{
			variant: "default" | "secondary" | "destructive" | "outline";
			label: string;
			icon: React.ReactNode;
		}
	> = {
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

export default function SupplierDashboardPage() {
	const router = useRouter();
	const stats = MOCK_STATS;
	const recentActivity = MOCK_RECENT_ACTIVITY;
	const productionOrders = MOCK_PRODUCTION;

	return (
		<SidebarProvider
			style={
				{
					"--sidebar-width": "calc(var(--spacing) * 72)",
					"--header-height": "calc(var(--spacing) * 12)",
				} as React.CSSProperties
			}
		>
			<AppSidebar variant="inset" items={SUPPLIER_MENU} userRole="supplier" />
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
											Supplier Dashboard
										</h1>
										<p className="text-muted-foreground">
											Monitor RFQs, quotations, and production progress
										</p>
									</div>
									<Button onClick={() => router.push("/supplier/rfqs")}>
										<Plus className="mr-2 h-4 w-4" /> View Available RFQs
									</Button>
								</div>
							</div>

							{/* Stats Cards */}
							<div className="grid gap-4 px-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
								<Card>
									<CardHeader className="flex flex-row items-center justify-between pb-2">
										<CardTitle className="text-sm font-medium text-muted-foreground">
											Available RFQs
										</CardTitle>
										<FileText className="h-4 w-4 text-muted-foreground" />
									</CardHeader>
									<CardContent>
										<div className="text-2xl font-bold">
											{stats.availableRfqs}
										</div>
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
											Submitted Quotes
										</CardTitle>
										<Handshake className="h-4 w-4 text-muted-foreground" />
									</CardHeader>
									<CardContent>
										<div className="text-2xl font-bold">
											{stats.submittedQuotes}
										</div>
										<div className="flex items-center text-xs text-muted-foreground">
											{stats.quotesChange >= 0 ? (
												<ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
											) : (
												<ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
											)}
											{Math.abs(stats.quotesChange)}% from last month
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
											Production On-Track
										</CardTitle>
										<Package className="h-4 w-4 text-muted-foreground" />
									</CardHeader>
									<CardContent>
										<div className="text-2xl font-bold">
											{stats.productionOnTrack}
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
							</div>

							{/* Main Content Grid */}
							<div className="grid gap-4 px-4 md:grid-cols-2 lg:gap-6">
								{/* Recent Activity */}
								<Card>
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
											<Button
												variant="ghost"
												size="sm"
												className="text-xs"
												onClick={() => router.push("/supplier/quotations")}
											>
												View All Quotations
											</Button>
										</div>
									</CardContent>
								</Card>

								{/* Production Progress */}
								<Card>
									<CardHeader>
										<CardTitle>Production Progress</CardTitle>
										<CardDescription>
											Track manufacturing status of active orders
										</CardDescription>
									</CardHeader>
									<CardContent>
										<div className="space-y-4">
											{productionOrders.map((order) => (
												<div key={order.id} className="space-y-2">
													<div className="flex items-center justify-between">
														<div>
															<p className="text-sm font-medium">
																{order.poNumber}
															</p>
															<p className="text-xs text-muted-foreground">
																{order.buyer}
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
												onClick={() => router.push("/supplier/orders")}
											>
												View All Orders
											</Button>
										</div>
									</CardContent>
								</Card>
							</div>

							{/* Quotation Trend Chart & Quick Actions */}
							<div className="grid gap-4 px-4 md:grid-cols-3 lg:gap-6">
								<Card className="md:col-span-2">
									<CardHeader>
										<CardTitle>Quotation Submission Trend</CardTitle>
										<CardDescription>
											Monthly quotation submissions over the last 6 months
										</CardDescription>
									</CardHeader>
									<CardContent>
										<div className="h-[200px] w-full">
											<ResponsiveContainer width="100%" height="100%">
												<AreaChart data={MOCK_CHART_DATA}>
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
														dataKey="quotes"
														stroke="hsl(var(--primary))"
														fill="hsl(var(--primary))"
														fillOpacity={0.2}
													/>
												</AreaChart>
											</ResponsiveContainer>
										</div>
									</CardContent>
								</Card>

								<Card>
									<CardHeader>
										<CardTitle>Quick Actions</CardTitle>
										<CardDescription>Common supplier tasks</CardDescription>
									</CardHeader>
									<CardContent className="space-y-2">
										<Button
											variant="outline"
											className="w-full justify-start"
											onClick={() => router.push("/supplier/rfqs")}
										>
											<FileText className="mr-2 h-4 w-4" /> Browse RFQs
										</Button>
										<Button
											variant="outline"
											className="w-full justify-start"
											onClick={() => router.push("/supplier/quotations")}
										>
											<Handshake className="mr-2 h-4 w-4" /> My Quotations
										</Button>
										<Button
											variant="outline"
											className="w-full justify-start"
											onClick={() => router.push("/supplier/orders")}
										>
											<ShoppingCart className="mr-2 h-4 w-4" /> Track Orders
										</Button>
										<Button
											variant="outline"
											className="w-full justify-start"
											onClick={() => router.push("/supplier/settings")}
										>
											<Package className="mr-2 h-4 w-4" /> Update Profile
										</Button>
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
