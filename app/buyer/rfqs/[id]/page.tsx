// app/buyer/rfqs/[id]/page.tsx
"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
	ArrowLeft,
	Pencil,
	Trash2,
	FileText,
	Calendar,
	Package,
	Handshake,
	CheckCircle,
	Clock,
	MoreHorizontal,
	Loader2,
} from "lucide-react";

import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// ─────────────────────────────────────────────────────────────
// 🔹 TYPES (matching your Go structs)
// ─────────────────────────────────────────────────────────────

type RFQItem = {
	id: number;
	rfq_id: number;
	line_number: number;
	description: string;
	quantity: number;
	taxable: boolean;
	unit_price?: number | null;
	amount?: number;
};

type RFQ = {
	id: number;
	rfq_number: string;
	buyer_id: number;
	buyer_company_name: string;
	title: string;
	specifications: string;
	status: "draft" | "open" | "closed" | "converted" | "cancelled";
	deadline: string;
	total_items: number;
	items: RFQItem[];
	created_at: string;
	updated_at: string;
};

type Quotation = {
	id: number;
	quotation_number: string;
	rfq_id: number;
	supplier_id: number;
	supplier_company_name: string;
	base_price: number;
	margin_pct: number;
	final_price: number;
	lead_time_days: number;
	moq: number;
	status: "pending" | "reviewed" | "locked" | "accepted" | "rejected";
	submitted_at: string;
	locked_at?: string | null;
};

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
		month: "long",
		day: "numeric",
	});

const formatCurrency = (amount: number) =>
	new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
		amount,
	);

const getStatusBadge = (status: RFQ["status"] | Quotation["status"]) => {
	const config: Record<
		string,
		{
			variant: "default" | "secondary" | "destructive" | "outline";
			label: string;
		}
	> = {
		// RFQ statuses
		draft: { variant: "secondary", label: "Draft" },
		open: { variant: "default", label: "Open" },
		closed: { variant: "outline", label: "Closed" },
		converted: { variant: "default", label: "Converted" },
		cancelled: { variant: "destructive", label: "Cancelled" },
		// Quotation statuses
		pending: { variant: "secondary", label: "Pending" },
		reviewed: { variant: "outline", label: "Reviewed" },
		locked: { variant: "default", label: "Locked" },
		accepted: { variant: "default", label: "Accepted" },
		rejected: { variant: "destructive", label: "Rejected" },
	};
	const cfg = config[status] || { variant: "secondary", label: status };
	return <Badge variant={cfg.variant as any}>{cfg.label}</Badge>;
};

// ─────────────────────────────────────────────────────────────
// 🔹 MAIN PAGE COMPONENT
// ─────────────────────────────────────────────────────────────

export default function RFQDetailPage() {
	const params = useParams();
	const router = useRouter();
	const rfqId = Number(params.id);

	// 🔹 TODO: Replace with your TanStack Query fetch
	// const { data: rfq, isLoading } = useRFQ(rfqId);
	const [rfq, setRfq] = useState<RFQ | null>(null); // Replace with fetched data
	const [quotations, setQuotations] = useState<Quotation[]>([]); // Replace with fetched data
	const [loading, setLoading] = useState(true);

	// 🔹 Modal states
	const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
	const [showAcceptQuote, setShowAcceptQuote] = useState<Quotation | null>(
		null,
	);

	// 🔹 Handlers
	const handleEdit = () => {
		toast.info("Navigate to edit form", {
			description: `Edit RFQ: ${rfq?.rfq_number}`,
		});
		// router.push(`/buyer/rfqs/${rfqId}/edit`);
	};

	const handleDelete = () => {
		toast.loading("Deleting RFQ...", { id: "delete-rfq" });
		// TODO: Add your API call here
		setTimeout(() => {
			toast.success("RFQ deleted", { id: "delete-rfq" });
			router.push("/buyer/rfqs");
		}, 600);
	};

	const handleAcceptQuotation = (quotation: Quotation) => {
		toast.loading("Accepting quotation...", { id: "accept-quote" });
		// TODO: Add your API call to accept quotation and convert to PO
		setTimeout(() => {
			toast.success("Quotation accepted & PO created", { id: "accept-quote" });
			setShowAcceptQuote(null);
			// Refresh quotations list
		}, 800);
	};

	// 🔹 Simulate data loading (replace with real fetch)
	useState(() => {
		// Mock data for demo - replace with your API fetch
		setRfq({
			id: rfqId,
			rfq_number: "RFQ-2026-00123",
			buyer_id: 1,
			buyer_company_name: "Global Retail Corp",
			title: "Frozen Hilsa Fillets - Premium Grade",
			specifications:
				"IQF processing, 500g vacuum packs, HACCP certified, storage at -18°C. Must meet FDA import standards.",
			status: "open",
			deadline: "2026-07-15T23:59:59Z",
			total_items: 3,
			items: [
				{
					id: 1,
					rfq_id: rfqId,
					line_number: 1,
					description: "Frozen Hilsa Fillets - Premium Grade",
					quantity: 500,
					taxable: false,
				},
				{
					id: 2,
					rfq_id: rfqId,
					line_number: 2,
					description: "Vacuum Packaging - Food Grade, 500g",
					quantity: 500,
					taxable: false,
				},
				{
					id: 3,
					rfq_id: rfqId,
					line_number: 3,
					description: "Export Carton - Corrugated, 20kg capacity",
					quantity: 25,
					taxable: false,
				},
			],
			created_at: "2026-06-01T09:00:00Z",
			updated_at: "2026-06-05T14:30:00Z",
		});
		setQuotations([
			{
				id: 1,
				quotation_number: "QT-2026-00456",
				rfq_id: rfqId,
				supplier_id: 1,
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
				id: 2,
				quotation_number: "QT-2026-00457",
				rfq_id: rfqId,
				supplier_id: 2,
				supplier_company_name: "Bengal Fish Traders Co.",
				base_price: 11.8,
				margin_pct: 18,
				final_price: 13.92,
				lead_time_days: 28,
				moq: 300,
				status: "pending",
				submitted_at: "2026-06-07T09:15:00Z",
			},
		]);
		setLoading(false);
	}, []);

	if (loading || !rfq) {
		return (
			<SidebarProvider>
				<AppSidebar variant="inset" items={BUYER_MENU} userRole="buyer" />
				<SidebarInset>
					<SiteHeader />
					<div className="flex items-center justify-center h-full">
						<Loader2 className="h-8 w-8 animate-spin text-primary" />
					</div>
				</SidebarInset>
			</SidebarProvider>
		);
	}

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
									<div className="flex items-center gap-3">
										<Button
											variant="ghost"
											size="icon"
											onClick={() => router.back()}
										>
											<ArrowLeft className="h-4 w-4" />
										</Button>
										<div>
											<h1 className="text-2xl font-bold tracking-tight">
												{rfq.title}
											</h1>
											<p className="text-muted-foreground font-mono text-sm">
												{rfq.rfq_number}
											</p>
										</div>
									</div>
									<div className="flex gap-2">
										{rfq.status === "draft" && (
											<Button variant="secondary" onClick={handleEdit}>
												<Pencil className="mr-2 h-4 w-4" /> Edit RFQ
											</Button>
										)}
										<Button
											variant="destructive"
											onClick={() => setShowDeleteConfirm(true)}
										>
											<Trash2 className="mr-2 h-4 w-4" /> Delete
										</Button>
									</div>
								</div>

								{/* Status & Key Info */}
								<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm font-medium text-muted-foreground">
												Status
											</CardTitle>
										</CardHeader>
										<CardContent>{getStatusBadge(rfq.status)}</CardContent>
									</Card>
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm font-medium text-muted-foreground">
												Deadline
											</CardTitle>
										</CardHeader>
										<CardContent>
											<p className="text-lg font-medium">
												{formatDate(rfq.deadline)}
											</p>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm font-medium text-muted-foreground">
												Total Items
											</CardTitle>
										</CardHeader>
										<CardContent>
											<p className="text-lg font-medium">
												{rfq.total_items} line items
											</p>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm font-medium text-muted-foreground">
												Created
											</CardTitle>
										</CardHeader>
										<CardContent>
											<p className="text-sm">{formatDate(rfq.created_at)}</p>
										</CardContent>
									</Card>
								</div>
							</div>

							{/* Tabs: Details & Quotations */}
							<Tabs defaultValue="details" className="px-4 lg:px-6">
								<TabsList>
									<TabsTrigger value="details" className="gap-2">
										<FileText className="h-4 w-4" /> RFQ Details
									</TabsTrigger>
									<TabsTrigger value="quotations" className="gap-2">
										<Handshake className="h-4 w-4" /> Quotations (
										{quotations.length})
									</TabsTrigger>
								</TabsList>

								{/* RFQ Details Tab */}
								<TabsContent value="details" className="mt-4 space-y-4">
									{/* Specifications */}
									<Card>
										<CardHeader>
											<CardTitle>Product Specifications</CardTitle>
										</CardHeader>
										<CardContent>
											<p className="text-sm leading-relaxed whitespace-pre-wrap">
												{rfq.specifications}
											</p>
										</CardContent>
									</Card>

									{/* Line Items */}
									<Card>
										<CardHeader>
											<CardTitle>Line Items</CardTitle>
											<CardDescription>
												{rfq.items.length} items requested
											</CardDescription>
										</CardHeader>
										<CardContent>
											<Table>
												<TableHeader>
													<TableRow>
														<TableHead className="w-[50px]">#</TableHead>
														<TableHead>Description</TableHead>
														<TableHead className="text-right">
															Quantity
														</TableHead>
														<TableHead className="text-right">
															Taxable
														</TableHead>
													</TableRow>
												</TableHeader>
												<TableBody>
													{rfq.items.map((item) => (
														<TableRow key={item.id}>
															<TableCell className="font-medium">
																{item.line_number}
															</TableCell>
															<TableCell>{item.description}</TableCell>
															<TableCell className="text-right">
																{item.quantity}
															</TableCell>
															<TableCell className="text-right">
																{item.taxable ? (
																	<CheckCircle className="h-4 w-4 text-green-500 ml-auto" />
																) : (
																	<span className="text-muted-foreground">
																		No
																	</span>
																)}
															</TableCell>
														</TableRow>
													))}
												</TableBody>
											</Table>
										</CardContent>
									</Card>
								</TabsContent>

								{/* Quotations Tab */}
								<TabsContent value="quotations" className="mt-4">
									<Card>
										<CardHeader>
											<CardTitle>Submitted Quotations</CardTitle>
											<CardDescription>
												{quotations.length} quotation
												{quotations.length !== 1 ? "s" : ""} received from
												suppliers
											</CardDescription>
										</CardHeader>
										<CardContent>
											{quotations.length > 0 ? (
												<Table>
													<TableHeader>
														<TableRow>
															<TableHead>Quote #</TableHead>
															<TableHead>Supplier</TableHead>
															<TableHead className="text-right">
																Final Price
															</TableHead>
															<TableHead className="text-right">
																Lead Time
															</TableHead>
															<TableHead>MOQ</TableHead>
															<TableHead>Status</TableHead>
															<TableHead className="text-right">
																Actions
															</TableHead>
														</TableRow>
													</TableHeader>
													<TableBody>
														{quotations.map((quote) => (
															<TableRow key={quote.id}>
																<TableCell className="font-mono text-sm">
																	{quote.quotation_number}
																</TableCell>
																<TableCell>
																	{quote.supplier_company_name}
																</TableCell>
																<TableCell className="text-right font-medium">
																	{formatCurrency(quote.final_price)}
																</TableCell>
																<TableCell className="text-right">
																	{quote.lead_time_days} days
																</TableCell>
																<TableCell>{quote.moq} units</TableCell>
																<TableCell>
																	{getStatusBadge(quote.status)}
																</TableCell>
																<TableCell className="text-right">
																	<DropdownMenu>
																		<DropdownMenuTrigger asChild>
																			<Button
																				variant="ghost"
																				size="icon"
																				className="h-8 w-8"
																			>
																				<MoreHorizontal className="h-4 w-4" />
																			</Button>
																		</DropdownMenuTrigger>
																		<DropdownMenuContent align="end">
																			<DropdownMenuItem>
																				<FileText className="mr-2 h-4 w-4" />{" "}
																				View Details
																			</DropdownMenuItem>
																			{quote.status === "pending" &&
																				rfq.status === "open" && (
																					<>
																						<DropdownMenuItem
																							onClick={() =>
																								setShowAcceptQuote(quote)
																							}
																						>
																							<Handshake className="mr-2 h-4 w-4" />{" "}
																							Accept Quote
																						</DropdownMenuItem>
																						<DropdownMenuItem>
																							<Clock className="mr-2 h-4 w-4" />{" "}
																							Request Revision
																						</DropdownMenuItem>
																					</>
																				)}
																			<DropdownMenuSeparator />
																			<DropdownMenuItem variant="destructive">
																				<Trash2 className="mr-2 h-4 w-4" />{" "}
																				Reject
																			</DropdownMenuItem>
																		</DropdownMenuContent>
																	</DropdownMenu>
																</TableCell>
															</TableRow>
														))}
													</TableBody>
												</Table>
											) : (
												<div className="text-center py-8 text-muted-foreground">
													<Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
													<p>No quotations submitted yet.</p>
													<p className="text-sm">
														Suppliers will submit quotes before the deadline:
													</p>
													<p className="font-medium">
														{formatDate(rfq.deadline)}
													</p>
												</div>
											)}
										</CardContent>
									</Card>
								</TabsContent>
							</Tabs>
						</div>
					</div>
				</div>
			</SidebarInset>

			{/* Delete Confirmation Modal */}
			<Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Delete RFQ</DialogTitle>
						<DialogDescription>
							Are you sure you want to delete <strong>{rfq.rfq_number}</strong>?
							This action cannot be undone.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setShowDeleteConfirm(false)}
						>
							Cancel
						</Button>
						<Button variant="destructive" onClick={handleDelete}>
							Delete RFQ
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Accept Quotation Modal */}
			<Dialog
				open={!!showAcceptQuote}
				onOpenChange={() => setShowAcceptQuote(null)}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2">
							<Handshake className="h-5 w-5" />
							Accept Quotation
						</DialogTitle>
						<DialogDescription>
							Accepting this quotation will convert it to a Purchase Order.
						</DialogDescription>
					</DialogHeader>
					{showAcceptQuote && (
						<div className="grid gap-4 py-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Quotation
									</label>
									<p className="text-sm font-medium">
										{showAcceptQuote.quotation_number}
									</p>
								</div>
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Supplier
									</label>
									<p className="text-sm">
										{showAcceptQuote.supplier_company_name}
									</p>
								</div>
							</div>
							<div className="grid grid-cols-2 gap-4">
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Final Price
									</label>
									<p className="text-lg font-bold text-primary">
										{formatCurrency(showAcceptQuote.final_price)}
									</p>
								</div>
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Lead Time
									</label>
									<p className="text-sm">
										{showAcceptQuote.lead_time_days} days
									</p>
								</div>
							</div>
						</div>
					)}
					<DialogFooter>
						<Button variant="outline" onClick={() => setShowAcceptQuote(null)}>
							Cancel
						</Button>
						<Button
							onClick={() =>
								showAcceptQuote && handleAcceptQuotation(showAcceptQuote)
							}
						>
							<CheckCircle className="mr-2 h-4 w-4" /> Accept & Create PO
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</SidebarProvider>
	);
}
