"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
	Eye,
	Search,
	Filter,
	ArrowUp,
	ArrowDown,
	MoreHorizontal,
	FileText,
	Calendar,
	CurrencyDollar,
	Package,
	CheckCircle,
	Clock,
	XCircle,
} from "lucide-react";

import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

// ─────────────────────────────────────────────────────────────
// 🔹 TYPES & MOCK DATA
// ─────────────────────────────────────────────────────────────

type PurchaseOrder = {
	id: string;
	po_number: string;
	quotation_id: string;
	rfq_number: string;
	supplier_company_name: string;
	buyer_company_name: string;
	total_amount: number;
	incoterms: string;
	status:
		| "draft"
		| "sent"
		| "confirmed"
		| "in_production"
		| "shipped"
		| "delivered"
		| "completed"
		| "cancelled";
	delivery_date?: string;
	created_at: string;
	updated_at: string;
};

const MOCK_PURCHASE_ORDERS: PurchaseOrder[] = [
	{
		id: "po-1",
		po_number: "PO-2026-00789",
		quotation_id: "qt-1",
		rfq_number: "RFQ-2026-00123",
		supplier_company_name: "OceanFresh Exports Ltd.",
		buyer_company_name: "Global Retail Corp",
		total_amount: 7190.0,
		incoterms: "FOB Chittagong",
		status: "in_production",
		delivery_date: "2026-08-05T00:00:00Z",
		created_at: "2026-06-10T10:00:00Z",
		updated_at: "2026-06-15T14:30:00Z",
	},
	{
		id: "po-2",
		po_number: "PO-2026-00790",
		quotation_id: "qt-3",
		rfq_number: "RFQ-2026-00124",
		supplier_company_name: "Delta Seafood Processors",
		buyer_company_name: "Nordic Foods AB",
		total_amount: 2340.5,
		incoterms: "CIF Stockholm",
		status: "confirmed",
		delivery_date: "2026-07-22T00:00:00Z",
		created_at: "2026-06-12T14:30:00Z",
		updated_at: "2026-06-13T09:15:00Z",
	},
	{
		id: "po-3",
		po_number: "PO-2026-00791",
		quotation_id: "qt-5",
		rfq_number: "RFQ-2026-00125",
		supplier_company_name: "Bengal Fish Traders Co.",
		buyer_company_name: "Global Retail Corp",
		total_amount: 5680.75,
		incoterms: "FOB Chittagong",
		status: "shipped",
		delivery_date: "2026-07-10T00:00:00Z",
		created_at: "2026-05-28T11:00:00Z",
		updated_at: "2026-06-20T16:45:00Z",
	},
];

// ─────────────────────────────────────────────────────────────
// 🔹 SIDEBAR MENU
// ─────────────────────────────────────────────────────────────

const BUYER_MENU = [
	{ title: "Dashboard", url: "/dashboard", icon: "layout-dashboard" },
	{ title: "RFQs", url: "/dashboard/buyer/rfqs", icon: "file-text" },
	{
		title: "Orders",
		url: "/dashboard/buyer/orders",
		icon: "shopping-cart",
		active: true,
	},
	{ title: "Documents", url: "/dashboard/buyer/documents", icon: "folder" },
	{ title: "Settings", url: "/dashboard/buyer/settings", icon: "settings" },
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

const getStatusBadge = (status: PurchaseOrder["status"]) => {
	const config: Record<
		PurchaseOrder["status"],
		{
			variant: "default" | "secondary" | "destructive" | "outline";
			label: string;
			icon: React.ReactNode;
		}
	> = {
		draft: {
			variant: "secondary",
			label: "Draft",
			icon: <Clock className="mr-1 h-3 w-3" />,
		},
		sent: {
			variant: "outline",
			label: "Sent",
			icon: <FileText className="mr-1 h-3 w-3" />,
		},
		confirmed: {
			variant: "default",
			label: "Confirmed",
			icon: <CheckCircle className="mr-1 h-3 w-3" />,
		},
		in_production: {
			variant: "default",
			label: "In Production",
			icon: <Package className="mr-1 h-3 w-3" />,
		},
		shipped: {
			variant: "outline",
			label: "Shipped",
			icon: <Package className="mr-1 h-3 w-3" />,
		},
		delivered: {
			variant: "default",
			label: "Delivered",
			icon: <CheckCircle className="mr-1 h-3 w-3" />,
		},
		completed: {
			variant: "default",
			label: "Completed",
			icon: <CheckCircle className="mr-1 h-3 w-3" />,
		},
		cancelled: {
			variant: "destructive",
			label: "Cancelled",
			icon: <XCircle className="mr-1 h-3 w-3" />,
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
// 🔹 DETAIL MODAL
// ─────────────────────────────────────────────────────────────

function PODetailModal({
	po,
	onClose,
	onView,
}: {
	po: PurchaseOrder | null;
	onClose: () => void;
	onView: (id: string) => void;
}) {
	if (!po) return null;

	return (
		<Dialog open={!!po} onOpenChange={(open) => !open && onClose()}>
			<DialogContent className="sm:max-w-[600px]">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<FileText className="h-5 w-5" />
						{po.po_number}
						{getStatusBadge(po.status)}
					</DialogTitle>
					<DialogDescription>Purchase Order Details</DialogDescription>
				</DialogHeader>

				<div className="grid gap-4 py-4">
					<div className="grid grid-cols-2 gap-4">
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Supplier
							</label>
							<p className="text-sm font-medium">{po.supplier_company_name}</p>
						</div>
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Total Amount
							</label>
							<p className="text-sm font-bold text-primary">
								{formatCurrency(po.total_amount)}
							</p>
						</div>
					</div>
					<div className="grid grid-cols-2 gap-4">
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								RFQ Reference
							</label>
							<p className="text-sm font-mono">{po.rfq_number}</p>
						</div>
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Incoterms
							</label>
							<p className="text-sm">{po.incoterms}</p>
						</div>
					</div>
					{po.delivery_date && (
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Expected Delivery
							</label>
							<p className="text-sm">{formatDate(po.delivery_date)}</p>
						</div>
					)}
					<div className="grid grid-cols-2 gap-4 pt-2 border-t">
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Created
							</label>
							<p className="text-xs text-muted-foreground">
								{formatDate(po.created_at)}
							</p>
						</div>
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Last Updated
							</label>
							<p className="text-xs text-muted-foreground">
								{formatDate(po.updated_at)}
							</p>
						</div>
					</div>
				</div>

				<DialogFooter className="gap-2 sm:gap-0">
					<Button variant="outline" onClick={onClose}>
						Close
					</Button>
					<Button
						onClick={() => {
							onView(po.id);
							onClose();
						}}
					>
						<Eye className="mr-2 h-4 w-4" /> View Full Details
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

// ─────────────────────────────────────────────────────────────
// 🔹 MAIN PAGE COMPONENT
// ─────────────────────────────────────────────────────────────

export default function PurchaseOrdersListPage() {
	const router = useRouter();
	const [pos, setPos] = useState<PurchaseOrder[]>(MOCK_PURCHASE_ORDERS);
	const [searchQuery, setSearchQuery] = useState("");
	const [filterStatus, setFilterStatus] = useState<
		PurchaseOrder["status"] | "all"
	>("all");
	const [sortConfig, setSortConfig] = useState<{
		key: keyof PurchaseOrder;
		direction: "asc" | "desc";
	} | null>(null);
	const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);

	// 🔹 Filter & Sort Logic
	const filteredAndSortedPOs = useMemo(() => {
		let result = [...pos];

		if (searchQuery) {
			const query = searchQuery.toLowerCase();
			result = result.filter(
				(po) =>
					po.po_number.toLowerCase().includes(query) ||
					po.supplier_company_name.toLowerCase().includes(query) ||
					po.rfq_number.toLowerCase().includes(query),
			);
		}

		if (filterStatus !== "all") {
			result = result.filter((po) => po.status === filterStatus);
		}

		if (sortConfig) {
			result.sort((a, b) => {
				const aVal = a[sortConfig.key];
				const bVal = b[sortConfig.key];
				if (aVal == null) return 1;
				if (bVal == null) return -1;
				if (typeof aVal === "string") {
					return sortConfig.direction === "asc"
						? aVal.localeCompare(bVal)
						: bVal.localeCompare(aVal);
				}
				if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
				if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
				return 0;
			});
		}

		return result;
	}, [pos, searchQuery, filterStatus, sortConfig]);

	// 🔹 Handlers
	const handleSort = (key: keyof PurchaseOrder) => {
		setSortConfig((prev) => {
			if (prev?.key === key && prev.direction === "asc")
				return { key, direction: "desc" };
			return { key, direction: "asc" };
		});
	};

	const handleView = (po: PurchaseOrder) => setSelectedPO(po);

	const handleNavigate = (id: string) => {
		router.push(`/dashboard/buyer/orders/${id}`);
	};

	const renderSortIcon = (key: keyof PurchaseOrder) => {
		if (sortConfig?.key !== key)
			return <ArrowDown className="ml-1 h-3 w-3 opacity-50" />;
		return sortConfig.direction === "asc" ? (
			<ArrowUp className="ml-1 h-3 w-3" />
		) : (
			<ArrowDown className="ml-1 h-3 w-3" />
		);
	};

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
											My Purchase Orders
										</h1>
										<p className="text-muted-foreground">
											Manage your confirmed orders
										</p>
									</div>
								</div>

								{/* Search & Filters */}
								<div className="flex flex-col gap-3 sm:flex-row sm:items-center">
									<div className="relative flex-1">
										<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
										<Input
											placeholder="Search orders..."
											className="pl-9"
											value={searchQuery}
											onChange={(e) => setSearchQuery(e.target.value)}
										/>
									</div>
									<div className="flex items-center gap-2">
										<Filter className="h-4 w-4 text-muted-foreground" />
										<Select
											value={filterStatus}
											onValueChange={(v: any) => setFilterStatus(v)}
										>
											<SelectTrigger className="w-[160px]">
												<SelectValue placeholder="Filter by status" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="all">All Orders</SelectItem>
												<SelectItem value="draft">Draft</SelectItem>
												<SelectItem value="sent">Sent</SelectItem>
												<SelectItem value="confirmed">Confirmed</SelectItem>
												<SelectItem value="in_production">
													In Production
												</SelectItem>
												<SelectItem value="shipped">Shipped</SelectItem>
												<SelectItem value="delivered">Delivered</SelectItem>
												<SelectItem value="completed">Completed</SelectItem>
												<SelectItem value="cancelled">Cancelled</SelectItem>
											</SelectContent>
										</Select>
									</div>
								</div>

								{/* Data Table */}
								<Card>
									<CardHeader className="pb-3">
										<CardTitle>Purchase Orders</CardTitle>
										<CardDescription>
											{filteredAndSortedPOs.length} records shown
										</CardDescription>
									</CardHeader>
									<CardContent>
										<div className="rounded-md border">
											<Table>
												<TableHeader>
													<TableRow>
														<TableHead
															className="cursor-pointer select-none"
															onClick={() => handleSort("po_number")}
														>
															<div className="flex items-center">
																PO # {renderSortIcon("po_number")}
															</div>
														</TableHead>
														<TableHead
															className="cursor-pointer select-none"
															onClick={() =>
																handleSort("supplier_company_name")
															}
														>
															<div className="flex items-center">
																Supplier{" "}
																{renderSortIcon("supplier_company_name")}
															</div>
														</TableHead>
														<TableHead
															className="cursor-pointer select-none"
															onClick={() => handleSort("rfq_number")}
														>
															<div className="flex items-center">
																RFQ Ref {renderSortIcon("rfq_number")}
															</div>
														</TableHead>
														<TableHead
															className="cursor-pointer select-none text-right"
															onClick={() => handleSort("total_amount")}
														>
															<div className="flex items-center justify-end">
																Amount {renderSortIcon("total_amount")}
															</div>
														</TableHead>
														<TableHead
															className="cursor-pointer select-none"
															onClick={() => handleSort("status")}
														>
															<div className="flex items-center">
																Status {renderSortIcon("status")}
															</div>
														</TableHead>
														<TableHead className="text-right">
															Actions
														</TableHead>
													</TableRow>
												</TableHeader>
												<TableBody>
													{filteredAndSortedPOs.length > 0 ? (
														filteredAndSortedPOs.map((po) => (
															<TableRow
																key={po.id}
																className="cursor-pointer hover:bg-muted/50"
																onClick={() => handleView(po)}
															>
																<TableCell className="font-mono text-sm">
																	{po.po_number}
																</TableCell>
																<TableCell className="max-w-[200px] truncate">
																	{po.supplier_company_name}
																</TableCell>
																<TableCell className="text-muted-foreground font-mono text-xs">
																	{po.rfq_number}
																</TableCell>
																<TableCell className="text-right font-medium">
																	{formatCurrency(po.total_amount)}
																</TableCell>
																<TableCell>
																	{getStatusBadge(po.status)}
																</TableCell>
																<TableCell className="text-right">
																	<DropdownMenu>
																		<DropdownMenuTrigger
																			asChild
																			onClick={(e) => e.stopPropagation()}
																		>
																			<Button
																				variant="ghost"
																				size="icon"
																				className="h-8 w-8"
																			>
																				<MoreHorizontal className="h-4 w-4" />
																			</Button>
																		</DropdownMenuTrigger>
																		<DropdownMenuContent align="end">
																			<DropdownMenuItem
																				onClick={(e) => {
																					e.stopPropagation();
																					handleView(po);
																				}}
																			>
																				<Eye className="mr-2 h-4 w-4" /> Quick
																				View
																			</DropdownMenuItem>
																			<DropdownMenuItem
																				onClick={(e) => {
																					e.stopPropagation();
																					handleNavigate(po.id);
																				}}
																			>
																				<FileText className="mr-2 h-4 w-4" />{" "}
																				View Full Details
																			</DropdownMenuItem>
																		</DropdownMenuContent>
																	</DropdownMenu>
																</TableCell>
															</TableRow>
														))
													) : (
														<TableRow>
															<TableCell
																colSpan={6}
																className="h-24 text-center text-muted-foreground"
															>
																No purchase orders found matching your filters.
															</TableCell>
														</TableRow>
													)}
												</TableBody>
											</Table>
										</div>
									</CardContent>
								</Card>
							</div>

							{/* Demo Info */}
							<div className="px-4 lg:px-6">
								<Card className="bg-muted/30 border-dashed">
									<CardContent className="py-3">
										<p className="text-xs text-muted-foreground">
											💡 <strong>Demo Mode:</strong> Click any row for quick
											view. Replace mock data with Go API fetches when ready.
										</p>
									</CardContent>
								</Card>
							</div>
						</div>
					</div>
				</div>
			</SidebarInset>

			{/* Detail Modal */}
			<PODetailModal
				po={selectedPO}
				onClose={() => setSelectedPO(null)}
				onView={handleNavigate}
			/>
		</SidebarProvider>
	);
}
