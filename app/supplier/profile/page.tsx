"use client";

import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";

import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Zod schema matching your Go SupplierProfile struct
const supplierSchema = z.object({
	company_name: z.string().min(1, "Company name is required").max(255),
	contact_info: z.string().max(255).optional().or(z.literal("")),
	address: z.string().max(2000).optional().or(z.literal("")),
	compliance_docs_url: z
		.string()
		.url("Please enter a valid URL")
		.max(255)
		.optional()
		.or(z.literal("")),
	is_verified: z.boolean().default(false),
	rating: z.number().min(0).max(9.99).default(0),
});

type SupplierFormValues = z.infer<typeof supplierSchema>;

export default function NewSupplierPage() {
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [formData, setFormData] = useState<SupplierFormValues>({
		company_name: "",
		contact_info: "",
		address: "",
		compliance_docs_url: "",
		is_verified: false,
		rating: 0,
	});
	const [errors, setErrors] = useState<
		Partial<Record<keyof SupplierFormValues, string>>
	>({});

	// Handle input changes
	const handleChange = (
		field: keyof SupplierFormValues,
		value: string | number | boolean,
	) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
		// Clear error for this field when user types
		if (errors[field]) {
			setErrors((prev) => {
				const newErrors = { ...prev };
				delete newErrors[field];
				return newErrors;
			});
		}
	};

	// Validate form data using Zod
	const validate = (): boolean => {
		const result = supplierSchema.safeParse(formData);
		if (!result.success) {
			const fieldErrors: Partial<Record<keyof SupplierFormValues, string>> = {};
			result.error.issues.forEach((issue) => {
				const field = issue.path[0] as keyof SupplierFormValues;
				fieldErrors[field] = issue.message;
			});
			setErrors(fieldErrors);
			return false;
		}
		return true;
	};

	// 🔹 DEMO SUBMISSION (Replace with real fetch() when ready)
	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!validate()) {
			toast.error("Please fix the form errors");
			return;
		}

		try {
			setIsSubmitting(true);
			toast.loading("Saving supplier profile...", { id: "supplier-form" });

			// Simulate network delay
			await new Promise((resolve) => setTimeout(resolve, 800));

			console.log(
				"📦 Payload ready for Go backend:",
				JSON.stringify(formData, null, 2),
			);

			//🔽 UNCOMMENT THIS LATER FOR REAL API:
			const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
			const res = await fetch(`${apiUrl}/create-supplier`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(formData),
			});
			if (!res.ok) throw new Error(await res.text());

			toast.success("Supplier created! (Demo Mode)", {
				id: "supplier-form",
				description: `Added: ${formData.company_name}`,
			});

			// Reset form
			setFormData({
				company_name: "",
				contact_info: "",
				address: "",
				compliance_docs_url: "",
				is_verified: false,
				rating: 0,
			});
			setErrors({});
		} catch (error: any) {
			toast.error(error.message || "Failed to create supplier", {
				id: "supplier-form",
			});
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleReset = () => {
		setFormData({
			company_name: "",
			contact_info: "",
			address: "",
			compliance_docs_url: "",
			is_verified: false,
			rating: 0,
		});
		setErrors({});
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
			<AppSidebar variant="inset" />
			<SidebarInset>
				<SiteHeader />
				<div className="flex flex-1 flex-col">
					<div className="@container/main flex flex-1 flex-col gap-2">
						<div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
							{/* Page Header */}
							<div className="px-4 lg:px-6 flex flex-col gap-2">
								<div className="flex items-center gap-2">
									<h1 className="text-2xl font-bold tracking-tight">
										Add New Supplier
									</h1>
									<Badge variant="secondary" className="text-xs">
										Demo Mode
									</Badge>
								</div>
								<p className="text-muted-foreground">
									Register a new supplier profile. Required fields are marked
									with <span className="text-destructive">*</span>.
								</p>
							</div>

							{/* Form Card */}
							<div className="px-4 lg:px-6">
								<Card>
									<CardHeader>
										<CardTitle>Supplier Profile Details</CardTitle>
										<CardDescription>
											All fields are validated before submission. Data is logged
											to console for demo purposes.
										</CardDescription>
									</CardHeader>
									<form onSubmit={handleSubmit}>
										<CardContent className="grid gap-6 md:grid-cols-2">
											{/* Company Name - Full Width */}
											<div className="md:col-span-2">
												<label className="block text-sm font-medium mb-1">
													Company Name{" "}
													<span className="text-destructive">*</span>
												</label>
												<Input
													placeholder="e.g., OceanFresh Exports Ltd."
													value={formData.company_name}
													onChange={(e) =>
														handleChange("company_name", e.target.value)
													}
													className={
														errors.company_name
															? "border-destructive focus-visible:ring-destructive"
															: ""
													}
													disabled={isSubmitting}
												/>
												{errors.company_name && (
													<p className="text-sm text-destructive mt-1">
														{errors.company_name}
													</p>
												)}
											</div>

											{/* Contact Info */}
											<div>
												<label className="block text-sm font-medium mb-1">
													Contact Info
												</label>
												<Input
													placeholder="email@company.com or +8801XXXXXXXXX"
													value={formData.contact_info}
													onChange={(e) =>
														handleChange("contact_info", e.target.value)
													}
													disabled={isSubmitting}
												/>
												{errors.contact_info && (
													<p className="text-sm text-destructive mt-1">
														{errors.contact_info}
													</p>
												)}
											</div>

											{/* Compliance Docs URL */}
											<div>
												<label className="block text-sm font-medium mb-1">
													Compliance Documents URL
												</label>
												<Input
													placeholder="https://drive.google.com/..."
													value={formData.compliance_docs_url}
													onChange={(e) =>
														handleChange("compliance_docs_url", e.target.value)
													}
													className={
														errors.compliance_docs_url
															? "border-destructive focus-visible:ring-destructive"
															: ""
													}
													disabled={isSubmitting}
												/>
												{errors.compliance_docs_url && (
													<p className="text-sm text-destructive mt-1">
														{errors.compliance_docs_url}
													</p>
												)}
												<p className="text-xs text-muted-foreground mt-1">
													Public link to licenses or audit reports
												</p>
											</div>

											{/* Address - Full Width */}
											<div className="md:col-span-2">
												<label className="block text-sm font-medium mb-1">
													Business Address
												</label>
												<Textarea
													placeholder="Full street address, city, postal code, country"
													className="resize-none min-h-[80px]"
													value={formData.address}
													onChange={(e) =>
														handleChange("address", e.target.value)
													}
													disabled={isSubmitting}
												/>
												{errors.address && (
													<p className="text-sm text-destructive mt-1">
														{errors.address}
													</p>
												)}
											</div>

											{/* Rating */}
											<div>
												<label className="block text-sm font-medium mb-1">
													Initial Rating (0.00 - 9.99)
												</label>
												<Input
													type="number"
													step="0.01"
													min="0"
													max="9.99"
													placeholder="0.00"
													value={formData.rating || ""}
													onChange={(e) =>
														handleChange(
															"rating",
															e.target.value === ""
																? 0
																: parseFloat(e.target.value),
														)
													}
													className={
														errors.rating
															? "border-destructive focus-visible:ring-destructive"
															: ""
													}
													disabled={isSubmitting}
												/>
												{errors.rating && (
													<p className="text-sm text-destructive mt-1">
														{errors.rating}
													</p>
												)}
												<p className="text-xs text-muted-foreground mt-1">
													Matches GORM decimal(3,2) constraint
												</p>
											</div>

											{/* Is Verified - Full Width Toggle */}
											<div className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm md:col-span-2">
												<div className="space-y-0.5">
													<label className="text-sm font-medium">
														Verified Status
													</label>
													<p className="text-xs text-muted-foreground">
														Mark as verified if compliance documents are
														validated
													</p>
												</div>
												<Switch
													checked={formData.is_verified}
													onCheckedChange={(checked) =>
														handleChange("is_verified", checked)
													}
													disabled={isSubmitting}
												/>
											</div>
										</CardContent>
										<CardFooter className="flex justify-end gap-3 border-t px-6 py-4 bg-muted/20">
											<Button
												type="button"
												variant="outline"
												onClick={handleReset}
												disabled={isSubmitting}
											>
												Reset
											</Button>
											<Button type="submit" disabled={isSubmitting}>
												{isSubmitting
													? "Creating..."
													: "Create Supplier Profile"}
											</Button>
										</CardFooter>
									</form>
								</Card>
							</div>

							{/* Demo Info Box */}
							<div className="px-4 lg:px-6">
								<Card className="bg-muted/30 border-dashed">
									<CardContent className="py-4">
										<p className="text-sm text-muted-foreground">
											💡 <strong>Demo Mode:</strong> Form data is logged to
											browser console instead of sent to backend. Open DevTools
											(F12) → Console to see the JSON payload that will be sent
											to your Go API later.
										</p>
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
