"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
	ArrowLeft,
	Handshake,
	Calendar,
	CurrencyDollar,
	CheckCircle,
	XCircle,
	Clock,
	Edit,
	Save,
} from "lucide-react";

import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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

type Quotation = {
	id: string;
	quotation_number: string;
	rfq_number: string;
	buyer_company_name: string;
	base_price: number;
	margin_pct: number;
	final_price: number;
	lead_time_days: number;
	moq: number;
	validity_days: number;
	status: "pending" | "reviewed" | "locked" | "accepted" | "rejected";
	submitted_at: string;
	items: {
		description: string;
		quantity: number;
		unit: string;
		unit_price: number;
		total: number;
	}[];
	notes?: string;
};

const MOCK_QUOTATION: Quotation = {
	id: "qt-1",
	quotation_number: "QT-2026-00456",
	rfq_number: "RFQ-2026-00123",
	buyer_company_name: "Global Retail Corp",
	base_price: 12.5,
	margin_pct: 15,
	final_price: 14.38,
	lead_time_days: 21,
	moq: 500,
	validity_days: 30,
	status: "locked",
	submitted_at: "2026-06-05T11:20:00Z",
	items: [
		{
			description: "Frozen Hilsa Fillets - Premium Grade",
			quantity: 200,
			unit: "kg",
			unit_price: 14.38,
			total: 2876.0,
		},
		{
			description: "Vacuum Packaging - Food Grade",
			quantity: 200,
			unit: "pcs",
			unit_price: 2.88,
			total: 576.0,
		},
	],
	notes: "Prices are FOB Chittagong. Quality assurance included.",
};

const SUPPLIER_MENU = [
	{ title: "Dashboard", url: "/dashboard", icon: "layout-dashboard" },
	{ title: "RFQs", url: "/dashboard/supplier/rfqs", icon: "file-text" },
	{
		title: "Quotations",
		url: "/dashboard/supplier/quotations",
		icon: "handshake",
		active: true,
	},
	{ title: "Orders", url: "/dashboard/supplier/orders", icon: "shopping-cart" },
	{
		title: "Production",
		url: "/dashboard/supplier/production",
		icon: "package",
	},
	{ title: "Settings", url: "/dashboard/supplier/settings", icon: "settings" },
];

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

export default function QuotationDetailPage({
	params,
}: {
	params: { id: string };
}) {
	const router = useRouter();
	const [quotation, setQuotation] = useState<Quotation>(MOCK_QUOTATION);
	const [isEditing, setIsEditing] = useState(false);
	const [editForm, setEditForm] = useState({
		lead_time_days: MOCK_QUOTATION.lead_time_days,
		moq: MOCK_QUOTATION.moq,
		validity_days: MOCK_QUOTATION.validity_days,
		notes: MOCK_QUOTATION.notes || "",
	});

	const handleSave = () => {
		setQuotation({ ...quotation, ...editForm });
		setIsEditing(false);
		toast.success("Quotation updated successfully");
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
									{quotation.status === "pending" && (
										<Button onClick={() => setIsEditing(!isEditing)}>
											{isEditing ? (
												<>
													<Save className="mr-2 h-4 w-4" /> Save
												</>
											) : (
												<>
													<Edit className="mr-2 h-4 w-4" /> Edit
												</>
											)}
										</Button>
									)}
								</div>

								<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm font-medium text-muted-foreground">
												Status
											</CardTitle>
										</CardHeader>
										<CardContent>
											<Badge variant="default">{quotation.status}</Badge>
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

								<Card>
									<CardHeader>
										<CardTitle>Quotation Details</CardTitle>
									</CardHeader>
									<CardContent className="space-y-4">
										<div className="grid grid-cols-2 gap-4">
											<div>
												<label className="text-sm font-medium text-muted-foreground">
													Buyer
												</label>
												<p className="font-medium">
													{quotation.buyer_company_name}
												</p>
											</div>
											<div>
												<label className="text-sm font-medium text-muted-foreground">
													Submitted
												</label>
												<p className="font-medium">
													{formatDate(quotation.submitted_at)}
												</p>
											</div>
										</div>

										{isEditing ? (
											<div className="grid grid-cols-3 gap-4">
												<div>
													<label className="text-sm font-medium">
														Lead Time (days)
													</label>
													<Input
														type="number"
														value={editForm.lead_time_days}
														onChange={(e) =>
															setEditForm({
																...editForm,
																lead_time_days: parseInt(e.target.value),
															})
														}
													/>
												</div>
												<div>
													<label className="text-sm font-medium">MOQ</label>
													<Input
														type="number"
														value={editForm.moq}
														onChange={(e) =>
															setEditForm({
																...editForm,
																moq: parseInt(e.target.value),
															})
														}
													/>
												</div>
												<div>
													<label className="text-sm font-medium">
														Validity (days)
													</label>
													<Input
														type="number"
														value={editForm.validity_days}
														onChange={(e) =>
															setEditForm({
																...editForm,
																validity_days: parseInt(e.target.value),
															})
														}
													/>
												</div>
											</div>
										) : (
											<div className="grid grid-cols-3 gap-4">
												<div>
													<label className="text-sm font-medium text-muted-foreground">
														Lead Time
													</label>
													<p className="font-medium">
														{quotation.lead_time_days} days
													</p>
												</div>
												<div>
													<label className="text-sm font-medium text-muted-foreground">
														MOQ
													</label>
													<p className="font-medium">{quotation.moq} units</p>
												</div>
												<div>
													<label className="text-sm font-medium text-muted-foreground">
														Validity
													</label>
													<p className="font-medium">
														{quotation.validity_days} days
													</p>
												</div>
											</div>
										)}

										<div>
											<label className="text-sm font-medium text-muted-foreground">
												Pricing Breakdown
											</label>
											<div className="mt-2 space-y-1 text-sm">
												<div className="flex justify-between">
													<span>Base Price:</span>
													<span>{formatCurrency(quotation.base_price)}</span>
												</div>
												<div className="flex justify-between">
													<span>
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
									</CardContent>
								</Card>

								<Card>
									<CardHeader>
										<CardTitle>Line Items</CardTitle>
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
													<TableHead className="text-right">Total</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{quotation.items.map((item, index) => (
													<TableRow key={index}>
														<TableCell className="font-medium">
															{index + 1}
														</TableCell>
														<TableCell>{item.description}</TableCell>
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

								<Card>
									<CardHeader>
										<CardTitle>Notes</CardTitle>
									</CardHeader>
									<CardContent>
										{isEditing ? (
											<Textarea
												value={editForm.notes}
												onChange={(e) =>
													setEditForm({ ...editForm, notes: e.target.value })
												}
												className="min-h-[100px]"
											/>
										) : (
											<p className="text-sm">
												{quotation.notes || "No notes provided."}
											</p>
										)}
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
