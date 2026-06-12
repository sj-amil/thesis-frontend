"use client";

import { useState, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import {
	Eye,
	Search,
	Filter,
	ArrowUp,
	ArrowDown,
	MoreHorizontal,
	Handshake,
	CurrencyDollar,
	Calendar,
	CheckCircle,
	XCircle,
	Clock,
	Plus,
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

type Quotation = {
	id: string;
	quotation_number: string;
	rfq_id: string;
	rfq_number: string;
	supplier_id: string;
	supplier_company_name: string;
	base_price: number;
	margin_pct: number;
	final_price: number;
	lead_time_days: number;
	moq: number;
	status: "pending" | "reviewed" | "locked" | "accepted" | "rejected";
	submitted_at: string;
	locked_at?: string;
	accepted_at?: string;
	rejected_reason?: string;
};

const MOCK_QUOTATIONS: Quotation[] = [
	{
		id: "qt-1",
		quotation_number: "QT-2026-00456",
		rfq_id: "rfq-1",
		rfq_number: "RFQ-2026-00123",
		supplier_id: "s-1",
		supplier_company_name: "OceanFresh Exports Ltd.",
		base_price: 12.5,
		margin_pct: 15,
		final_price: 14.38,
		lead_time_days: 21,
		moq: 500,
		status: "locked",
		submitted_at: "2026-06-05T11:20:00Z",
		locked_at: "2026-06-08T16:45:00Z",
	},
	{
		id: "qt-2",
		quotation_number: "QT-2026-00457",
		rfq_id: "rfq-1",
		rfq_number: "RFQ-2026-00123",
		supplier_id: "s-3",
		supplier_company_name: "Bengal Fish Traders Co.",
		base_price: 11.8,
		margin_pct: 18,
		final_price: 13.92,
		lead_time_days: 28,
		moq: 300,
		status: "pending",
		submitted_at: "2026-06-07T09:15:00Z",
	},
	{
		id: "qt-3",
		quotation_number: "QT-2026-00458",
		rfq_id: "rfq-1",
		rfq_number: "RFQ-2026-00123",
		supplier_id: "s-2",
		supplier_company_name: "Delta Seafood Processors",
		base_price: 13.2,
		margin_pct: 12,
		final_price: 14.78,
		lead_time_days: 18,
		moq: 400,
		status: "rejected",
		submitted_at: "2026-06-06T14:30:00Z",
		rejected_reason: "Lead time exceeds buyer requirement",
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

const getStatusBadge = (status: Quotation["status"]) => {
	const config: Record<
		Quotation["status"],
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
		reviewed: {
			variant: "outline",
			label: "Reviewed",
			icon: <Eye className="mr-1 h-3 w-3" />,
		},
		locked: {
			variant: "default",
			label: "Locked",
			icon: <CheckCircle className="mr-1 h-3 w-3" />,
		},
		accepted: {
			variant: "default",
			label: "Accepted",
			icon: <CheckCircle className="mr-1 h-3 w-3" />,
		},
		rejected: {
			variant: "destructive",
			label: "Rejected",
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

function QuotationDetailModal({
	quotation,
	onClose,
	onAccept,
	onReject,
}: {
	quotation: Quotation | null;
	onClose: () => void;
	onAccept: (id: string) => void;
	onReject: (id: string) => void;
}) {
	if (!quotation) return null;

	return (
		<Dialog open={!!quotation} onOpenChange={(open) => !open && onClose()}>
			<DialogContent className="sm:max-w-[600px]">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<Handshake className="h-5 w-5" />
						{quotation.quotation_number}
						{getStatusBadge(quotation.status)}
					</DialogTitle>
					<DialogDescription>
						Quotation for {quotation.rfq_number}
					</DialogDescription>
				</DialogHeader>

				<div className="grid gap-4 py-4">
					<div className="grid grid-cols-2 gap-4">
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Supplier
							</label>
							<p className="text-sm font-medium">
								{quotation.supplier_company_name}
							</p>
						</div>
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Final Price
							</label>
							<p className="text-sm font-bold text-primary">
								{formatCurrency(quotation.final_price)}
							</p>
						</div>
					</div>
					<div className="grid grid-cols-2 gap-4">
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Base Price
							</label>
							<p className="text-sm">{formatCurrency(quotation.base_price)}</p>
						</div>
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Platform Margin
							</label>
							<p className="text-sm">{quotation.margin_pct}%</p>
						</div>
					</div>
					<div className="grid grid-cols-2 gap-4">
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Lead Time
							</label>
							<p className="text-sm">{quotation.lead_time_days} days</p>
						</div>
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								MOQ
							</label>
							<p className="text-sm">{quotation.moq} units</p>
						</div>
					</div>
					{quotation.rejected_reason && (
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Rejection Reason
							</label>
							<p className="text-sm text-destructive">
								{quotation.rejected_reason}
							</p>
						</div>
					)}
					<div className="pt-2 border-t">
						<label className="text-xs font-medium text-muted-foreground">
							Submitted On
						</label>
						<p className="text-xs text-muted-foreground">
							{formatDate(quotation.submitted_at)}
						</p>
					</div>
				</div>

				<DialogFooter className="gap-2 sm:gap-0">
					<Button variant="outline" onClick={onClose}>
						Close
					</Button>
					{quotation.status === "locked" && (
						<>
							<Button
								variant="destructive"
								onClick={() => {
									onReject(quotation.id);
									onClose();
								}}
							>
								<XCircle className="mr-2 h-4 w-4" /> Reject
							</Button>
							<Button
								onClick={() => {
									onAccept(quotation.id);
									onClose();
								}}
							>
								<CheckCircle className="mr-2 h-4 w-4" /> Accept & Create PO
							</Button>
						</>
					)}
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

// ─────────────────────────────────────────────────────────────
// 🔹 MAIN PAGE COMPONENT
// ─────────────────────────────────────────────────────────────

export default function RFQQuotationsPage() {
	const router = useRouter();
	const params = useParams();
	const rfqId = params.rfqId as string;

	const [quotations, setQuotations] = useState<Quotation[]>(MOCK_QUOTATIONS);
	const [activeTab, setActiveTab] = useState<"all" | "accepted" | "rejected">(
		"all",
	);
	const [searchQuery, setSearchQuery] = useState("");
	const [sortConfig, setSortConfig] = useState<{
		key: keyof Quotation;
		direction: "asc" | "desc";
	} | null>(null);
	const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(
		null,
	);

	// 🔹 Filter & Sort Logic
	const filteredAndSortedQuotations = useMemo(() => {
		let result = [...quotations];

		// Tab filter
		if (activeTab === "accepted") {
			result = result.filter((q) => q.status === "accepted");
		} else if (activeTab === "rejected") {
			result = result.filter((q) => q.status === "rejected");
		}

		// Search filter
		if (searchQuery) {
			const query = searchQuery.toLowerCase();
			result = result.filter(
				(q) =>
					q.quotation_number.toLowerCase().includes(query) ||
					q.supplier_company_name.toLowerCase().includes(query),
			);
		}

		// Sort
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
	}, [quotations, activeTab, searchQuery, sortConfig]);

	// 🔹 Handlers
	const handleSort = (key: keyof Quotation) => {
		setSortConfig((prev) => {
			if (prev?.key === key && prev.direction === "asc")
				return { key, direction: "desc" };
			return { key, direction: "asc" };
		});
	};

	const handleView = (quotation: Quotation) => setSelectedQuotation(quotation);

	const handleAccept = (id: string) => {
		toast.loading("Creating Purchase Order...", { id: "accept-quote" });
		setTimeout(() => {
			toast.success("Purchase Order created successfully", {
				id: "accept-quote",
			});
			setQuotations((prev) =>
				prev.map((q) =>
					q.id === id
						? {
								...q,
								status: "accepted",
								accepted_at: new Date().toISOString(),
							}
						: q,
				),
			);
			router.push(`/dashboard/buyer/orders`);
		}, 1000);
	};

	const handleReject = (id: string) => {
		toast.success("Quotation rejected", { id: "reject-quote" });
		setQuotations((prev) =>
			prev.map((q) =>
				q.id === id
					? { ...q, status: "rejected", rejected_reason: "Buyer rejected" }
					: q,
			),
		);
		setSelectedQuotation(null);
	};

	const handleConvertToPO = () => {
		const lockedQuote = quotations.find((q) => q.status === "locked");
		if (lockedQuote) {
			handleAccept(lockedQuote.id);
		} else {
			toast.error("No locked quotation available to convert");
		}
	};

	const renderSortIcon = (key: keyof Quotation) => {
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
											Quotations for {MOCK_QUOTATIONS[0]?.rfq_number}
										</h1>
										<p className="text-muted-foreground">
											Review and manage supplier quotations
										</p>
									</div>
									{quotations.some((q) => q.status === "locked") && (
										<Button onClick={handleConvertToPO}>
											<Plus className="mr-2 h-4 w-4" /> Convert to Purchase
											Order
										</Button>
									)}
								</div>

								{/* Tabs & Search */}
								<div className="flex flex-col gap-3 sm:flex-row sm:items-center">
									<Tabs
										value={activeTab}
										onValueChange={(v: any) => setActiveTab(v)}
										className="w-full"
									>
										<TabsList className="grid w-full grid-cols-3 md:w-[400px]">
											<TabsTrigger value="all">All</TabsTrigger>
											<TabsTrigger value="accepted">Accepted</TabsTrigger>
											<TabsTrigger value="rejected">Rejected</TabsTrigger>
										</TabsList>
									</Tabs>
									<div className="relative flex-1">
										<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
										<Input
											placeholder="Search quotations..."
											className="pl-9"
											value={searchQuery}
											onChange={(e) => setSearchQuery(e.target.value)}
										/>
									</div>
								</div>

								{/* Data Table */}
								<Card>
									<CardHeader className="pb-3">
										<CardTitle>Supplier Quotations</CardTitle>
										<CardDescription>
											{filteredAndSortedQuotations.length} quotations shown
										</CardDescription>
									</CardHeader>
									<CardContent>
										<div className="rounded-md border">
											<Table>
												<TableHeader>
													<TableRow>
														<TableHead
															className="cursor-pointer select-none"
															onClick={() => handleSort("quotation_number")}
														>
															<div className="flex items-center">
																Quote # {renderSortIcon("quotation_number")}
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
															className="cursor-pointer select-none text-right"
															onClick={() => handleSort("final_price")}
														>
															<div className="flex items-center justify-end">
																Final Price {renderSortIcon("final_price")}
															</div>
														</TableHead>
														<TableHead
															className="cursor-pointer select-none"
															onClick={() => handleSort("lead_time_days")}
														>
															<div className="flex items-center">
																Lead Time {renderSortIcon("lead_time_days")}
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
													{filteredAndSortedQuotations.length > 0 ? (
														filteredAndSortedQuotations.map((q) => (
															<TableRow
																key={q.id}
																className="cursor-pointer hover:bg-muted/50"
																onClick={() => handleView(q)}
															>
																<TableCell className="font-mono text-sm">
																	{q.quotation_number}
																</TableCell>
																<TableCell className="max-w-[200px] truncate">
																	{q.supplier_company_name}
																</TableCell>
																<TableCell className="text-right font-medium">
																	{formatCurrency(q.final_price)}
																</TableCell>
																<TableCell className="text-muted-foreground">
																	{q.lead_time_days} days
																</TableCell>
																<TableCell>
																	{getStatusBadge(q.status)}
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
																					handleView(q);
																				}}
																			>
																				<Eye className="mr-2 h-4 w-4" /> View
																				Details
																			</DropdownMenuItem>
																			{q.status === "locked" && (
																				<>
																					<DropdownMenuSeparator />
																					<DropdownMenuItem
																						onClick={(e) => {
																							e.stopPropagation();
																							handleAccept(q.id);
																						}}
																					>
																						<CheckCircle className="mr-2 h-4 w-4" />{" "}
																						Accept
																					</DropdownMenuItem>
																					<DropdownMenuItem
																						variant="destructive"
																						onClick={(e) => {
																							e.stopPropagation();
																							handleReject(q.id);
																						}}
																					>
																						<XCircle className="mr-2 h-4 w-4" />{" "}
																						Reject
																					</DropdownMenuItem>
																				</>
																			)}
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
																No quotations found matching your filters.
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
											💡 <strong>Demo Mode:</strong> Click any row to view
											quotation details. Replace mock data with Go API fetches
											when ready.
										</p>
									</CardContent>
								</Card>
							</div>
						</div>
					</div>
				</div>
			</SidebarInset>

			{/* Detail Modal */}
			<QuotationDetailModal
				quotation={selectedQuotation}
				onClose={() => setSelectedQuotation(null)}
				onAccept={handleAccept}
				onReject={handleReject}
			/>
		</SidebarProvider>
	);
}
