"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import {
	Eye,
	Pencil,
	Trash2,
	Search,
	Filter,
	ArrowUp,
	ArrowDown,
	MoreHorizontal,
	Plus,
	FileText,
	Calendar,
	Clock,
	CheckCircle,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// ─────────────────────────────────────────────────────────────
// 🔹 TYPES & MOCK DATA
// ─────────────────────────────────────────────────────────────

type RFQ = {
	id: string;
	rfq_number: string;
	title: string;
	specifications: string;
	status: "draft" | "open" | "closed" | "converted" | "cancelled";
	deadline: string;
	total_items: number;
	total_value?: number;
	created_at: string;
	updated_at: string;
};

const MOCK_RFQS: RFQ[] = [
	{
		id: "rfq-1",
		rfq_number: "RFQ-2026-00123",
		title: "Frozen Hilsa Fillets - Premium Grade",
		specifications: "IQF, 500g packs, HACCP certified, -18°C storage",
		status: "open",
		deadline: "2026-07-15T23:59:59Z",
		total_items: 3,
		total_value: 4250.0,
		created_at: "2026-06-01T09:00:00Z",
		updated_at: "2026-06-05T14:30:00Z",
	},
	{
		id: "rfq-2",
		rfq_number: "RFQ-2026-00124",
		title: "Dried Salted Fish Mix",
		specifications: "Organic, vacuum packed, 1kg units, ISO 22000",
		status: "closed",
		deadline: "2026-06-20T23:59:59Z",
		total_items: 2,
		total_value: 1890.5,
		created_at: "2026-05-28T14:30:00Z",
		updated_at: "2026-06-18T10:15:00Z",
	},
	{
		id: "rfq-3",
		rfq_number: "RFQ-2026-00125",
		title: "Fresh Shrimp - Tiger Prawn",
		specifications: "Size 16/20, peeled & deveined, blast frozen",
		status: "draft",
		deadline: "2026-07-30T23:59:59Z",
		total_items: 1,
		created_at: "2026-06-10T11:00:00Z",
		updated_at: "2026-06-10T11:00:00Z",
	},
];

// ─────────────────────────────────────────────────────────────
// 🔹 SIDEBAR MENU
// ─────────────────────────────────────────────────────────────

const BUYER_MENU = [
	{ title: "Dashboard", url: "/dashboard", icon: "layout-dashboard" },
	{
		title: "RFQs",
		url: "/dashboard/buyer/rfqs",
		icon: "file-text",
		active: true,
	},
	{ title: "Orders", url: "/dashboard/buyer/orders", icon: "shopping-cart" },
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

const getStatusBadge = (status: RFQ["status"]) => {
	const config: Record<
		RFQ["status"],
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
		open: {
			variant: "default",
			label: "Open",
			icon: <CheckCircle className="mr-1 h-3 w-3" />,
		},
		closed: {
			variant: "outline",
			label: "Closed",
			icon: <XCircle className="mr-1 h-3 w-3" />,
		},
		converted: {
			variant: "default",
			label: "Converted",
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

function RFQDetailModal({
	rfq,
	onClose,
	onEdit,
	onDelete,
}: {
	rfq: RFQ | null;
	onClose: () => void;
	onEdit: (id: string) => void;
	onDelete: (id: string) => void;
}) {
	if (!rfq) return null;

	return (
		<Dialog open={!!rfq} onOpenChange={(open) => !open && onClose()}>
			<DialogContent className="sm:max-w-[600px]">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<FileText className="h-5 w-5" />
						{rfq.rfq_number}
						{getStatusBadge(rfq.status)}
					</DialogTitle>
					<DialogDescription>{rfq.title}</DialogDescription>
				</DialogHeader>

				<div className="grid gap-4 py-4">
					<div className="grid grid-cols-2 gap-4">
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Title
							</label>
							<p className="text-sm font-medium">{rfq.title}</p>
						</div>
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Total Value
							</label>
							<p className="text-sm font-bold text-primary">
								{rfq.total_value ? formatCurrency(rfq.total_value) : "—"}
							</p>
						</div>
					</div>
					<div>
						<label className="text-xs font-medium text-muted-foreground">
							Specifications
						</label>
						<p className="text-sm text-muted-foreground">
							{rfq.specifications}
						</p>
					</div>
					<div className="grid grid-cols-2 gap-4">
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Deadline
							</label>
							<p className="text-sm">{formatDate(rfq.deadline)}</p>
						</div>
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Line Items
							</label>
							<p className="text-sm font-medium">{rfq.total_items} items</p>
						</div>
					</div>
					<div className="grid grid-cols-2 gap-4 pt-2 border-t">
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Created
							</label>
							<p className="text-xs text-muted-foreground">
								{formatDate(rfq.created_at)}
							</p>
						</div>
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Last Updated
							</label>
							<p className="text-xs text-muted-foreground">
								{formatDate(rfq.updated_at)}
							</p>
						</div>
					</div>
				</div>

				<DialogFooter className="gap-2 sm:gap-0">
					<Button variant="outline" onClick={onClose}>
						Close
					</Button>
					{rfq.status === "draft" && (
						<Button variant="secondary" onClick={() => onEdit(rfq.id)}>
							<Pencil className="mr-2 h-4 w-4" /> Edit RFQ
						</Button>
					)}
					<Button variant="destructive" onClick={() => onDelete(rfq.id)}>
						<Trash2 className="mr-2 h-4 w-4" /> Delete
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

// ─────────────────────────────────────────────────────────────
// 🔹 MAIN PAGE COMPONENT
// ─────────────────────────────────────────────────────────────

export default function RFQListPage() {
	const [rfqs, setRfqs] = useState<RFQ[]>(MOCK_RFQS);
	const [searchQuery, setSearchQuery] = useState("");
	const [filterStatus, setFilterStatus] = useState<RFQ["status"] | "all">(
		"all",
	);
	const [sortConfig, setSortConfig] = useState<{
		key: keyof RFQ;
		direction: "asc" | "desc";
	} | null>(null);
	const [selectedRFQ, setSelectedRFQ] = useState<RFQ | null>(null);

	// 🔹 Filter & Sort Logic
	const filteredAndSortedRFQs = useMemo(() => {
		let result = [...rfqs];

		if (searchQuery) {
			const query = searchQuery.toLowerCase();
			result = result.filter(
				(rfq) =>
					rfq.rfq_number.toLowerCase().includes(query) ||
					rfq.title.toLowerCase().includes(query) ||
					rfq.specifications.toLowerCase().includes(query),
			);
		}

		if (filterStatus !== "all") {
			result = result.filter((rfq) => rfq.status === filterStatus);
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
	}, [rfqs, searchQuery, filterStatus, sortConfig]);

	// 🔹 Handlers
	const handleSort = (key: keyof RFQ) => {
		setSortConfig((prev) => {
			if (prev?.key === key && prev.direction === "asc")
				return { key, direction: "desc" };
			return { key, direction: "asc" };
		});
	};

	const handleView = (rfq: RFQ) => setSelectedRFQ(rfq);

	const handleEdit = (id: string) => {
		toast.info(`Edit RFQ: ${id}`, {
			description: "Navigate to edit form (demo)",
		});
		setSelectedRFQ(null);
	};

	const handleDelete = (id: string) => {
		toast.loading("Deleting RFQ...", { id: "delete-rfq" });
		setTimeout(() => {
			setRfqs((prev) => prev.filter((rfq) => rfq.id !== id));
			toast.success("RFQ deleted", { id: "delete-rfq" });
			setSelectedRFQ(null);
		}, 600);
	};

	const handleAdd = () => {
		toast.info("Navigate to /dashboard/buyer/rfqs/new", {
			description: "Create new RFQ form (demo)",
		});
	};

	const renderSortIcon = (key: keyof RFQ) => {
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
											My RFQs
										</h1>
										<p className="text-muted-foreground">
											Manage your requests for quotation
										</p>
									</div>
									<Button onClick={handleAdd}>
										<Plus className="mr-2 h-4 w-4" />
										Create RFQ
									</Button>
								</div>

								{/* Search & Filters */}
								<div className="flex flex-col gap-3 sm:flex-row sm:items-center">
									<div className="relative flex-1">
										<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
										<Input
											placeholder="Search RFQs..."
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
											<SelectTrigger className="w-[140px]">
												<SelectValue placeholder="Filter by status" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="all">All RFQs</SelectItem>
												<SelectItem value="draft">Draft</SelectItem>
												<SelectItem value="open">Open</SelectItem>
												<SelectItem value="closed">Closed</SelectItem>
												<SelectItem value="converted">Converted</SelectItem>
												<SelectItem value="cancelled">Cancelled</SelectItem>
											</SelectContent>
										</Select>
									</div>
								</div>

								{/* Data Table */}
								<Card>
									<CardHeader className="pb-3">
										<CardTitle>RFQ List</CardTitle>
										<CardDescription>
											{filteredAndSortedRFQs.length} records shown
										</CardDescription>
									</CardHeader>
									<CardContent>
										<div className="rounded-md border">
											<Table>
												<TableHeader>
													<TableRow>
														<TableHead
															className="cursor-pointer select-none"
															onClick={() => handleSort("rfq_number")}
														>
															<div className="flex items-center">
																RFQ # {renderSortIcon("rfq_number")}
															</div>
														</TableHead>
														<TableHead
															className="cursor-pointer select-none"
															onClick={() => handleSort("title")}
														>
															<div className="flex items-center">
																Title {renderSortIcon("title")}
															</div>
														</TableHead>
														<TableHead
															className="cursor-pointer select-none"
															onClick={() => handleSort("deadline")}
														>
															<div className="flex items-center">
																Deadline {renderSortIcon("deadline")}
															</div>
														</TableHead>
														<TableHead
															className="cursor-pointer select-none text-right"
															onClick={() => handleSort("total_value")}
														>
															<div className="flex items-center justify-end">
																Value {renderSortIcon("total_value")}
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
													{filteredAndSortedRFQs.length > 0 ? (
														filteredAndSortedRFQs.map((rfq) => (
															<TableRow
																key={rfq.id}
																className="cursor-pointer hover:bg-muted/50"
																onClick={() => handleView(rfq)}
															>
																<TableCell className="font-mono text-sm">
																	{rfq.rfq_number}
																</TableCell>
																<TableCell className="max-w-[250px] truncate">
																	{rfq.title}
																</TableCell>
																<TableCell className="text-muted-foreground">
																	{formatDate(rfq.deadline)}
																</TableCell>
																<TableCell className="text-right font-medium">
																	{rfq.total_value
																		? formatCurrency(rfq.total_value)
																		: "—"}
																</TableCell>
																<TableCell>
																	{getStatusBadge(rfq.status)}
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
																					handleView(rfq);
																				}}
																			>
																				<Eye className="mr-2 h-4 w-4" /> View
																				Details
																			</DropdownMenuItem>
																			{rfq.status === "draft" && (
																				<DropdownMenuItem
																					onClick={(e) => {
																						e.stopPropagation();
																						handleEdit(rfq.id);
																					}}
																				>
																					<Pencil className="mr-2 h-4 w-4" />{" "}
																					Edit RFQ
																				</DropdownMenuItem>
																			)}
																			<DropdownMenuSeparator />
																			<DropdownMenuItem
																				variant="destructive"
																				onClick={(e) => {
																					e.stopPropagation();
																					handleDelete(rfq.id);
																				}}
																			>
																				<Trash2 className="mr-2 h-4 w-4" />{" "}
																				Delete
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
																No RFQs found matching your filters.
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
											💡 <strong>Demo Mode:</strong> Click any row to view RFQ
											details. Replace mock data with Go API fetches when ready.
										</p>
									</CardContent>
								</Card>
							</div>
						</div>
					</div>
				</div>
			</SidebarInset>

			{/* Detail Modal */}
			<RFQDetailModal
				rfq={selectedRFQ}
				onClose={() => setSelectedRFQ(null)}
				onEdit={handleEdit}
				onDelete={handleDelete}
			/>
		</SidebarProvider>
	);
}
