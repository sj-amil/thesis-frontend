"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
	Eye,
	Search,
	ArrowUp,
	ArrowDown,
	MoreHorizontal,
	ShoppingCart,
	Calendar,
	CurrencyDollar,
	Package,
	CheckCircle,
	Clock,
	XCircle,
	Upload,
} from "lucide-react";

import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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

type PurchaseOrder = {
	id: string;
	po_number: string;
	rfq_number: string;
	buyer_company_name: string;
	total_amount: number;
	incoterms: string;
	status: "confirmed" | "in_production" | "shipped" | "delivered" | "completed";
	delivery_date: string;
	production_progress: number;
	current_stage: string;
	stages: {
		id: string;
		name: string;
		status: "pending" | "in_progress" | "completed";
		completed_at?: string;
	}[];
};

const MOCK_ORDERS: PurchaseOrder[] = [
	{
		id: "po-1",
		po_number: "PO-2026-00789",
		rfq_number: "RFQ-2026-00123",
		buyer_company_name: "Global Retail Corp",
		total_amount: 7190.0,
		incoterms: "FOB Chittagong",
		status: "in_production",
		delivery_date: "2026-08-05T00:00:00Z",
		production_progress: 65,
		current_stage: "Quality Control Inspection",
		stages: [
			{
				id: "s1",
				name: "Material Sourcing",
				status: "completed",
				completed_at: "2026-06-15",
			},
			{
				id: "s2",
				name: "Cutting",
				status: "completed",
				completed_at: "2026-06-18",
			},
			{
				id: "s3",
				name: "Assembly",
				status: "completed",
				completed_at: "2026-06-22",
			},
			{ id: "s4", name: "Quality Control Inspection", status: "in_progress" },
			{ id: "s5", name: "Packaging", status: "pending" },
			{ id: "s6", name: "Ready for Shipment", status: "pending" },
		],
	},
	{
		id: "po-2",
		po_number: "PO-2026-00790",
		rfq_number: "RFQ-2026-00124",
		buyer_company_name: "Nordic Foods AB",
		total_amount: 2340.5,
		incoterms: "CIF Stockholm",
		status: "in_production",
		delivery_date: "2026-07-22T00:00:00Z",
		production_progress: 30,
		current_stage: "Material Sourcing",
		stages: [
			{ id: "s1", name: "Material Sourcing", status: "in_progress" },
			{ id: "s2", name: "Cutting", status: "pending" },
			{ id: "s3", name: "Assembly", status: "pending" },
			{ id: "s4", name: "Quality Control Inspection", status: "pending" },
			{ id: "s5", name: "Packaging", status: "pending" },
			{ id: "s6", name: "Ready for Shipment", status: "pending" },
		],
	},
];

const SUPPLIER_MENU = [
	{ title: "Dashboard", url: "/dashboard", icon: "layout-dashboard" },
	{ title: "RFQs", url: "/dashboard/supplier/rfqs", icon: "file-text" },
	{
		title: "Quotations",
		url: "/dashboard/supplier/quotations",
		icon: "handshake",
	},
	{
		title: "Orders",
		url: "/dashboard/supplier/orders",
		icon: "shopping-cart",
		active: true,
	},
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
		month: "short",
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
		}
	> = {
		confirmed: { variant: "default", label: "Confirmed" },
		in_production: { variant: "default", label: "In Production" },
		shipped: { variant: "outline", label: "Shipped" },
		delivered: { variant: "default", label: "Delivered" },
		completed: { variant: "default", label: "Completed" },
	};
	const cfg = config[status];
	return (
		<Badge variant={cfg.variant} className="text-xs">
			{cfg.label}
		</Badge>
	);
};

// Stage Update Modal Schema
const stageUpdateSchema = z.object({
	notes: z.string().optional(),
	photoUrl: z.string().optional(),
});

type StageUpdateValues = z.infer<typeof stageUpdateSchema>;

function StageUpdateModal({
	order,
	stage,
	open,
	onOpenChange,
	onSubmit,
}: {
	order: PurchaseOrder | null;
	stage: PurchaseOrder["stages"][0] | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onSubmit: (data: StageUpdateValues) => void;
}) {
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<StageUpdateValues>({
		resolver: zodResolver(stageUpdateSchema),
		defaultValues: { notes: "", photoUrl: "" },
	});

	if (!order || !stage) return null;

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[500px]">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<Package className="h-5 w-5" />
						Update Stage: {stage.name}
					</DialogTitle>
					<DialogDescription>PO: {order.po_number}</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
					<div>
						<label className="text-sm font-medium">Completion Notes</label>
						<Textarea
							{...register("notes")}
							placeholder="Describe the completion status..."
							className="mt-1"
						/>
					</div>

					<div>
						<label className="text-sm font-medium">
							Photo Upload URL (optional)
						</label>
						<Input
							{...register("photoUrl")}
							placeholder="https://..."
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
							<CheckCircle className="mr-2 h-4 w-4" /> Mark Complete
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}

export default function SupplierOrdersPage() {
	const router = useRouter();
	const [orders, setOrders] = useState<PurchaseOrder[]>(MOCK_ORDERS);
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(
		null,
	);
	const [selectedStage, setSelectedStage] = useState<
		PurchaseOrder["stages"][0] | null
	>(null);
	const [showStageModal, setShowStageModal] = useState(false);

	const filteredOrders = useMemo(() => {
		let result = [...orders];
		if (searchQuery) {
			const query = searchQuery.toLowerCase();
			result = result.filter(
				(o) =>
					o.po_number.toLowerCase().includes(query) ||
					o.buyer_company_name.toLowerCase().includes(query),
			);
		}
		return result;
	}, [orders, searchQuery]);

	const handleUpdateStage = (
		order: PurchaseOrder,
		stage: PurchaseOrder["stages"][0],
	) => {
		setSelectedOrder(order);
		setSelectedStage(stage);
		setShowStageModal(true);
	};

	const handleSubmitStageUpdate = (data: StageUpdateValues) => {
		if (!selectedOrder || !selectedStage) return;

		toast.loading("Updating stage...", { id: "update-stage" });
		setTimeout(() => {
			setOrders((prev) =>
				prev.map((o) => {
					if (o.id === selectedOrder.id) {
						const updatedStages = o.stages.map((s) =>
							s.id === selectedStage.id
								? {
										...s,
										status: "completed" as const,
										completed_at: new Date().toISOString().split("T")[0],
									}
								: s,
						);
						const completedCount = updatedStages.filter(
							(s) => s.status === "completed",
						).length;
						const progress = Math.round(
							(completedCount / updatedStages.length) * 100,
						);
						return {
							...o,
							stages: updatedStages,
							production_progress: progress,
							current_stage:
								updatedStages.find((s) => s.status === "in_progress")?.name ||
								"Completed",
						};
					}
					return o;
				}),
			);
			toast.success("Stage updated successfully", { id: "update-stage" });
			setShowStageModal(false);
			setSelectedOrder(null);
			setSelectedStage(null);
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
										Purchase Orders
									</h1>
									<p className="text-muted-foreground">
										Manage orders and update production progress
									</p>
								</div>

								<div className="relative">
									<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
									<Input
										placeholder="Search orders..."
										className="pl-9"
										value={searchQuery}
										onChange={(e) => setSearchQuery(e.target.value)}
									/>
								</div>

								<div className="space-y-4">
									{filteredOrders.map((order) => (
										<Card key={order.id}>
											<CardHeader className="pb-3">
												<div className="flex items-center justify-between">
													<div>
														<CardTitle className="flex items-center gap-2">
															{order.po_number}
															{getStatusBadge(order.status)}
														</CardTitle>
														<CardDescription>
															Buyer: {order.buyer_company_name} | RFQ:{" "}
															{order.rfq_number}
														</CardDescription>
													</div>
													<div className="text-right">
														<p className="text-2xl font-bold text-primary">
															{formatCurrency(order.total_amount)}
														</p>
														<p className="text-xs text-muted-foreground">
															Delivery: {formatDate(order.delivery_date)}
														</p>
													</div>
												</div>
											</CardHeader>
											<CardContent>
												<div className="space-y-4">
													<div>
														<div className="flex items-center justify-between mb-2">
															<span className="text-sm font-medium">
																Production Progress
															</span>
															<span className="text-sm font-bold">
																{order.production_progress}%
															</span>
														</div>
														<Progress
															value={order.production_progress}
															className="h-2"
														/>
														<p className="text-xs text-muted-foreground mt-1">
															Current Stage: {order.current_stage}
														</p>
													</div>

													<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
														{order.stages.map((stage) => (
															<div
																key={stage.id}
																className={`p-3 rounded-lg border ${
																	stage.status === "completed"
																		? "bg-green-50 border-green-200"
																		: stage.status === "in_progress"
																			? "bg-blue-50 border-blue-200"
																			: "bg-gray-50 border-gray-200"
																}`}
															>
																<div className="flex items-center gap-2 mb-1">
																	{stage.status === "completed" && (
																		<CheckCircle className="h-4 w-4 text-green-600" />
																	)}
																	{stage.status === "in_progress" && (
																		<Clock className="h-4 w-4 text-blue-600" />
																	)}
																	{stage.status === "pending" && (
																		<div className="h-4 w-4 rounded-full border-2 border-gray-300" />
																	)}
																	<span className="text-xs font-medium">
																		{stage.name}
																	</span>
																</div>
																{stage.status === "in_progress" && (
																	<Button
																		size="sm"
																		className="w-full mt-2"
																		onClick={() =>
																			handleUpdateStage(order, stage)
																		}
																	>
																		Update
																	</Button>
																)}
																{stage.completed_at && (
																	<p className="text-xs text-muted-foreground mt-1">
																		{stage.completed_at}
																	</p>
																)}
															</div>
														))}
													</div>
												</div>
											</CardContent>
										</Card>
									))}
								</div>
							</div>
						</div>
					</div>
				</div>
			</SidebarInset>

			<StageUpdateModal
				order={selectedOrder}
				stage={selectedStage}
				open={showStageModal}
				onOpenChange={setShowStageModal}
				onSubmit={handleSubmitStageUpdate}
			/>
		</SidebarProvider>
	);
}
