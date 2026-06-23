// app/buyer/rfqs/new/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import * as z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus, Trash2, FileText, Info, Loader2 } from "lucide-react";

import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

// 🔹 Import API client
import { apiClient } from "@/lib/api";

// ─────────────────────────────────────────────────────────────
// 🔹 TYPES & VALIDATION SCHEMA
// ─────────────────────────────────────────────────────────────

const rfqItemSchema = z.object({
	description: z.string().min(1, "Description is required"),
	quantity: z.number().min(0.01, "Quantity must be greater than 0"),
	taxable: z.boolean().default(false),
});

const rfqSchema = z.object({
	specialInstructions: z.string().min(1, "Product specifications are required"),
	quoteValidUntil: z.string().min(1, "Quote deadline is required"),
	shipDate: z.string().optional(),
	shipVia: z.string().optional(),
	fobPoint: z.string().optional(),
	paymentTerms: z.string().optional(),
	comments: z.string().optional(),
	items: z.array(rfqItemSchema).min(1, "At least one line item is required"),
});

type RFQFormValues = z.infer<typeof rfqSchema>;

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

const generateRFQNumber = (seed = "xxxx") => {
	const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
	const random = seed.slice(-4).padStart(4, "0");
	return `RFQ-${date}-${random}`;
};

// ─────────────────────────────────────────────────────────────
// 🔹 CONFIRMATION MODAL
// ─────────────────────────────────────────────────────────────

function ConfirmationModal({
	open,
	onOpenChange,
	rfqNumber,
	itemCount,
	onConfirm,
	isSubmitting,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	rfqNumber: string;
	itemCount: number;
	onConfirm: () => void;
	isSubmitting: boolean;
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
						Please review your RFQ details before submitting to suppliers.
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
								Line Items
							</label>
							<p className="text-sm font-bold">{itemCount} items</p>
						</div>
					</div>
					<div className="rounded-lg bg-muted/50 p-3 text-sm">
						<Info className="mr-2 inline h-4 w-4" />
						Once submitted, this RFQ will be visible to verified suppliers.
						Suppliers will submit their own pricing in quotations.
					</div>
				</div>

				<DialogFooter className="gap-2 sm:gap-0">
					<Button
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={isSubmitting}
					>
						Cancel
					</Button>
					<Button onClick={onConfirm} disabled={isSubmitting}>
						{isSubmitting ? (
							<>
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								Submitting...
							</>
						) : (
							"Confirm & Submit"
						)}
					</Button>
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
	const queryClient = useQueryClient();
	const [showConfirmation, setShowConfirmation] = useState(false);

	// Generate RFQ number client-side only
	const [rfqNumber, setRfqNumber] = useState<string>(generateRFQNumber("ssr"));
	useEffect(() => {
		const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
		const random = Math.floor(Math.random() * 10000)
			.toString()
			.padStart(4, "0");
		setRfqNumber(`RFQ-${date}-${random}`);
	}, []);

	const {
		register,
		control,
		handleSubmit,
		formState: { errors },
		watch,
	} = useForm<RFQFormValues>({
		resolver: zodResolver(rfqSchema),
		defaultValues: {
			specialInstructions: "",
			quoteValidUntil: "",
			shipDate: "",
			shipVia: "",
			fobPoint: "",
			paymentTerms: "",
			comments: "",
			items: [{ description: "", quantity: 1, taxable: false }],
		},
	});

	const { fields, append, remove } = useFieldArray({
		control,
		name: "items",
	});

	const items = watch("items");
	const itemCount = items.length;

	// 🔹 TanStack Query Mutation
	const createRFQ = useMutation({
		mutationFn: async (data: RFQFormValues) => {
			const payload = {
				special_instructions: data.specialInstructions,
				quote_valid_until: data.quoteValidUntil,
				ship_date: data.shipDate || null,
				ship_via: data.shipVia || "",
				fob_point: data.fobPoint || "",
				payment_terms: data.paymentTerms || "",
				comments: data.comments || "",
				items: data.items.map((item, index) => ({
					line_number: index + 1,
					description: item.description,
					quantity: item.quantity,
					taxable: item.taxable,
				})),
			};

			return apiClient.post<{ id: number; rfq_number: string }>(
				"/rfqs",
				payload,
			);
		},
		onSuccess: (newRFQ) => {
			// Invalidate RFQ list cache to trigger refetch
			queryClient.invalidateQueries({ queryKey: ["rfqs"] });
			toast.success("RFQ submitted successfully", { id: "submit-rfq" });
			router.push(`/dashboard/buyer/rfqs/${newRFQ.id}`);
		},
		onError: (error: Error) => {
			toast.error(error.message || "Failed to create RFQ", {
				id: "submit-rfq",
			});
		},
	});

	// 🔹 Handlers
	const onSubmit = (data: RFQFormValues) => {
		setShowConfirmation(true);
	};

	const handleConfirm = () => {
		const formData = watch();
		createRFQ.mutate(formData);
		setShowConfirmation(false);
	};

	const handleAddItem = () => {
		append({ description: "", quantity: 1, taxable: false });
	};

	const handleRemoveItem = (index: number) => {
		if (fields.length > 1) {
			remove(index);
		} else {
			toast.error("At least one line item is required");
		}
	};

	return (
		// <SidebarProvider
		// 	style={
		// 		{
		// 			"--sidebar-width": "calc(var(--spacing) * 72)",
		// 			"--header-height": "calc(var(--spacing) * 12)",
		// 		} as React.CSSProperties
		// 	}
		// >
		// <AppSidebar variant="inset" items={BUYER_MENU} userRole="buyer" />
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
									<Button
										onClick={handleSubmit(onSubmit)}
										disabled={createRFQ.isPending}
									>
										{createRFQ.isPending ? (
											<>
												<Loader2 className="mr-2 h-4 w-4 animate-spin" />
												Submitting...
											</>
										) : (
											"Submit RFQ"
										)}
									</Button>
								</div>
							</div>
						</div>

						{/* RFQ Form */}
						<form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
							{/* Product Specifications */}
							<Card>
								<CardHeader>
									<CardTitle>Product Specifications</CardTitle>
									<CardDescription>
										Describe product requirements, certifications, packaging,
										etc.
									</CardDescription>
								</CardHeader>
								<CardContent>
									<Textarea
										placeholder="e.g., IQF processing, 500g vacuum packs, HACCP certified, storage at -18°C"
										className="min-h-[120px]"
										{...register("specialInstructions")}
										disabled={createRFQ.isPending}
									/>
									{errors.specialInstructions && (
										<p className="text-xs text-destructive mt-1">
											{errors.specialInstructions.message}
										</p>
									)}
									<p className="text-xs text-muted-foreground mt-2">
										💡 Tip: Include quality standards, packaging requirements,
										and compliance certifications here.
									</p>
								</CardContent>
							</Card>

							{/* Shipping & Payment Terms */}
							<Card>
								<CardHeader>
									<CardTitle>Shipping & Payment Terms</CardTitle>
									<CardDescription>
										Optional logistics and payment preferences
									</CardDescription>
								</CardHeader>
								<CardContent className="space-y-4">
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<div>
											<label className="text-sm font-medium">
												Quote Valid Until *
											</label>
											<Input
												type="date"
												{...register("quoteValidUntil")}
												className={
													errors.quoteValidUntil ? "border-destructive" : ""
												}
												disabled={createRFQ.isPending}
											/>
											{errors.quoteValidUntil && (
												<p className="text-xs text-destructive mt-1">
													{errors.quoteValidUntil.message}
												</p>
											)}
										</div>
										<div>
											<label className="text-sm font-medium">
												Expected Ship Date
											</label>
											<Input
												type="date"
												{...register("shipDate")}
												disabled={createRFQ.isPending}
											/>
										</div>
									</div>

									<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
										<div>
											<label className="text-sm font-medium">Ship Via</label>
											<Controller
												control={control}
												name="shipVia"
												render={({ field }) => (
													<Select
														onValueChange={field.onChange}
														defaultValue={field.value}
														disabled={createRFQ.isPending}
													>
														<SelectTrigger>
															<SelectValue placeholder="Select method" />
														</SelectTrigger>
														<SelectContent>
															<SelectItem value="sea">Sea Freight</SelectItem>
															<SelectItem value="air">Air Freight</SelectItem>
															<SelectItem value="land">
																Land Transport
															</SelectItem>
														</SelectContent>
													</Select>
												)}
											/>
										</div>
										<div>
											<label className="text-sm font-medium">
												F.O.B. Point
											</label>
											<Input
												placeholder="e.g., Chittagong Port"
												{...register("fobPoint")}
												disabled={createRFQ.isPending}
											/>
										</div>
										<div>
											<label className="text-sm font-medium">
												Payment Terms
											</label>
											<Controller
												control={control}
												name="paymentTerms"
												render={({ field }) => (
													<Select
														onValueChange={field.onChange}
														defaultValue={field.value}
														disabled={createRFQ.isPending}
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
												)}
											/>
										</div>
									</div>
								</CardContent>
							</Card>

							{/* Line Items Table */}
							<Card>
								<CardHeader className="flex flex-row items-center justify-between">
									<div>
										<CardTitle>Line Items</CardTitle>
										<CardDescription>
											Add products with quantities. Include unit in description
											(e.g., "500 kg").
										</CardDescription>
									</div>
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={handleAddItem}
										disabled={createRFQ.isPending}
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
													<TableHead>Description & Unit *</TableHead>
													<TableHead className="w-[120px] text-right">
														Quantity *
													</TableHead>
													<TableHead className="w-[100px] text-center">
														Taxable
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
															<Input
																placeholder="e.g., Frozen Hilsa Fillets - 500 kg"
																{...register(`items.${index}.description`)}
																className={
																	errors.items?.[index]?.description
																		? "border-destructive"
																		: ""
																}
																disabled={createRFQ.isPending}
															/>
															{errors.items?.[index]?.description && (
																<p className="text-xs text-destructive mt-1">
																	{errors.items[index].description?.message}
																</p>
															)}
															<p className="text-xs text-muted-foreground mt-1">
																Include unit in description (kg, pcs, boxes,
																etc.)
															</p>
														</TableCell>
														<TableCell className="text-right">
															<Input
																type="number"
																step="0.01"
																min="0.01"
																placeholder="0.00"
																className="text-right"
																{...register(`items.${index}.quantity`, {
																	valueAsNumber: true,
																})}
																disabled={createRFQ.isPending}
															/>
															{errors.items?.[index]?.quantity && (
																<p className="text-xs text-destructive mt-1">
																	{errors.items[index].quantity?.message}
																</p>
															)}
														</TableCell>
														<TableCell className="text-center">
															<input
																type="checkbox"
																{...register(`items.${index}.taxable`)}
																className="h-4 w-4 rounded border-gray-300"
																disabled={createRFQ.isPending}
															/>
														</TableCell>
														<TableCell>
															<Button
																type="button"
																variant="ghost"
																size="icon"
																className="h-8 w-8 text-destructive"
																onClick={() => handleRemoveItem(index)}
																disabled={createRFQ.isPending}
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
								<CardFooter>
									<p className="text-xs text-muted-foreground">
										💡 Pricing will be provided by suppliers in their
										quotations. You will review and compare quotes before
										accepting.
									</p>
								</CardFooter>
							</Card>

							{/* Additional Comments */}
							<Card>
								<CardHeader>
									<CardTitle>Additional Comments</CardTitle>
									<CardDescription>
										Any special instructions or notes for suppliers
									</CardDescription>
								</CardHeader>
								<CardContent>
									<Textarea
										placeholder="Delivery instructions, quality expectations, communication preferences..."
										className="min-h-[100px]"
										{...register("comments")}
										disabled={createRFQ.isPending}
									/>
								</CardContent>
							</Card>

							{/* Submit Actions */}
							<div className="flex justify-end gap-2 px-4 lg:px-6 pb-6">
								<Button
									variant="outline"
									onClick={() => router.back()}
									disabled={createRFQ.isPending}
								>
									Cancel
								</Button>
								<Button type="submit" disabled={createRFQ.isPending}>
									{createRFQ.isPending ? (
										<>
											<Loader2 className="mr-2 h-4 w-4 animate-spin" />
											Submitting...
										</>
									) : (
										"Submit RFQ"
									)}
								</Button>
							</div>
						</form>
					</div>
				</div>
			</div>
		</SidebarInset>

		/* Confirmation Modal */
		// <ConfirmationModal
		// 	open={showConfirmation}
		// 	onOpenChange={setShowConfirmation}
		// 	rfqNumber={rfqNumber}
		// 	itemCount={itemCount}
		// 	onConfirm={handleConfirm}
		// 	isSubmitting={createRFQ.isPending}
		// />
		// </SidebarProvider>
	);
}
