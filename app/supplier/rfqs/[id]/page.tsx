"use client";

import { useRouter, useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
	ArrowLeft,
	FileText,
	Calendar,
	CurrencyDollar,
	Package,
	MapPin,
	Download,
	Printer,
	Handshake,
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

type RFQDetail = {
	id: string;
	rfq_number: string;
	title: string;
	buyer_company_name: string;
	buyer_address: string;
	buyer_contact: string;
	specifications: string;
	incoterms: string;
	ship_via: string;
	deadline: string;
	status: "open" | "closed" | "converted" | "cancelled";
	created_at: string;
	items: {
		id: string;
		description: string;
		quantity: number;
		unit: string;
	}[];
};

const MOCK_RFQ: RFQDetail = {
	id: "rfq-1",
	rfq_number: "RFQ-2026-00123",
	title: "Frozen Hilsa Fillets - Premium Grade",
	buyer_company_name: "Global Retail Corp",
	buyer_address: "123 Market St, New York, USA",
	buyer_contact: "procurement@globalretail.com | +1 212-555-0198",
	specifications:
		"IQF processing, 500g vacuum packs, HACCP certified, storage at -18°C. Must meet FDA import standards.",
	incoterms: "FOB Chittagong",
	ship_via: "Sea Freight",
	deadline: "2026-07-15T23:59:59Z",
	status: "open",
	created_at: "2026-06-01T09:00:00Z",
	items: [
		{
			id: "i1",
			description: "Frozen Hilsa Fillets - Premium Grade",
			quantity: 500,
			unit: "kg",
		},
		{
			id: "i2",
			description: "Vacuum Packaging - Food Grade, 500g",
			quantity: 500,
			unit: "pcs",
		},
		{
			id: "i3",
			description: "Export Carton - Corrugated, 20kg capacity",
			quantity: 25,
			unit: "boxes",
		},
	],
};

// ─────────────────────────────────────────────────────────────
// 🔹 SIDEBAR MENU
// ─────────────────────────────────────────────────────────────

const SUPPLIER_MENU = [
	{ title: "Dashboard", url: "/supplier", icon: "layout-dashboard" },
	{ title: "RFQs", url: "/supplier/rfqs", icon: "file-text", active: true },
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
		year: "numeric",
		month: "long",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});

const getStatusBadge = (status: RFQDetail["status"]) => {
	const config: Record<
		RFQDetail["status"],
		{
			variant: "default" | "secondary" | "destructive" | "outline";
			label: string;
		}
	> = {
		open: { variant: "default", label: "Open for Quotation" },
		closed: { variant: "outline", label: "Closed" },
		converted: { variant: "default", label: "Converted to Order" },
		cancelled: { variant: "destructive", label: "Cancelled" },
	};
	return <Badge variant={config[status].variant}>{config[status].label}</Badge>;
};

// ─────────────────────────────────────────────────────────────
// 🔹 MAIN PAGE COMPONENT
// ─────────────────────────────────────────────────────────────

export default function SupplierRFQDetailPage() {
	const router = useRouter();
	const params = useParams();
	const rfqId = params.id as string;
	const [rfq] = useState<RFQDetail>(MOCK_RFQ); // Replace with API fetch using rfqId

	const handleCreateQuote = () => {
		if (rfq.status !== "open") {
			toast.error("This RFQ is no longer open for quotations");
			return;
		}
		router.push(`/supplier/rfqs/${rfqId}/quote`);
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
			<AppSidebar variant="inset" items={SUPPLIER_MENU} userRole="supplier" />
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
										<Button variant="outline" size="sm">
											<Printer className="mr-2 h-4 w-4" /> Print
										</Button>
										<Button variant="outline" size="sm">
											<Download className="mr-2 h-4 w-4" /> Download PDF
										</Button>
										<Button
											onClick={handleCreateQuote}
											disabled={rfq.status !== "open"}
										>
											<Handshake className="mr-2 h-4 w-4" /> Submit Quotation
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
												Incoterms
											</CardTitle>
										</CardHeader>
										<CardContent>
											<p className="text-lg font-medium">{rfq.incoterms}</p>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm font-medium text-muted-foreground">
												Shipping
											</CardTitle>
										</CardHeader>
										<CardContent>
											<p className="text-lg font-medium">{rfq.ship_via}</p>
										</CardContent>
									</Card>
								</div>

								{/* Buyer Information */}
								<Card>
									<CardHeader>
										<CardTitle>Buyer Information</CardTitle>
										<CardDescription>
											Company details and contact information
										</CardDescription>
									</CardHeader>
									<CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
										<div>
											<h3 className="text-sm font-medium text-muted-foreground mb-1">
												Company
											</h3>
											<p className="font-medium">{rfq.buyer_company_name}</p>
										</div>
										<div>
											<h3 className="text-sm font-medium text-muted-foreground mb-1">
												Address
											</h3>
											<p className="text-sm flex items-start gap-2">
												<MapPin className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
												{rfq.buyer_address}
											</p>
										</div>
										<div className="md:col-span-2">
											<h3 className="text-sm font-medium text-muted-foreground mb-1">
												Contact
											</h3>
											<p className="text-sm">{rfq.buyer_contact}</p>
										</div>
									</CardContent>
								</Card>

								{/* Line Items */}
								<Card>
									<CardHeader>
										<CardTitle>Requested Line Items</CardTitle>
										<CardDescription>
											{rfq.items.length} items required
										</CardDescription>
									</CardHeader>
									<CardContent>
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead className="w-[50px]">#</TableHead>
													<TableHead>Description</TableHead>
													<TableHead className="text-right">Quantity</TableHead>
													<TableHead className="text-right">Unit</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{rfq.items.map((item, index) => (
													<TableRow key={item.id}>
														<TableCell className="font-medium">
															{index + 1}
														</TableCell>
														<TableCell className="max-w-[400px]">
															{item.description}
														</TableCell>
														<TableCell className="text-right">
															{item.quantity}
														</TableCell>
														<TableCell className="text-right">
															{item.unit}
														</TableCell>
													</TableRow>
												))}
											</TableBody>
										</Table>
									</CardContent>
								</Card>

								{/* Specifications & Notes */}
								<Card>
									<CardHeader>
										<CardTitle>Product Specifications & Requirements</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="rounded-lg bg-muted/50 p-4 text-sm leading-relaxed whitespace-pre-wrap">
											{rfq.specifications}
										</div>
									</CardContent>
								</Card>

								{/* Footer Action */}
								<div className="flex justify-end gap-2 px-4 lg:px-6 pb-6">
									<Button variant="outline" onClick={() => router.back()}>
										Back to RFQs
									</Button>
									<Button
										onClick={handleCreateQuote}
										disabled={rfq.status !== "open"}
									>
										<Handshake className="mr-2 h-4 w-4" /> Submit Quotation
									</Button>
								</div>
							</div>
						</div>
					</div>
				</div>
			</SidebarInset>
		</SidebarProvider>
	);
}
