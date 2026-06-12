"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import * as z from "zod";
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
	Clock,
	CheckCircle,
	Handshake,
	Plus,
	X,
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
	CardFooter,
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
// ────────────────────────────────────────────────────────────

type RFQ = {
	id: string;
	rfq_number: string;
	buyer_company_name: string;
	title: string;
	specifications: string;
	deadline: string;
	total_items: number;
	status: "open" | "closed" | "converted";
	created_at: string;
};

const MOCK_RFQS: RFQ[] = [
	{
		id: "rfq-1",
		rfq_number: "RFQ-2026-00123",
		buyer_company_name: "Global Retail Corp",
		title: "Frozen Hilsa Fillets - Premium Grade",
		specifications: "IQF, 500g packs, HACCP certified, -18°C storage",
		deadline: "2026-07-15T23:59:59Z",
		total_items: 3,
		status: "open",
		created_at: "2026-06-01T09:00:00Z",
	},
	{
		id: "rfq-2",
		rfq_number: "RFQ-2026-00124",
		buyer_company_name: "Nordic Foods AB",
		title: "Dried Salted Fish Mix",
		specifications: "Organic, vacuum packed, 1kg units",
		deadline: "2026-06-20T23:59:59Z",
		total_items: 2,
		status: "open",
		created_at: "2026-05-28T14:30:00Z",
	},
];

// Quotation Form Schema
const quotationItemSchema = z.object({
	description: z.string().min(1, "Description is required"),
	quantity: z.number().min(1, "Quantity must be at least 1"),
	unit: z.string().min(1, "Unit is required"),
	unitPrice: z.number().min(0, "Price cannot be negative"),
});

const quotationSchema = z.object({
	basePrice: z.number().min(0, "Base price is required"),
	marginPct: z.number().min(0).max(100, "Margin cannot exceed 100%"),
	leadTimeDays: z.number().min(1, "Lead time is required"),
	moq: z.number().min(1, "MOQ is required"),
	validityDays: z.number().min(1, "Validity is required"),
	items: z.array(quotationItemSchema).min(1, "At least one item is required"),
	notes: z.string().optional(),
});

type QuotationFormValues = z.infer<typeof quotationSchema>;

// ─────────────────────────────────────────────────────────────
// 🔹 SIDEBAR MENU
// ────────────────────────────────────────────────────────────

const SUPPLIER_MENU = [
	{ title: "Dashboard", url: "/dashboard", icon: "layout-dashboard" },
	{
		title: "RFQs",
		url: "/dashboard/supplier/rfqs",
		icon: "file-text",
		active: true,
	},
	{
		title: "Quotations",
		url: "/dashboard/supplier/quotations",
		icon: "handshake",
	},
	{ title: "Orders", url: "/dashboard/supplier/orders", icon: "shopping-cart" },
	{
		title: "Production",
		url: "/dashboard/supplier/production",
		icon: "package",
	},
	{ title: "Settings", url: "/dashboard/supplier/settings", icon: "settings" },
];

// ─────────────────────────────────────────────────────────────
//  HELPER FUNCTIONS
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

// ─────────────────────────────────────────────────────────────
// 🔹 QUOTATION CREATION MODAL
// ────────────────────────────────────────────────────────────

function QuotationModal({
	rfq,
	open,
	onOpenChange,
	onSubmit,
}: {
	rfq: RFQ | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onSubmit: (data: QuotationFormValues) => void;
}) {
	const {
		register,
		control,
		handleSubmit,
		formState: { errors },
		watch,
	} = useForm<QuotationFormValues>({
		resolver: zodResolver(quotationSchema),
		defaultValues: {
			basePrice: 0,
			marginPct: 15,
			leadTimeDays: 21,
			moq: 100,
			validityDays: 30,
			items: [{ description: "", quantity: 1, unit: "pcs", unitPrice: 0 }],
			notes: "",
		},
	});

	const { fields, append, remove } = useFieldArray({
		control,
		name: "items",
	});

	const items = watch("items");
	const total = items.reduce(
		(acc, item) => acc + (item?.quantity || 0) * (item?.unitPrice || 0),
		0,
	);

	const onSubmitForm = (data: QuotationFormValues) => {
		onSubmit(data);
	};

	if (!rfq) return null;

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<Handshake className="h-5 w-5" />
						Create Quotation for {rfq.rfq_number}
					</DialogTitle>
					<DialogDescription>{rfq.title}</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
					{/* RFQ Details */}
					<Card className="bg-muted/30">
						<CardContent className="py-3">
							<div className="grid grid-cols-2 gap-4 text-sm">
								<div>
									<span className="text-muted-foreground">Buyer:</span>
									<p className="font-medium">{rfq.buyer_company_name}</p>
								</div>
								<div>
									<span className="text-muted-foreground">Deadline:</span>
									<p className="font-medium">{formatDate(rfq.deadline)}</p>
								</div>
							</div>
						</CardContent>
					</Card>

					{/* Pricing */}
					<div className="grid grid-cols-2 gap-4">
						<div>
							<label className="text-sm font-medium">
								Base Price (per unit) *
							</label>
							<Input
								type="number"
								step="0.01"
								{...register("basePrice", { valueAsNumber: true })}
								className={errors.basePrice ? "border-destructive" : ""}
							/>
							{errors.basePrice && (
								<p className="text-xs text-destructive mt-1">
									{errors.basePrice.message}
								</p>
							)}
						</div>
						<div>
							<label className="text-sm font-medium">Platform Margin (%)</label>
							<Input
								type="number"
								{...register("marginPct", { valueAsNumber: true })}
								className={errors.marginPct ? "border-destructive" : ""}
							/>
							{errors.marginPct && (
								<p className="text-xs text-destructive mt-1">
									{errors.marginPct.message}
								</p>
							)}
						</div>
					</div>

					{/* Terms */}
					<div className="grid grid-cols-3 gap-4">
						<div>
							<label className="text-sm font-medium">Lead Time (days) *</label>
							<Input
								type="number"
								{...register("leadTimeDays", { valueAsNumber: true })}
								className={errors.leadTimeDays ? "border-destructive" : ""}
							/>
							{errors.leadTimeDays && (
								<p className="text-xs text-destructive mt-1">
									{errors.leadTimeDays.message}
								</p>
							)}
						</div>
						<div>
							<label className="text-sm font-medium">MOQ *</label>
							<Input
								type="number"
								{...register("moq", { valueAsNumber: true })}
								className={errors.moq ? "border-destructive" : ""}
							/>
							{errors.moq && (
								<p className="text-xs text-destructive mt-1">
									{errors.moq.message}
								</p>
							)}
						</div>
						<div>
							<label className="text-sm font-medium">Validity (days) *</label>
							<Input
								type="number"
								{...register("validityDays", { valueAsNumber: true })}
								className={errors.validityDays ? "border-destructive" : ""}
							/>
							{errors.validityDays && (
								<p className="text-xs text-destructive mt-1">
									{errors.validityDays.message}
								</p>
							)}
						</div>
					</div>

					{/* Line Items */}
					<Card>
						<CardHeader className="pb-3">
							<div className="flex items-center justify-between">
								<CardTitle className="text-base">Quotation Items</CardTitle>
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() =>
										append({
											description: "",
											quantity: 1,
											unit: "pcs",
											unitPrice: 0,
										})
									}
								>
									<Plus className="mr-2 h-4 w-4" /> Add Item
								</Button>
							</div>
						</CardHeader>
						<CardContent>
							<div className="space-y-3">
								{fields.map((field, index) => (
									<div
										key={field.id}
										className="grid grid-cols-12 gap-2 items-end"
									>
										<div className="col-span-5">
											<Input
												placeholder="Description"
												{...register(`items.${index}.description`)}
											/>
										</div>
										<div className="col-span-2">
											<Input
												type="number"
												placeholder="Qty"
												{...register(`items.${index}.quantity`, {
													valueAsNumber: true,
												})}
											/>
										</div>
										<div className="col-span-2">
											<Input
												placeholder="Unit"
												{...register(`items.${index}.unit`)}
											/>
										</div>
										<div className="col-span-2">
											<Input
												type="number"
												step="0.01"
												placeholder="Price"
												{...register(`items.${index}.unitPrice`, {
													valueAsNumber: true,
												})}
											/>
										</div>
										<div className="col-span-1">
											<Button
												type="button"
												variant="ghost"
												size="icon"
												onClick={() => remove(index)}
											>
												<X className="h-4 w-4" />
											</Button>
										</div>
									</div>
								))}
							</div>
							<div className="mt-3 text-right font-bold">
								Total: {formatCurrency(total)}
							</div>
						</CardContent>
					</Card>

					{/* Notes */}
					<div>
						<label className="text-sm font-medium">Additional Notes</label>
						<Textarea
							{...register("notes")}
							placeholder="Any special terms or conditions..."
							className="mt-1"
						/>
					</div>

					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							onClick={() => onOpenChange(false)}
						>
							Cancel
						</Button>
						<Button type="submit">
							<Handshake className="mr-2 h-4 w-4" /> Submit Quotation
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}

// ─────────────────────────────────────────────────────────────
// 🔹 MAIN PAGE COMPONENT
// ─────────────────────────────────────────────────────────────

export default function SupplierRFQsPage() {
	const router = useRouter();
	const [rfqs, setRfqs] = useState<RFQ[]>(MOCK_RFQS);
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedRFQ, setSelectedRFQ] = useState<RFQ | null>(null);
	const [showQuotationModal, setShowQuotationModal] = useState(false);

	const filteredRFQs = useMemo(() => {
		let result = [...rfqs];
		if (searchQuery) {
			const query = searchQuery.toLowerCase();
			result = result.filter(
				(rfq) =>
					rfq.rfq_number.toLowerCase().includes(query) ||
					rfq.title.toLowerCase().includes(query) ||
					rfq.buyer_company_name.toLowerCase().includes(query),
			);
		}
		return result;
	}, [rfqs, searchQuery]);

	const handleCreateQuotation = (rfq: RFQ) => {
		setSelectedRFQ(rfq);
		setShowQuotationModal(true);
	};

	const handleSubmitQuotation = (data: QuotationFormValues) => {
		toast.loading("Submitting quotation...", { id: "submit-quote" });
		setTimeout(() => {
			toast.success("Quotation submitted successfully", { id: "submit-quote" });
			setShowQuotationModal(false);
			setSelectedRFQ(null);
		}, 1000);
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
								<div>
									<h1 className="text-2xl font-bold tracking-tight">
										Available RFQs
									</h1>
									<p className="text-muted-foreground">
										Browse and submit quotations for open RFQs
									</p>
								</div>

								<div className="relative">
									<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
									<Input
										placeholder="Search RFQs..."
										className="pl-9"
										value={searchQuery}
										onChange={(e) => setSearchQuery(e.target.value)}
									/>
								</div>

								<Card>
									<CardHeader className="pb-3">
										<CardTitle>Open RFQs</CardTitle>
										<CardDescription>
											{filteredRFQs.length} RFQs available
										</CardDescription>
									</CardHeader>
									<CardContent>
										<div className="rounded-md border">
											<Table>
												<TableHeader>
													<TableRow>
														<TableHead>RFQ #</TableHead>
														<TableHead>Title</TableHead>
														<TableHead>Buyer</TableHead>
														<TableHead>Deadline</TableHead>
														<TableHead>Items</TableHead>
														<TableHead className="text-right">
															Actions
														</TableHead>
													</TableRow>
												</TableHeader>
												<TableBody>
													{filteredRFQs.length > 0 ? (
														filteredRFQs.map((rfq) => (
															<TableRow key={rfq.id}>
																<TableCell className="font-mono text-sm">
																	{rfq.rfq_number}
																</TableCell>
																<TableCell className="max-w-[250px] truncate">
																	{rfq.title}
																</TableCell>
																<TableCell>{rfq.buyer_company_name}</TableCell>
																<TableCell className="text-muted-foreground">
																	{formatDate(rfq.deadline)}
																</TableCell>
																<TableCell>{rfq.total_items}</TableCell>
																<TableCell className="text-right">
																	<Button
																		size="sm"
																		onClick={() => handleCreateQuotation(rfq)}
																	>
																		<Handshake className="mr-2 h-4 w-4" /> Quote
																	</Button>
																</TableCell>
															</TableRow>
														))
													) : (
														<TableRow>
															<TableCell
																colSpan={6}
																className="h-24 text-center text-muted-foreground"
															>
																No RFQs found.
															</TableCell>
														</TableRow>
													)}
												</TableBody>
											</Table>
										</div>
									</CardContent>
								</Card>
							</div>
						</div>
					</div>
				</div>
			</SidebarInset>

			<QuotationModal
				rfq={selectedRFQ}
				open={showQuotationModal}
				onOpenChange={setShowQuotationModal}
				onSubmit={handleSubmitQuotation}
			/>
		</SidebarProvider>
	);
}
