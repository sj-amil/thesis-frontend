"use client";

import { useRouter } from "next/navigation";
import {
	ArrowLeft,
	FileText,
	Calendar,
	CurrencyDollar,
	Package,
	CheckCircle,
	Clock,
	XCircle,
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

type PurchaseOrder = {
	id: string;
	po_number: string;
	quotation_id: string;
	rfq_number: string;
	supplier_company_name: string;
	supplier_address: string;
	supplier_contact: string;
	buyer_company_name: string;
	buyer_address: string;
	buyer_contact: string;
	shipping_address: string;
	total_amount: number;
	subtotal: number;
	tax_amount: number;
	incoterms: string;
	payment_terms: string;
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
	items: {
		id: string;
		description: string;
		quantity: number;
		unit: string;
		unit_price: number;
		total: number;
	}[];
	production_status?: {
		current_stage: string;
		progress_percent: number;
		estimated_completion: string;
	};
};

const MOCK_PO: PurchaseOrder = {
	id: "po-1",
	po_number: "PO-2026-00789",
	quotation_id: "qt-1",
	rfq_number: "RFQ-2026-00123",
	supplier_company_name: "OceanFresh Exports Ltd.",
	supplier_address: "Plot 45, Karnaphuli EPZ, Chittagong, Bangladesh",
	supplier_contact: "contact@oceanfresh.bd | +8801712345678",
	buyer_company_name: "Global Retail Corp",
	buyer_address: "123 Market St, New York, USA",
	buyer_contact: "procurement@globalretail.com",
	shipping_address: "Warehouse 7, Port of New York, USA",
	total_amount: 7190.0,
	subtotal: 6250.0,
	tax_amount: 940.0,
	incoterms: "FOB Chittagong",
	payment_terms: "Net 30",
	status: "in_production",
	delivery_date: "2026-08-05T00:00:00Z",
	created_at: "2026-06-10T10:00:00Z",
	updated_at: "2026-06-15T14:30:00Z",
	items: [
		{
			id: "item-1",
			description: "Frozen Hilsa Fillets - Premium Grade, IQF, 500g packs",
			quantity: 200,
			unit: "kg",
			unit_price: 14.38,
			total: 2876.0,
		},
		{
			id: "item-2",
			description: "Vacuum Packaging - Food Grade, 500g capacity",
			quantity: 200,
			unit: "pcs",
			unit_price: 2.5,
			total: 500.0,
		},
		{
			id: "item-3",
			description: "Cold Chain Logistics - Chittagong to New York",
			quantity: 1,
			unit: "shipment",
			unit_price: 2874.0,
			total: 2874.0,
		},
	],
	production_status: {
		current_stage: "Quality Control Inspection",
		progress_percent: 65,
		estimated_completion: "2026-07-28T00:00:00Z",
	},
};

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
		month: "long",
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
// 🔹 MAIN PAGE COMPONENT
// ─────────────────────────────────────────────────────────────

export default function PurchaseOrderDetailPage({
	params,
}: {
	params: { id: string };
}) {
	const router = useRouter();
	const po = MOCK_PO; // Replace with API fetch using params.id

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
												{po.po_number}
											</h1>
											<p className="text-muted-foreground font-mono text-sm">
												RFQ Reference: {po.rfq_number}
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
										<CardContent>{getStatusBadge(po.status)}</CardContent>
									</Card>
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm font-medium text-muted-foreground">
												Total Amount
											</CardTitle>
										</CardHeader>
										<CardContent>
											<p className="text-2xl font-bold text-primary">
												{formatCurrency(po.total_amount)}
											</p>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm font-medium text-muted-foreground">
												Expected Delivery
											</CardTitle>
										</CardHeader>
										<CardContent>
											<p className="text-lg font-medium">
												{po.delivery_date
													? formatDate(po.delivery_date)
													: "TBD"}
											</p>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm font-medium text-muted-foreground">
												Incoterms
											</CardTitle>
										</CardHeader>
										<CardContent>
											<p className="text-lg font-medium">{po.incoterms}</p>
										</CardContent>
									</Card>
								</div>

								{/* Tabs for Details */}
								<Tabs defaultValue="overview" className="w-full">
									<TabsList className="grid w-full grid-cols-4 md:w-[600px]">
										<TabsTrigger value="overview">Overview</TabsTrigger>
										<TabsTrigger value="items">Line Items</TabsTrigger>
										<TabsTrigger value="production">Production</TabsTrigger>
										<TabsTrigger value="documents">Documents</TabsTrigger>
									</TabsList>

									{/* Overview Tab */}
									<TabsContent value="overview" className="mt-4 space-y-4">
										<Card>
											<CardHeader>
												<CardTitle>Order Information</CardTitle>
											</CardHeader>
											<CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
												<div>
													<h3 className="text-sm font-medium text-muted-foreground mb-2">
														Supplier Details
													</h3>
													<p className="font-medium">
														{po.supplier_company_name}
													</p>
													<p className="text-sm text-muted-foreground">
														{po.supplier_address}
													</p>
													<p className="text-sm text-muted-foreground">
														{po.supplier_contact}
													</p>
												</div>
												<div>
													<h3 className="text-sm font-medium text-muted-foreground mb-2">
														Buyer Details
													</h3>
													<p className="font-medium">{po.buyer_company_name}</p>
													<p className="text-sm text-muted-foreground">
														{po.buyer_address}
													</p>
													<p className="text-sm text-muted-foreground">
														{po.buyer_contact}
													</p>
												</div>
												<div>
													<h3 className="text-sm font-medium text-muted-foreground mb-2">
														Shipping Address
													</h3>
													<p className="text-sm">{po.shipping_address}</p>
												</div>
												<div>
													<h3 className="text-sm font-medium text-muted-foreground mb-2">
														Payment Terms
													</h3>
													<p className="text-sm">{po.payment_terms}</p>
												</div>
											</CardContent>
										</Card>

										<Card>
											<CardHeader>
												<CardTitle>Financial Summary</CardTitle>
											</CardHeader>
											<CardContent className="space-y-2">
												<div className="flex justify-between text-sm">
													<span className="text-muted-foreground">
														Subtotal:
													</span>
													<span>{formatCurrency(po.subtotal)}</span>
												</div>
												<div className="flex justify-between text-sm">
													<span className="text-muted-foreground">Tax:</span>
													<span>{formatCurrency(po.tax_amount)}</span>
												</div>
												<div className="flex justify-between border-t pt-2 font-bold">
													<span>Total:</span>
													<span className="text-primary">
														{formatCurrency(po.total_amount)}
													</span>
												</div>
											</CardContent>
										</Card>
									</TabsContent>

									{/* Line Items Tab */}
									<TabsContent value="items" className="mt-4">
										<Card>
											<CardHeader>
												<CardTitle>Order Items</CardTitle>
												<CardDescription>
													{po.items.length} line items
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
																Unit Price
															</TableHead>
															<TableHead className="text-right">
																Total
															</TableHead>
														</TableRow>
													</TableHeader>
													<TableBody>
														{po.items.map((item, index) => (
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
																	{formatCurrency(item.unit_price)}
																</TableCell>
																<TableCell className="text-right font-medium">
																	{formatCurrency(item.total)}
																</TableCell>
															</TableRow>
														))}
													</TableBody>
												</Table>
											</CardContent>
										</Card>
									</TabsContent>

									{/* Production Tab */}
									<TabsContent value="production" className="mt-4">
										{po.production_status ? (
											<Card>
												<CardHeader>
													<CardTitle>Production Status</CardTitle>
													<CardDescription>
														Real-time manufacturing progress
													</CardDescription>
												</CardHeader>
												<CardContent className="space-y-4">
													<div className="flex items-center justify-between">
														<div>
															<p className="font-medium">
																{po.production_status.current_stage}
															</p>
															<p className="text-sm text-muted-foreground">
																Current Stage
															</p>
														</div>
														<Badge variant="default" className="text-sm">
															{po.production_status.progress_percent}% Complete
														</Badge>
													</div>
													<div className="w-full bg-muted rounded-full h-2">
														<div
															className="bg-primary h-2 rounded-full transition-all"
															style={{
																width: `${po.production_status.progress_percent}%`,
															}}
														/>
													</div>
													<div className="flex justify-between text-sm text-muted-foreground">
														<span>Started: {formatDate(po.created_at)}</span>
														<span>
															Est. Completion:{" "}
															{formatDate(
																po.production_status.estimated_completion,
															)}
														</span>
													</div>
												</CardContent>
											</Card>
										) : (
											<Card>
												<CardContent className="py-6 text-center text-muted-foreground">
													Production tracking not yet available for this order.
												</CardContent>
											</Card>
										)}
									</TabsContent>

									{/* Documents Tab */}
									<TabsContent value="documents" className="mt-4">
										<Card>
											<CardHeader>
												<CardTitle>Export Documents</CardTitle>
												<CardDescription>
													Generated compliance and shipping documents
												</CardDescription>
											</CardHeader>
											<CardContent>
												<div className="space-y-3">
													{[
														"Commercial Invoice",
														"Packing List",
														"Bill of Lading (Draft)",
														"Certificate of Origin",
													].map((doc) => (
														<div
															key={doc}
															className="flex items-center justify-between p-3 border rounded-lg"
														>
															<div className="flex items-center gap-3">
																<FileText className="h-5 w-5 text-muted-foreground" />
																<div>
																	<p className="font-medium">{doc}</p>
																	<p className="text-xs text-muted-foreground">
																		Generated on {formatDate(po.created_at)}
																	</p>
																</div>
															</div>
															<Button variant="ghost" size="sm">
																<Download className="h-4 w-4 mr-1" /> Download
															</Button>
														</div>
													))}
												</div>
											</CardContent>
										</Card>
									</TabsContent>
								</Tabs>
							</div>
						</div>
					</div>
				</div>
			</SidebarInset>
		</SidebarProvider>
	);
}
