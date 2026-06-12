"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import * as z from "zod";
import {
	ArrowLeft,
	Plus,
	Trash2,
	Calendar,
	CurrencyDollar,
	Package,
	FileText,
	Info,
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
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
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
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

// ─────────────────────────────────────────────────────────────
// 🔹 TYPES & VALIDATION SCHEMA
// ─────────────────────────────────────────────────────────────

const rfqItemSchema = z.object({
	description: z.string().min(1, "Description is required"),
	quantity: z.number().min(1, "Quantity must be at least 1"),
	unit: z.string().min(1, "Unit is required"),
	unitPrice: z.number().min(0, "Price cannot be negative"),
	taxable: z.boolean().default(false),
});

const rfqSchema = z.object({
	title: z.string().min(1, "Title is required"),
	specifications: z.string().min(1, "Specifications are required"),
	deadline: z.string().min(1, "Deadline is required"),
	shipDate: z.string().optional(),
	shipVia: z.string().optional(),
	fobPoint: z.string().optional(),
	paymentTerms: z.string().optional(),
	items: z.array(rfqItemSchema).min(1, "At least one line item is required"),
	comments: z.string().optional(),
});

type RFQFormValues = z.infer<typeof rfqSchema>;
type RFQItemFormValues = z.infer<typeof rfqItemSchema>;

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

const formatCurrency = (amount: number) =>
	new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
		amount,
	);

const generateRFQNumber = () => {
	const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
	const random = Math.floor(Math.random() * 10000)
		.toString()
		.padStart(4, "0");
	return `RFQ-${date}-${random}`;
};

// ─────────────────────────────────────────────────────────────
// 🔹 CONFIRMATION MODAL
// ─────────────────────────────────────────────────────────────

function ConfirmationModal({
	open,
	onOpenChange,
	rfqNumber,
	totalValue,
	onConfirm,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	rfqNumber: string;
	totalValue: number;
	onConfirm: () => void;
}) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[500px]">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<FileText className="h-5 w-5" />
						Confirm RFQ Submission
					</DialogTitle>
					<DialogDescription>
						Please review your RFQ details before submitting.
					</DialogDescription>
				</DialogHeader>

				<div className="grid gap-4 py-4">
					<div className="grid grid-cols-2 gap-4">
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								RFQ Number
							</label>
							<p className="text-sm font-mono">{rfqNumber}</p>
						</div>
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Total Value
							</label>
							<p className="text-sm font-bold text-primary">
								{formatCurrency(totalValue)}
							</p>
						</div>
					</div>
					<div className="rounded-lg bg-muted/50 p-3 text-sm">
						<Info className="mr-2 inline h-4 w-4" />
						Once submitted, this RFQ will be visible to verified suppliers. You
						can still edit it while in "Draft" status.
					</div>
				</div>

				<DialogFooter className="gap-2 sm:gap-0">
					<Button variant="outline" onClick={() => onOpenChange(false)}>
						Cancel
					</Button>
					<Button onClick={onConfirm}>Confirm & Submit</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

// ─────────────────────────────────────────────────────────────
// 🔹 MAIN PAGE COMPONENT
// ─────────────────────────────────────────────────────────────

export default function CreateRFQPage() {
	const router = useRouter();
	const [showConfirmation, setShowConfirmation] = useState(false);
	const [rfqNumber] = useState(generateRFQNumber());

	const form = useForm<RFQFormValues>({
		resolver: zodResolver(rfqSchema),
		defaultValues: {
			title: "",
			specifications: "",
			deadline: "",
			shipDate: "",
			shipVia: "",
			fobPoint: "",
			paymentTerms: "",
			items: [
				{
					description: "",
					quantity: 1,
					unit: "pcs",
					unitPrice: 0,
					taxable: false,
				},
			],
			comments: "",
		},
	});

	const { fields, append, remove } = useFieldArray({
		control: form.control,
		name: "items",
	});

	// 🔹 Calculate totals
	const { subtotal, tax, total } = form.watch("items").reduce(
		(acc, item) => {
			const lineTotal = item.quantity * item.unitPrice;
			const lineTax = item.taxable ? lineTotal * 0.15 : 0; // Example 15% tax
			return {
				subtotal: acc.subtotal + lineTotal,
				tax: acc.tax + lineTax,
				total: acc.total + lineTotal + lineTax,
			};
		},
		{ subtotal: 0, tax: 0, total: 0 },
	);

	// 🔹 Handlers
	const onSubmit = (data: RFQFormValues) => {
		setShowConfirmation(true);
	};

	const handleConfirm = () => {
		toast.loading("Submitting RFQ...", { id: "submit-rfq" });
		// Simulate API call
		setTimeout(() => {
			toast.success("RFQ submitted successfully", { id: "submit-rfq" });
			router.push("/dashboard/buyer/rfqs");
		}, 1000);
	};

	const handleAddItem = () => {
		append({
			description: "",
			quantity: 1,
			unit: "pcs",
			unitPrice: 0,
			taxable: false,
		});
	};

	const handleRemoveItem = (index: number) => {
		if (fields.length > 1) {
			remove(index);
		} else {
			toast.error("At least one line item is required");
		}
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
												Create Request for Quotation
											</h1>
											<p className="text-muted-foreground font-mono text-sm">
												{rfqNumber}
											</p>
										</div>
									</div>
									<div className="flex gap-2">
										<Button variant="outline" onClick={() => router.back()}>
											Cancel
										</Button>
										<Button onClick={form.handleSubmit(onSubmit)}>
											Submit RFQ
										</Button>
									</div>
								</div>
							</div>

							{/* Invoice-Style Form */}
							<Form {...form}>
								<form
									onSubmit={form.handleSubmit(onSubmit)}
									className="space-y-6"
								>
									{/* RFQ Header */}
									<Card>
										<CardHeader>
											<CardTitle>RFQ Details</CardTitle>
											<CardDescription>
												Basic information about your sourcing request
											</CardDescription>
										</CardHeader>
										<CardContent className="space-y-4">
											<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
												<FormField
													control={form.control}
													name="title"
													render={({ field }) => (
														<FormItem>
															<FormLabel>RFQ Title *</FormLabel>
															<FormControl>
																<Input
																	placeholder="e.g., Frozen Hilsa Fillets - Premium Grade"
																	{...field}
																/>
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>
												<FormField
													control={form.control}
													name="deadline"
													render={({ field }) => (
														<FormItem>
															<FormLabel>Quotation Deadline *</FormLabel>
															<FormControl>
																<Input type="date" {...field} />
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>
											</div>
											<FormField
												control={form.control}
												name="specifications"
												render={({ field }) => (
													<FormItem>
														<FormLabel>Product Specifications *</FormLabel>
														<FormControl>
															<Textarea
																placeholder="Describe product requirements, certifications, packaging, etc."
																className="min-h-[100px]"
																{...field}
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>
										</CardContent>
									</Card>

									{/* Shipping & Terms */}
									<Card>
										<CardHeader>
											<CardTitle>Shipping & Payment Terms</CardTitle>
											<CardDescription>
												Optional logistics and payment preferences
											</CardDescription>
										</CardHeader>
										<CardContent className="space-y-4">
											<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
												<FormField
													control={form.control}
													name="shipDate"
													render={({ field }) => (
														<FormItem>
															<FormLabel>Expected Ship Date</FormLabel>
															<FormControl>
																<Input type="date" {...field} />
															</FormControl>
														</FormItem>
													)}
												/>
												<FormField
													control={form.control}
													name="shipVia"
													render={({ field }) => (
														<FormItem>
															<FormLabel>Ship Via</FormLabel>
															<FormControl>
																<Select
																	onValueChange={field.onChange}
																	defaultValue={field.value}
																>
																	<SelectTrigger>
																		<SelectValue placeholder="Select method" />
																	</SelectTrigger>
																	<SelectContent>
																		<SelectItem value="sea">
																			Sea Freight
																		</SelectItem>
																		<SelectItem value="air">
																			Air Freight
																		</SelectItem>
																		<SelectItem value="land">
																			Land Transport
																		</SelectItem>
																	</SelectContent>
																</Select>
															</FormControl>
														</FormItem>
													)}
												/>
												<FormField
													control={form.control}
													name="fobPoint"
													render={({ field }) => (
														<FormItem>
															<FormLabel>F.O.B. Point</FormLabel>
															<FormControl>
																<Input
																	placeholder="e.g., Chittagong Port"
																	{...field}
																/>
															</FormControl>
														</FormItem>
													)}
												/>
											</div>
											<FormField
												control={form.control}
												name="paymentTerms"
												render={({ field }) => (
													<FormItem>
														<FormLabel>Payment Terms</FormLabel>
														<FormControl>
															<Select
																onValueChange={field.onChange}
																defaultValue={field.value}
															>
																<SelectTrigger>
																	<SelectValue placeholder="Select terms" />
																</SelectTrigger>
																<SelectContent>
																	<SelectItem value="net30">Net 30</SelectItem>
																	<SelectItem value="net60">Net 60</SelectItem>
																	<SelectItem value="lc">
																		Letter of Credit
																	</SelectItem>
																	<SelectItem value="tt">
																		Telegraphic Transfer
																	</SelectItem>
																</SelectContent>
															</Select>
														</FormControl>
													</FormItem>
												)}
											/>
										</CardContent>
									</Card>

									{/* Line Items Table - Invoice Style */}
									<Card>
										<CardHeader className="flex flex-row items-center justify-between">
											<div>
												<CardTitle>Line Items</CardTitle>
												<CardDescription>
													Add products with quantities and pricing
												</CardDescription>
											</div>
											<Button
												type="button"
												variant="outline"
												size="sm"
												onClick={handleAddItem}
											>
												<Plus className="mr-2 h-4 w-4" /> Add Item
											</Button>
										</CardHeader>
										<CardContent>
											<div className="rounded-md border">
												<Table>
													<TableHeader>
														<TableRow>
															<TableHead className="w-[50px]">#</TableHead>
															<TableHead>Description *</TableHead>
															<TableHead className="w-[100px]">Qty *</TableHead>
															<TableHead className="w-[100px]">
																Unit *
															</TableHead>
															<TableHead className="w-[120px] text-right">
																Unit Price *
															</TableHead>
															<TableHead className="w-[80px] text-center">
																Tax
															</TableHead>
															<TableHead className="w-[120px] text-right">
																Amount
															</TableHead>
															<TableHead className="w-[50px]"></TableHead>
														</TableRow>
													</TableHeader>
													<TableBody>
														{fields.map((field, index) => (
															<TableRow key={field.id}>
																<TableCell className="font-medium">
																	{index + 1}
																</TableCell>
																<TableCell>
																	<FormField
																		control={form.control}
																		name={`items.${index}.description`}
																		render={({ field }) => (
																			<FormItem>
																				<FormControl>
																					<Input
																						placeholder="Product description"
																						{...field}
																					/>
																				</FormControl>
																				<FormMessage className="text-xs" />
																			</FormItem>
																		)}
																	/>
																</TableCell>
																<TableCell>
																	<FormField
																		control={form.control}
																		name={`items.${index}.quantity`}
																		render={({ field }) => (
																			<FormItem>
																				<FormControl>
																					<Input
																						type="number"
																						min="1"
																						{...field}
																						onChange={(e) =>
																							field.onChange(
																								parseFloat(e.target.value) || 0,
																							)
																						}
																					/>
																				</FormControl>
																				<FormMessage className="text-xs" />
																			</FormItem>
																		)}
																	/>
																</TableCell>
																<TableCell>
																	<FormField
																		control={form.control}
																		name={`items.${index}.unit`}
																		render={({ field }) => (
																			<FormItem>
																				<FormControl>
																					<Select
																						onValueChange={field.onChange}
																						defaultValue={field.value}
																					>
																						<SelectTrigger>
																							<SelectValue />
																						</SelectTrigger>
																						<SelectContent>
																							<SelectItem value="pcs">
																								pcs
																							</SelectItem>
																							<SelectItem value="kg">
																								kg
																							</SelectItem>
																							<SelectItem value="lb">
																								lb
																							</SelectItem>
																							<SelectItem value="box">
																								box
																							</SelectItem>
																							<SelectItem value="carton">
																								carton
																							</SelectItem>
																						</SelectContent>
																					</Select>
																				</FormControl>
																			</FormItem>
																		)}
																	/>
																</TableCell>
																<TableCell className="text-right">
																	<FormField
																		control={form.control}
																		name={`items.${index}.unitPrice`}
																		render={({ field }) => (
																			<FormItem>
																				<FormControl>
																					<Input
																						type="number"
																						step="0.01"
																						min="0"
																						className="text-right"
																						{...field}
																						onChange={(e) =>
																							field.onChange(
																								parseFloat(e.target.value) || 0,
																							)
																						}
																					/>
																				</FormControl>
																				<FormMessage className="text-xs" />
																			</FormItem>
																		)}
																	/>
																</TableCell>
																<TableCell className="text-center">
																	<FormField
																		control={form.control}
																		name={`items.${index}.taxable`}
																		render={({ field }) => (
																			<FormItem className="flex items-center justify-center">
																				<FormControl>
																					<input
																						type="checkbox"
																						checked={field.value}
																						onChange={field.onChange}
																						className="h-4 w-4 rounded border-gray-300"
																					/>
																				</FormControl>
																			</FormItem>
																		)}
																	/>
																</TableCell>
																<TableCell className="text-right font-medium">
																	{formatCurrency(
																		(form.getValues(
																			`items.${index}.quantity`,
																		) || 0) *
																			(form.getValues(
																				`items.${index}.unitPrice`,
																			) || 0),
																	)}
																</TableCell>
																<TableCell>
																	<Button
																		type="button"
																		variant="ghost"
																		size="icon"
																		className="h-8 w-8 text-destructive"
																		onClick={() => handleRemoveItem(index)}
																	>
																		<Trash2 className="h-4 w-4" />
																	</Button>
																</TableCell>
															</TableRow>
														))}
													</TableBody>
												</Table>
											</div>
										</CardContent>
										<CardFooter className="flex justify-end">
											<div className="w-full max-w-xs space-y-2">
												<div className="flex justify-between text-sm">
													<span className="text-muted-foreground">
														Subtotal:
													</span>
													<span className="font-medium">
														{formatCurrency(subtotal)}
													</span>
												</div>
												<div className="flex justify-between text-sm">
													<span className="text-muted-foreground">
														Tax (15%):
													</span>
													<span className="font-medium">
														{formatCurrency(tax)}
													</span>
												</div>
												<div className="flex justify-between border-t pt-2 text-base font-bold">
													<span>Total:</span>
													<span className="text-primary">
														{formatCurrency(total)}
													</span>
												</div>
											</div>
										</CardFooter>
									</Card>

									{/* Comments */}
									<Card>
										<CardHeader>
											<CardTitle>Additional Comments</CardTitle>
											<CardDescription>
												Any special instructions or notes for suppliers
											</CardDescription>
										</CardHeader>
										<CardContent>
											<FormField
												control={form.control}
												name="comments"
												render={({ field }) => (
													<FormItem>
														<FormControl>
															<Textarea
																placeholder="Enter any additional requirements, delivery instructions, or quality expectations..."
																className="min-h-[120px]"
																{...field}
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>
										</CardContent>
									</Card>

									{/* Submit Actions */}
									<div className="flex justify-end gap-2 px-4 lg:px-6 pb-6">
										<Button variant="outline" onClick={() => router.back()}>
											Cancel
										</Button>
										<Button type="submit">Submit RFQ</Button>
									</div>
								</form>
							</Form>
						</div>
					</div>
				</div>
			</SidebarInset>

			{/* Confirmation Modal */}
			<ConfirmationModal
				open={showConfirmation}
				onOpenChange={setShowConfirmation}
				rfqNumber={rfqNumber}
				totalValue={total}
				onConfirm={handleConfirm}
			/>
		</SidebarProvider>
	);
}
