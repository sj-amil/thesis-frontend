"use client";

import { useRouter } from "next/navigation";
import {
	ArrowLeft,
	Handshake,
	Calendar,
	CurrencyDollar,
	CheckCircle,
	XCircle,
	Clock,
	Download,
	Printer,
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
	CardFooter,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// ─────────────────────────────────────────────────────────────
// 🔹 TYPES & MOCK DATA
// ─────────────────────────────────────────────────────────────

type Quotation = {
	id: string;
	quotation_number: string;
	rfq_id: string;
	rfq_number: string;
	rfq_title: string;
	supplier_company_name: string;
	supplier_address: string;
	supplier_contact: string;
	base_price: number;
	margin_pct: number;
	final_price: number;
	lead_time_days: number;
	moq: number;
	validity_days: number;
	status: "pending" | "reviewed" | "locked" | "accepted" | "rejected";
	submitted_at: string;
	locked_at?: string;
	accepted_at?: string;
	rejected_reason?: string;
	items: {
		id: string;
		description: string;
		quantity: number;
		unit: string;
		base_unit_price: number;
		final_unit_price: number;
	}[];
};

const MOCK_QUOTATION: Quotation = {
	id: "qt-1",
	quotation_number: "QT-2026-00456",
	rfq_id: "rfq-1",
	rfq_number: "RFQ-2026-00123",
	rfq_title: "Frozen Hilsa Fillets - Premium Grade",
	supplier_company_name: "OceanFresh Exports Ltd.",
	supplier_address: "Plot 45, Karnaphuli EPZ, Chittagong, Bangladesh",
	supplier_contact: "contact@oceanfresh.bd | +8801712345678",
	base_price: 12.5,
	margin_pct: 15,
	final_price: 14.38,
	lead_time_days: 21,
	moq: 500,
	validity_days: 30,
	status: "locked",
	submitted_at: "2026-06-05T11:20:00Z",
	locked_at: "2026-06-08T16:45:00Z",
	items: [
		{
			id: "item-1",
			description: "Frozen Hilsa Fillets - Premium Grade, IQF, 500g packs",
			quantity: 200,
			unit: "kg",
			base_unit_price: 12.5,
			final_unit_price: 14.38,
		},
		{
			id: "item-2",
			description: "Vacuum Packaging - Food Grade, 500g capacity",
			quantity: 200,
			unit: "pcs",
			base_unit_price: 2.5,
			final_unit_price: 2.88,
		},
	],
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
			icon: <Clock className="mr-1 h-3 w-3" />,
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
// 🔹 MAIN PAGE COMPONENT
// ─────────────────────────────────────────────────────────────

export default function QuotationDetailPage({
	params,
}: {
	params: { id: string };
}) {
	const router = useRouter();
	const quotation = MOCK_QUOTATION; // Replace with API fetch using params.id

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
												{quotation.quotation_number}
											</h1>
											<p className="text-muted-foreground font-mono text-sm">
												RFQ: {quotation.rfq_number}
											</p>
										</div>
									</div>
									<div className="flex gap-2">
										<Button variant="outline" size="sm">
											<Printer className="mr-2 h-4 w-4" /> Print
										</Button>
										<Button variant="outline" size="sm">
											<Download className="mr-2 h-4 w-4" /> Download PDF
										</Button>
									</div>
								</div>

								{/* Status & Summary */}
								<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm font-medium text-muted-foreground">
												Status
											</CardTitle>
										</CardHeader>
										<CardContent>
											{getStatusBadge(quotation.status)}
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm font-medium text-muted-foreground">
												Final Price
											</CardTitle>
										</CardHeader>
										<CardContent>
											<p className="text-2xl font-bold text-primary">
												{formatCurrency(quotation.final_price)}
											</p>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm font-medium text-muted-foreground">
												Lead Time
											</CardTitle>
										</CardHeader>
										<CardContent>
											<p className="text-lg font-medium">
												{quotation.lead_time_days} days
											</p>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm font-medium text-muted-foreground">
												MOQ
											</CardTitle>
										</CardHeader>
										<CardContent>
											<p className="text-lg font-medium">
												{quotation.moq} units
											</p>
										</CardContent>
									</Card>
								</div>

								{/* Tabs for Details */}
								<Tabs defaultValue="overview" className="w-full">
									<TabsList className="grid w-full grid-cols-3 md:w-[500px]">
										<TabsTrigger value="overview">Overview</TabsTrigger>
										<TabsTrigger value="items">Line Items</TabsTrigger>
										<TabsTrigger value="terms">Terms</TabsTrigger>
									</TabsList>

									{/* Overview Tab */}
									<TabsContent value="overview" className="mt-4 space-y-4">
										<Card>
											<CardHeader>
												<CardTitle>Quotation Information</CardTitle>
											</CardHeader>
											<CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
												<div>
													<h3 className="text-sm font-medium text-muted-foreground mb-2">
														Supplier Details
													</h3>
													<p className="font-medium">
														{quotation.supplier_company_name}
													</p>
													<p className="text-sm text-muted-foreground">
														{quotation.supplier_address}
													</p>
													<p className="text-sm text-muted-foreground">
														{quotation.supplier_contact}
													</p>
												</div>
												<div>
													<h3 className="text-sm font-medium text-muted-foreground mb-2">
														RFQ Reference
													</h3>
													<p className="font-medium">{quotation.rfq_title}</p>
													<p className="text-sm text-muted-foreground font-mono">
														{quotation.rfq_number}
													</p>
												</div>
												<div>
													<h3 className="text-sm font-medium text-muted-foreground mb-2">
														Pricing Breakdown
													</h3>
													<div className="space-y-1 text-sm">
														<div className="flex justify-between">
															<span className="text-muted-foreground">
																Base Price:
															</span>
															<span>
																{formatCurrency(quotation.base_price)}
															</span>
														</div>
														<div className="flex justify-between">
															<span className="text-muted-foreground">
																Platform Margin ({quotation.margin_pct}%):
															</span>
															<span>
																+
																{formatCurrency(
																	quotation.base_price *
																		(quotation.margin_pct / 100),
																)}
															</span>
														</div>
														<div className="flex justify-between border-t pt-1 font-bold">
															<span>Final Price:</span>
															<span className="text-primary">
																{formatCurrency(quotation.final_price)}
															</span>
														</div>
													</div>
												</div>
												<div>
													<h3 className="text-sm font-medium text-muted-foreground mb-2">
														Validity
													</h3>
													<p className="text-sm">
														This quotation is valid for{" "}
														{quotation.validity_days} days from submission.
													</p>
													<p className="text-xs text-muted-foreground mt-1">
														Submitted: {formatDate(quotation.submitted_at)}
														{quotation.locked_at && (
															<>
																<br />
																Locked: {formatDate(quotation.locked_at)}
															</>
														)}
													</p>
												</div>
											</CardContent>
										</Card>

										{quotation.rejected_reason && (
											<Card className="border-destructive/50">
												<CardHeader>
													<CardTitle className="text-destructive">
														Rejection Reason
													</CardTitle>
												</CardHeader>
												<CardContent>
													<p className="text-sm">{quotation.rejected_reason}</p>
												</CardContent>
											</Card>
										)}
									</TabsContent>

									{/* Line Items Tab */}
									<TabsContent value="items" className="mt-4">
										<Card>
											<CardHeader>
												<CardTitle>Quoted Items</CardTitle>
												<CardDescription>
													{quotation.items.length} line items
												</CardDescription>
											</CardHeader>
											<CardContent>
												<Table>
													<TableHeader>
														<TableRow>
															<TableHead>#</TableHead>
															<TableHead>Description</TableHead>
															<TableHead className="text-right">Qty</TableHead>
															<TableHead className="text-right">Unit</TableHead>
															<TableHead className="text-right">
																Base Price
															</TableHead>
															<TableHead className="text-right">
																Final Price
															</TableHead>
														</TableRow>
													</TableHeader>
													<TableBody>
														{quotation.items.map((item, index) => (
															<TableRow key={item.id}>
																<TableCell className="font-medium">
																	{index + 1}
																</TableCell>
																<TableCell className="max-w-[300px]">
																	{item.description}
																</TableCell>
																<TableCell className="text-right">
																	{item.quantity}
																</TableCell>
																<TableCell className="text-right">
																	{item.unit}
																</TableCell>
																<TableCell className="text-right">
																	{formatCurrency(item.base_unit_price)}
																</TableCell>
																<TableCell className="text-right font-medium">
																	{formatCurrency(item.final_unit_price)}
																</TableCell>
															</TableRow>
														))}
													</TableBody>
												</Table>
											</CardContent>
										</Card>
									</TabsContent>

									{/* Terms Tab */}
									<TabsContent value="terms" className="mt-4">
										<Card>
											<CardHeader>
												<CardTitle>Terms & Conditions</CardTitle>
											</CardHeader>
											<CardContent className="space-y-4">
												<div className="grid grid-cols-2 gap-4">
													<div>
														<label className="text-sm font-medium text-muted-foreground">
															Lead Time
														</label>
														<p className="text-lg font-medium">
															{quotation.lead_time_days} days from order
															confirmation
														</p>
													</div>
													<div>
														<label className="text-sm font-medium text-muted-foreground">
															Minimum Order Quantity
														</label>
														<p className="text-lg font-medium">
															{quotation.moq} units
														</p>
													</div>
													<div>
														<label className="text-sm font-medium text-muted-foreground">
															Quotation Validity
														</label>
														<p className="text-lg font-medium">
															{quotation.validity_days} days
														</p>
													</div>
													<div>
														<label className="text-sm font-medium text-muted-foreground">
															Payment Terms
														</label>
														<p className="text-lg font-medium">
															Net 30 (simulated)
														</p>
													</div>
												</div>
												<div className="pt-4 border-t">
													<h3 className="text-sm font-medium text-muted-foreground mb-2">
														Notes
													</h3>
													<p className="text-sm">
														Prices are FOB Chittagong. Final pricing subject to
														platform margin approval. Quality assurance and
														compliance documentation included.
													</p>
												</div>
											</CardContent>
										</Card>
									</TabsContent>
								</Tabs>

								{/* Action Buttons */}
								{quotation.status === "locked" && (
									<div className="flex justify-end gap-2 px-4 lg:px-6 pb-6">
										<Button variant="destructive">
											<XCircle className="mr-2 h-4 w-4" /> Reject Quotation
										</Button>
										<Button
											onClick={() => {
												toast.success("Purchase Order created", {
													id: "create-po",
												});
												router.push("/dashboard/buyer/orders");
											}}
										>
											<CheckCircle className="mr-2 h-4 w-4" /> Accept & Create
											Purchase Order
										</Button>
									</div>
								)}
							</div>
						</div>
					</div>
				</div>
			</SidebarInset>
		</SidebarProvider>
	);
}
