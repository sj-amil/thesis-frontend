// "use client";

// import { useState, useMemo } from "react";
// import { toast } from "sonner";
// import {
// 	Eye,
// 	Pencil,
// 	Trash2,
// 	Search,
// 	Filter,
// 	ArrowUp,
// 	ArrowDown,
// 	MoreHorizontal,
// 	CheckCircle,
// 	Clock,
// 	Plus,
// 	FileText,
// 	Handshake,
// 	ShoppingCart,
// 	Calendar,
// 	CurrencyDollar,
// 	Package,
// } from "lucide-react";

// import { AppSidebar, type SidebarNavItem } from "@/components/app-sidebar";
// import { SiteHeader } from "@/components/site-header";
// import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Badge } from "@/components/ui/badge";
// import {
// 	Card,
// 	CardContent,
// 	CardDescription,
// 	CardHeader,
// 	CardTitle,
// } from "@/components/ui/card";
// import {
// 	Dialog,
// 	DialogContent,
// 	DialogDescription,
// 	DialogFooter,
// 	DialogHeader,
// 	DialogTitle,
// } from "@/components/ui/dialog";
// import {
// 	DropdownMenu,
// 	DropdownMenuContent,
// 	DropdownMenuItem,
// 	DropdownMenuSeparator,
// 	DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import {
// 	Table,
// 	TableBody,
// 	TableCell,
// 	TableHead,
// 	TableHeader,
// 	TableRow,
// } from "@/components/ui/table";
// import {
// 	Select,
// 	SelectContent,
// 	SelectItem,
// 	SelectTrigger,
// 	SelectValue,
// } from "@/components/ui/select";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// // ─────────────────────────────────────────────────────────────
// // 🔹 TYPES & MOCK DATA
// // ─────────────────────────────────────────────────────────────

// type RFQ = {
// 	id: string;
// 	rfq_number: string;
// 	buyer_id: string;
// 	buyer_company_name: string;
// 	title: string;
// 	specifications: string;
// 	status: "draft" | "open" | "closed" | "converted" | "cancelled";
// 	deadline: string;
// 	total_items: number;
// 	created_at: string;
// };

// type Quotation = {
// 	id: string;
// 	quotation_number: string;
// 	rfq_id: string;
// 	rfq_number: string;
// 	supplier_id: string;
// 	supplier_company_name: string;
// 	base_price: number;
// 	margin_pct: number;
// 	final_price: number;
// 	lead_time_days: number;
// 	moq: number;
// 	status: "pending" | "reviewed" | "locked" | "accepted" | "rejected";
// 	submitted_at: string;
// 	locked_at?: string;
// };

// type PurchaseOrder = {
// 	id: string;
// 	po_number: string;
// 	quotation_id: string;
// 	buyer_company_name: string;
// 	supplier_company_name: string;
// 	total_amount: number;
// 	incoterms: string;
// 	status:
// 		| "draft"
// 		| "sent"
// 		| "confirmed"
// 		| "in_production"
// 		| "shipped"
// 		| "delivered"
// 		| "completed"
// 		| "cancelled";
// 	delivery_date?: string;
// 	created_at: string;
// };

// const MOCK_RFQS: RFQ[] = [
// 	{
// 		id: "rfq-1",
// 		rfq_number: "RFQ-2026-00123",
// 		buyer_id: "b-1",
// 		buyer_company_name: "Global Retail Corp",
// 		title: "Frozen Hilsa Fillets - Premium Grade",
// 		specifications: "IQF, 500g packs, HACCP certified, -18°C storage",
// 		status: "open",
// 		deadline: "2026-07-15T23:59:59Z",
// 		total_items: 3,
// 		created_at: "2026-06-01T09:00:00Z",
// 	},
// 	{
// 		id: "rfq-2",
// 		rfq_number: "RFQ-2026-00124",
// 		buyer_id: "b-2",
// 		buyer_company_name: "Nordic Foods AB",
// 		title: "Dried Salted Fish Mix",
// 		specifications: "Organic, vacuum packed, 1kg units",
// 		status: "closed",
// 		deadline: "2026-06-20T23:59:59Z",
// 		total_items: 2,
// 		created_at: "2026-05-28T14:30:00Z",
// 	},
// ];

// const MOCK_QUOTATIONS: Quotation[] = [
// 	{
// 		id: "qt-1",
// 		quotation_number: "QT-2026-00456",
// 		rfq_id: "rfq-1",
// 		rfq_number: "RFQ-2026-00123",
// 		supplier_id: "s-1",
// 		supplier_company_name: "OceanFresh Exports Ltd.",
// 		base_price: 12.5,
// 		margin_pct: 15,
// 		final_price: 14.38,
// 		lead_time_days: 21,
// 		moq: 500,
// 		status: "locked",
// 		submitted_at: "2026-06-05T11:20:00Z",
// 		locked_at: "2026-06-08T16:45:00Z",
// 	},
// 	{
// 		id: "qt-2",
// 		quotation_number: "QT-2026-00457",
// 		rfq_id: "rfq-1",
// 		rfq_number: "RFQ-2026-00123",
// 		supplier_id: "s-3",
// 		supplier_company_name: "Bengal Fish Traders Co.",
// 		base_price: 11.8,
// 		margin_pct: 18,
// 		final_price: 13.92,
// 		lead_time_days: 28,
// 		moq: 300,
// 		status: "pending",
// 		submitted_at: "2026-06-07T09:15:00Z",
// 	},
// ];

// const MOCK_PURCHASE_ORDERS: PurchaseOrder[] = [
// 	{
// 		id: "po-1",
// 		po_number: "PO-2026-00789",
// 		quotation_id: "qt-1",
// 		buyer_company_name: "Global Retail Corp",
// 		supplier_company_name: "OceanFresh Exports Ltd.",
// 		total_amount: 7190.0,
// 		incoterms: "FOB Chittagong",
// 		status: "in_production",
// 		delivery_date: "2026-08-05T00:00:00Z",
// 		created_at: "2026-06-10T10:00:00Z",
// 	},
// 	{
// 		id: "po-2",
// 		po_number: "PO-2026-00790",
// 		quotation_id: "qt-3",
// 		buyer_company_name: "Nordic Foods AB",
// 		supplier_company_name: "Delta Seafood Processors",
// 		total_amount: 2340.5,
// 		incoterms: "CIF Stockholm",
// 		status: "confirmed",
// 		delivery_date: "2026-07-22T00:00:00Z",
// 		created_at: "2026-06-12T14:30:00Z",
// 	},
// ];

// // ─────────────────────────────────────────────────────────────
// // 🔹 SIDEBAR MENU
// // ─────────────────────────────────────────────────────────────

// const SUPPLIER_MENU: SidebarNavItem[] = [
// 	{ title: "Dashboard", url: "/dashboard", icon: "layout-dashboard" },
// 	{
// 		title: "RFQs",
// 		url: "/dashboard/suppliers/rfqs",
// 		icon: "file-text",
// 		active: true,
// 	},
// 	{
// 		title: "Quotations",
// 		url: "/dashboard/suppliers/quotations",
// 		icon: "handshake",
// 	},
// 	{
// 		title: "Orders",
// 		url: "/dashboard/suppliers/orders",
// 		icon: "shopping-cart",
// 	},
// 	{ title: "Users", url: "/dashboard/network", icon: "users" },
// 	{ title: "Settings", url: "/dashboard/suppliers/settings", icon: "settings" },
// ];

// // ─────────────────────────────────────────────────────────────
// // 🔹 HELPER FUNCTIONS
// // ─────────────────────────────────────────────────────────────

// const formatDate = (isoString: string) =>
// 	new Date(isoString).toLocaleDateString("en-US", {
// 		year: "numeric",
// 		month: "short",
// 		day: "numeric",
// 	});

// const formatCurrency = (amount: number) =>
// 	new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
// 		amount,
// 	);

// const getStatusBadge = (status: string, type: "rfq" | "quotation" | "po") => {
// 	const config: Record<
// 		string,
// 		{
// 			variant: "default" | "secondary" | "destructive" | "outline";
// 			label: string;
// 			icon: React.ReactNode;
// 		}
// 	> = {
// 		// RFQ statuses
// 		draft: {
// 			variant: "secondary",
// 			label: "Draft",
// 			icon: <Clock className="mr-1 h-3 w-3" />,
// 		},
// 		open: {
// 			variant: "default",
// 			label: "Open",
// 			icon: <CheckCircle className="mr-1 h-3 w-3" />,
// 		},
// 		closed: {
// 			variant: "outline",
// 			label: "Closed",
// 			icon: <Clock className="mr-1 h-3 w-3" />,
// 		},
// 		converted: {
// 			variant: "default",
// 			label: "Converted",
// 			icon: <CheckCircle className="mr-1 h-3 w-3" />,
// 		},
// 		cancelled: {
// 			variant: "destructive",
// 			label: "Cancelled",
// 			icon: <Trash2 className="mr-1 h-3 w-3" />,
// 		},
// 		// Quotation statuses
// 		pending: {
// 			variant: "secondary",
// 			label: "Pending",
// 			icon: <Clock className="mr-1 h-3 w-3" />,
// 		},
// 		reviewed: {
// 			variant: "outline",
// 			label: "Reviewed",
// 			icon: <Eye className="mr-1 h-3 w-3" />,
// 		},
// 		locked: {
// 			variant: "default",
// 			label: "Locked",
// 			icon: <CheckCircle className="mr-1 h-3 w-3" />,
// 		},
// 		accepted: {
// 			variant: "default",
// 			label: "Accepted",
// 			icon: <CheckCircle className="mr-1 h-3 w-3" />,
// 		},
// 		rejected: {
// 			variant: "destructive",
// 			label: "Rejected",
// 			icon: <Trash2 className="mr-1 h-3 w-3" />,
// 		},
// 		// PO statuses
// 		sent: {
// 			variant: "outline",
// 			label: "Sent",
// 			icon: <FileText className="mr-1 h-3 w-3" />,
// 		},
// 		confirmed: {
// 			variant: "default",
// 			label: "Confirmed",
// 			icon: <CheckCircle className="mr-1 h-3 w-3" />,
// 		},
// 		in_production: {
// 			variant: "default",
// 			label: "In Production",
// 			icon: <Package className="mr-1 h-3 w-3" />,
// 		},
// 		shipped: {
// 			variant: "outline",
// 			label: "Shipped",
// 			icon: <Package className="mr-1 h-3 w-3" />,
// 		},
// 		delivered: {
// 			variant: "default",
// 			label: "Delivered",
// 			icon: <CheckCircle className="mr-1 h-3 w-3" />,
// 		},
// 		completed: {
// 			variant: "default",
// 			label: "Completed",
// 			icon: <CheckCircle className="mr-1 h-3 w-3" />,
// 		},
// 	};
// 	const cfg = config[status] || {
// 		variant: "secondary" as const,
// 		label: status,
// 		icon: <Clock className="mr-1 h-3 w-3" />,
// 	};
// 	return (
// 		<Badge variant={cfg.variant} className="text-xs">
// 			{cfg.icon}
// 			{cfg.label}
// 		</Badge>
// 	);
// };

// // ─────────────────────────────────────────────────────────────
// // 🔹 UNIFIED DETAIL MODAL
// // ─────────────────────────────────────────────────────────────

// function DetailModal({
// 	entity,
// 	type,
// 	onClose,
// 	onEdit,
// 	onDelete,
// 	onAccept,
// 	onLock,
// }: {
// 	entity: RFQ | Quotation | PurchaseOrder | null;
// 	type: "rfq" | "quotation" | "po";
// 	onClose: () => void;
// 	onEdit: (id: string) => void;
// 	onDelete: (id: string) => void;
// 	onAccept?: (id: string) => void;
// 	onLock?: (id: string) => void;
// }) {
// 	if (!entity) return null;

// 	const getTitle = () => {
// 		switch (type) {
// 			case "rfq":
// 				return (entity as RFQ).title;
// 			case "quotation":
// 				return `Quote for ${(entity as Quotation).rfq_number}`;
// 			case "po":
// 				return (entity as PurchaseOrder).po_number;
// 			default:
// 				return "Details";
// 		}
// 	};

// 	const getIcon = () => {
// 		switch (type) {
// 			case "rfq":
// 				return <FileText className="h-5 w-5" />;
// 			case "quotation":
// 				return <Handshake className="h-5 w-5" />;
// 			case "po":
// 				return <ShoppingCart className="h-5 w-5" />;
// 		}
// 	};

// 	return (
// 		<Dialog open={!!entity} onOpenChange={(open) => !open && onClose()}>
// 			<DialogContent className="sm:max-w-[650px]">
// 				<DialogHeader>
// 					<DialogTitle className="flex items-center gap-2">
// 						{getIcon()}
// 						{getTitle()}
// 						{type !== "po" && getStatusBadge((entity as any).status, type)}
// 					</DialogTitle>
// 					<DialogDescription>
// 						{type === "rfq" && "Request for Quotation details"}
// 						{type === "quotation" && "Supplier quotation details"}
// 						{type === "po" && "Purchase order details"}
// 					</DialogDescription>
// 				</DialogHeader>

// 				<div className="grid gap-4 py-4">
// 					{type === "rfq" && (
// 						<>
// 							<div className="grid grid-cols-2 gap-4">
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										RFQ Number
// 									</label>
// 									<p className="text-sm font-mono">
// 										{(entity as RFQ).rfq_number}
// 									</p>
// 								</div>
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										Buyer
// 									</label>
// 									<p className="text-sm font-medium">
// 										{(entity as RFQ).buyer_company_name}
// 									</p>
// 								</div>
// 							</div>
// 							<div>
// 								<label className="text-xs font-medium text-muted-foreground">
// 									Title
// 								</label>
// 								<p className="text-sm">{(entity as RFQ).title}</p>
// 							</div>
// 							<div>
// 								<label className="text-xs font-medium text-muted-foreground">
// 									Specifications
// 								</label>
// 								<p className="text-sm text-muted-foreground">
// 									{(entity as RFQ).specifications}
// 								</p>
// 							</div>
// 							<div className="grid grid-cols-2 gap-4">
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										Deadline
// 									</label>
// 									<p className="text-sm">
// 										{formatDate((entity as RFQ).deadline)}
// 									</p>
// 								</div>
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										Line Items
// 									</label>
// 									<p className="text-sm font-medium">
// 										{(entity as RFQ).total_items} items
// 									</p>
// 								</div>
// 							</div>
// 							<div className="pt-2 border-t">
// 								<label className="text-xs font-medium text-muted-foreground">
// 									Created On
// 								</label>
// 								<p className="text-xs text-muted-foreground">
// 									{formatDate((entity as RFQ).created_at)}
// 								</p>
// 							</div>
// 						</>
// 					)}

// 					{type === "quotation" && (
// 						<>
// 							<div className="grid grid-cols-2 gap-4">
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										Quote Number
// 									</label>
// 									<p className="text-sm font-mono">
// 										{(entity as Quotation).quotation_number}
// 									</p>
// 								</div>
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										RFQ Reference
// 									</label>
// 									<p className="text-sm">{(entity as Quotation).rfq_number}</p>
// 								</div>
// 							</div>
// 							<div>
// 								<label className="text-xs font-medium text-muted-foreground">
// 									Supplier
// 								</label>
// 								<p className="text-sm font-medium">
// 									{(entity as Quotation).supplier_company_name}
// 								</p>
// 							</div>
// 							<div className="grid grid-cols-3 gap-4">
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										Base Price
// 									</label>
// 									<p className="text-sm font-medium">
// 										{formatCurrency((entity as Quotation).base_price)}
// 									</p>
// 								</div>
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										Margin
// 									</label>
// 									<p className="text-sm font-medium">
// 										{(entity as Quotation).margin_pct}%
// 									</p>
// 								</div>
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										Final Price
// 									</label>
// 									<p className="text-sm font-bold text-primary">
// 										{formatCurrency((entity as Quotation).final_price)}
// 									</p>
// 								</div>
// 							</div>
// 							<div className="grid grid-cols-2 gap-4">
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										Lead Time
// 									</label>
// 									<p className="text-sm">
// 										{(entity as Quotation).lead_time_days} days
// 									</p>
// 								</div>
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										MOQ
// 									</label>
// 									<p className="text-sm">{(entity as Quotation).moq} units</p>
// 								</div>
// 							</div>
// 							{(entity as Quotation).locked_at && (
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										Locked At
// 									</label>
// 									<p className="text-xs text-muted-foreground">
// 										{formatDate((entity as Quotation).locked_at!)}
// 									</p>
// 								</div>
// 							)}
// 							<div className="pt-2 border-t">
// 								<label className="text-xs font-medium text-muted-foreground">
// 									Submitted On
// 								</label>
// 								<p className="text-xs text-muted-foreground">
// 									{formatDate((entity as Quotation).submitted_at)}
// 								</p>
// 							</div>
// 						</>
// 					)}

// 					{type === "po" && (
// 						<>
// 							<div className="grid grid-cols-2 gap-4">
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										PO Number
// 									</label>
// 									<p className="text-sm font-mono">
// 										{(entity as PurchaseOrder).po_number}
// 									</p>
// 								</div>
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										Status
// 									</label>
// 									{getStatusBadge((entity as PurchaseOrder).status, "po")}
// 								</div>
// 							</div>
// 							<div className="grid grid-cols-2 gap-4">
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										Buyer
// 									</label>
// 									<p className="text-sm font-medium">
// 										{(entity as PurchaseOrder).buyer_company_name}
// 									</p>
// 								</div>
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										Supplier
// 									</label>
// 									<p className="text-sm font-medium">
// 										{(entity as PurchaseOrder).supplier_company_name}
// 									</p>
// 								</div>
// 							</div>
// 							<div className="grid grid-cols-2 gap-4">
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										Total Amount
// 									</label>
// 									<p className="text-lg font-bold text-primary">
// 										{formatCurrency((entity as PurchaseOrder).total_amount)}
// 									</p>
// 								</div>
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										Incoterms
// 									</label>
// 									<p className="text-sm">
// 										{(entity as PurchaseOrder).incoterms}
// 									</p>
// 								</div>
// 							</div>
// 							{(entity as PurchaseOrder).delivery_date && (
// 								<div>
// 									<label className="text-xs font-medium text-muted-foreground">
// 										Expected Delivery
// 									</label>
// 									<p className="text-sm">
// 										{formatDate((entity as PurchaseOrder).delivery_date!)}
// 									</p>
// 								</div>
// 							)}
// 							<div className="pt-2 border-t">
// 								<label className="text-xs font-medium text-muted-foreground">
// 									Order Created
// 								</label>
// 								<p className="text-xs text-muted-foreground">
// 									{formatDate((entity as PurchaseOrder).created_at)}
// 								</p>
// 							</div>
// 						</>
// 					)}
// 				</div>

// 				<DialogFooter className="gap-2 sm:gap-0">
// 					<Button variant="outline" onClick={onClose}>
// 						Close
// 					</Button>
// 					{type === "rfq" && (entity as RFQ).status === "open" && (
// 						<Button
// 							variant="secondary"
// 							onClick={() => onEdit((entity as RFQ).id)}
// 						>
// 							<Pencil className="mr-2 h-4 w-4" /> Edit RFQ
// 						</Button>
// 					)}
// 					{type === "quotation" &&
// 						(entity as Quotation).status === "pending" && (
// 							<>
// 								<Button
// 									variant="secondary"
// 									onClick={() => onLock?.((entity as Quotation).id)}
// 								>
// 									<CheckCircle className="mr-2 h-4 w-4" /> Lock Quote
// 								</Button>
// 								<Button
// 									variant="default"
// 									onClick={() => onAccept?.((entity as Quotation).id)}
// 								>
// 									<Handshake className="mr-2 h-4 w-4" /> Accept
// 								</Button>
// 							</>
// 						)}
// 					{type === "po" && (entity as PurchaseOrder).status === "draft" && (
// 						<Button
// 							variant="default"
// 							onClick={() => onEdit((entity as PurchaseOrder).id)}
// 						>
// 							<Pencil className="mr-2 h-4 w-4" /> Confirm PO
// 						</Button>
// 					)}
// 					<Button variant="destructive" onClick={() => onDelete(entity.id)}>
// 						<Trash2 className="mr-2 h-4 w-4" /> Delete
// 					</Button>
// 				</DialogFooter>
// 			</DialogContent>
// 		</Dialog>
// 	);
// }

// // ─────────────────────────────────────────────────────────────
// // 🔹 REUSABLE DATA TABLE COMPONENT
// // ─────────────────────────────────────────────────────────────

// function DataTable({
// 	data,
// 	type,
// 	sortConfig,
// 	handleSort,
// 	renderSortIcon,
// 	handleView,
// }: {
// 	data: any[];
// 	type: "rfq" | "quotation" | "po";
// 	sortConfig: { key: string; direction: "asc" | "desc" } | null;
// 	handleSort: (key: string) => void;
// 	renderSortIcon: (key: string) => React.ReactNode;
// 	handleView: (entity: any) => void;
// }) {
// 	const getColumns = () => {
// 		switch (type) {
// 			case "rfq":
// 				return [
// 					{ key: "rfq_number", label: "RFQ #", sortable: true },
// 					{ key: "title", label: "Title", sortable: false },
// 					{ key: "buyer_company_name", label: "Buyer", sortable: true },
// 					{ key: "deadline", label: "Deadline", sortable: true },
// 					{ key: "status", label: "Status", sortable: true },
// 					{ key: "actions", label: "Actions", sortable: false },
// 				];
// 			case "quotation":
// 				return [
// 					{ key: "quotation_number", label: "Quote #", sortable: true },
// 					{ key: "rfq_number", label: "RFQ Ref", sortable: false },
// 					{ key: "supplier_company_name", label: "Supplier", sortable: true },
// 					{ key: "final_price", label: "Final Price", sortable: true },
// 					{ key: "status", label: "Status", sortable: true },
// 					{ key: "actions", label: "Actions", sortable: false },
// 				];
// 			case "po":
// 				return [
// 					{ key: "po_number", label: "PO #", sortable: true },
// 					{ key: "buyer_company_name", label: "Buyer", sortable: true },
// 					{ key: "supplier_company_name", label: "Supplier", sortable: true },
// 					{ key: "total_amount", label: "Amount", sortable: true },
// 					{ key: "status", label: "Status", sortable: true },
// 					{ key: "actions", label: "Actions", sortable: false },
// 				];
// 			default:
// 				return [];
// 		}
// 	};

// 	const columns = getColumns();

// 	return (
// 		<Card>
// 			<CardHeader className="pb-3">
// 				<CardTitle className="capitalize">
// 					{type === "po" ? "Purchase Orders" : type + "s"}
// 				</CardTitle>
// 				<CardDescription>{data.length} records shown</CardDescription>
// 			</CardHeader>
// 			<CardContent>
// 				<div className="rounded-md border">
// 					<Table>
// 						<TableHeader>
// 							<TableRow>
// 								{columns.map((col) => (
// 									<TableHead
// 										key={col.key}
// 										className={col.sortable ? "cursor-pointer select-none" : ""}
// 										onClick={() => col.sortable && handleSort(col.key)}
// 									>
// 										<div
// 											className={`flex items-center ${col.key.includes("price") || col.key.includes("amount") ? "justify-end" : ""}`}
// 										>
// 											{col.label}
// 											{col.sortable && renderSortIcon(col.key)}
// 										</div>
// 									</TableHead>
// 								))}
// 							</TableRow>
// 						</TableHeader>
// 						<TableBody>
// 							{data.length > 0 ? (
// 								data.map((item) => (
// 									<TableRow
// 										key={item.id}
// 										className="cursor-pointer hover:bg-muted/50"
// 										onClick={() => handleView(item)}
// 									>
// 										{type === "rfq" && (
// 											<>
// 												<TableCell className="font-mono text-sm">
// 													{item.rfq_number}
// 												</TableCell>
// 												<TableCell className="max-w-[200px] truncate">
// 													{item.title}
// 												</TableCell>
// 												<TableCell className="text-muted-foreground">
// 													{item.buyer_company_name}
// 												</TableCell>
// 												<TableCell>{formatDate(item.deadline)}</TableCell>
// 												<TableCell>
// 													{getStatusBadge(item.status, "rfq")}
// 												</TableCell>
// 											</>
// 										)}
// 										{type === "quotation" && (
// 											<>
// 												<TableCell className="font-mono text-sm">
// 													{item.quotation_number}
// 												</TableCell>
// 												<TableCell className="text-muted-foreground">
// 													{item.rfq_number}
// 												</TableCell>
// 												<TableCell className="max-w-[200px] truncate">
// 													{item.supplier_company_name}
// 												</TableCell>
// 												<TableCell className="text-right font-medium">
// 													{formatCurrency(item.final_price)}
// 												</TableCell>
// 												<TableCell>
// 													{getStatusBadge(item.status, "quotation")}
// 												</TableCell>
// 											</>
// 										)}
// 										{type === "po" && (
// 											<>
// 												<TableCell className="font-mono text-sm">
// 													{item.po_number}
// 												</TableCell>
// 												<TableCell className="max-w-[150px] truncate">
// 													{item.buyer_company_name}
// 												</TableCell>
// 												<TableCell className="max-w-[150px] truncate">
// 													{item.supplier_company_name}
// 												</TableCell>
// 												<TableCell className="text-right font-medium">
// 													{formatCurrency(item.total_amount)}
// 												</TableCell>
// 												<TableCell>
// 													{getStatusBadge(item.status, "po")}
// 												</TableCell>
// 											</>
// 										)}
// 										<TableCell className="text-right">
// 											<DropdownMenu>
// 												<DropdownMenuTrigger
// 													asChild
// 													onClick={(e) => e.stopPropagation()}
// 												>
// 													<Button
// 														variant="ghost"
// 														size="icon"
// 														className="h-8 w-8"
// 													>
// 														<MoreHorizontal className="h-4 w-4" />
// 													</Button>
// 												</DropdownMenuTrigger>
// 												<DropdownMenuContent align="end">
// 													<DropdownMenuItem
// 														onClick={(e) => {
// 															e.stopPropagation();
// 															handleView(item);
// 														}}
// 													>
// 														<Eye className="mr-2 h-4 w-4" /> View Details
// 													</DropdownMenuItem>
// 													<DropdownMenuItem
// 														onClick={(e) => {
// 															e.stopPropagation(); /* handleEdit */
// 														}}
// 													>
// 														<Pencil className="mr-2 h-4 w-4" /> Edit
// 													</DropdownMenuItem>
// 													<DropdownMenuSeparator />
// 													<DropdownMenuItem
// 														variant="destructive"
// 														onClick={(e) => {
// 															e.stopPropagation(); /* handleDelete */
// 														}}
// 													>
// 														<Trash2 className="mr-2 h-4 w-4" /> Delete
// 													</DropdownMenuItem>
// 												</DropdownMenuContent>
// 											</DropdownMenu>
// 										</TableCell>
// 									</TableRow>
// 								))
// 							) : (
// 								<TableRow>
// 									<TableCell
// 										colSpan={columns.length}
// 										className="h-24 text-center text-muted-foreground"
// 									>
// 										No {type === "po" ? "purchase orders" : type + "s"} found
// 										matching your filters.
// 									</TableCell>
// 								</TableRow>
// 							)}
// 						</TableBody>
// 					</Table>
// 				</div>
// 			</CardContent>
// 		</Card>
// 	);
// }

// // ─────────────────────────────────────────────────────────────
// // 🔹 MAIN PAGE COMPONENT
// // ─────────────────────────────────────────────────────────────

// export default function TradeDocumentsPage() {
// 	const [activeTab, setActiveTab] = useState<"rfqs" | "quotations" | "po">(
// 		"rfqs",
// 	);

// 	// Separate states for independent filtering/sorting per tab
// 	const [rfqs, setRfqs] = useState<RFQ[]>(MOCK_RFQS);
// 	const [quotations, setQuotations] = useState<Quotation[]>(MOCK_QUOTATIONS);
// 	const [purchaseOrders, setPurchaseOrders] =
// 		useState<PurchaseOrder[]>(MOCK_PURCHASE_ORDERS);

// 	const [searchQuery, setSearchQuery] = useState("");
// 	const [filterStatus, setFilterStatus] = useState<string>("all");
// 	const [sortConfig, setSortConfig] = useState<{
// 		key: string;
// 		direction: "asc" | "desc";
// 	} | null>(null);
// 	const [selectedEntity, setSelectedEntity] = useState<
// 		RFQ | Quotation | PurchaseOrder | null
// 	>(null);

// 	// Get current data based on active tab
// 	const currentData = useMemo(() => {
// 		switch (activeTab) {
// 			case "rfqs":
// 				return rfqs;
// 			case "quotations":
// 				return quotations;
// 			case "po":
// 				return purchaseOrders;
// 			default:
// 				return [];
// 		}
// 	}, [activeTab, rfqs, quotations, purchaseOrders]);

// 	const setCurrentData = useMemo(() => {
// 		switch (activeTab) {
// 			case "rfqs":
// 				return setRfqs;
// 			case "quotations":
// 				return setQuotations;
// 			case "po":
// 				return setPurchaseOrders;
// 			default:
// 				return () => {};
// 		}
// 	}, [activeTab]);

// 	// 🔹 Filter & Sort Logic
// 	const filteredAndSortedData = useMemo(() => {
// 		let result = [...currentData];

// 		if (searchQuery) {
// 			const query = searchQuery.toLowerCase();
// 			result = result.filter(
// 				(item: any) =>
// 					item.rfq_number?.toLowerCase().includes(query) ||
// 					item.quotation_number?.toLowerCase().includes(query) ||
// 					item.po_number?.toLowerCase().includes(query) ||
// 					item.title?.toLowerCase().includes(query) ||
// 					item.buyer_company_name?.toLowerCase().includes(query) ||
// 					item.supplier_company_name?.toLowerCase().includes(query),
// 			);
// 		}

// 		if (filterStatus !== "all") {
// 			result = result.filter((item: any) => item.status === filterStatus);
// 		}

// 		if (sortConfig) {
// 			result.sort((a: any, b: any) => {
// 				const aVal = a[sortConfig.key];
// 				const bVal = b[sortConfig.key];
// 				if (aVal == null) return 1;
// 				if (bVal == null) return -1;
// 				if (typeof aVal === "string") {
// 					return sortConfig.direction === "asc"
// 						? aVal.localeCompare(bVal)
// 						: bVal.localeCompare(aVal);
// 				}
// 				if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
// 				if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
// 				return 0;
// 			});
// 		}

// 		return result;
// 	}, [currentData, searchQuery, filterStatus, sortConfig]);

// 	// 🔹 Handlers
// 	const handleSort = (key: string) => {
// 		setSortConfig((prev) => {
// 			if (prev?.key === key && prev.direction === "asc")
// 				return { key, direction: "desc" };
// 			return { key, direction: "asc" };
// 		});
// 	};

// 	const handleView = (entity: RFQ | Quotation | PurchaseOrder) =>
// 		setSelectedEntity(entity);

// 	const handleEdit = (id: string) => {
// 		toast.info(`Edit ${activeTab}: ${id}`, {
// 			description: "Navigate to edit form (demo)",
// 		});
// 		setSelectedEntity(null);
// 	};

// 	const handleDelete = (id: string) => {
// 		toast.loading(`Deleting record...`, { id: "delete-entity" });
// 		setTimeout(() => {
// 			setCurrentData((prev: any) => prev.filter((item: any) => item.id !== id));
// 			toast.success("Record deleted", { id: "delete-entity" });
// 			setSelectedEntity(null);
// 		}, 600);
// 	};

// 	const handleAccept = (id: string) => {
// 		toast.success("Quotation accepted & converted to PO", {
// 			id: "accept-quote",
// 		});
// 		// In real app: call API to convert quotation to PO
// 		setSelectedEntity(null);
// 	};

// 	const handleLock = (id: string) => {
// 		toast.success("Quotation locked", { id: "lock-quote" });
// 		// In real app: call API to lock quotation
// 		setSelectedEntity(null);
// 	};

// 	const handleAdd = () => {
// 		const target =
// 			activeTab === "rfqs"
// 				? "RFQ"
// 				: activeTab === "quotations"
// 					? "quotation"
// 					: "purchase order";
// 		toast.info(`Navigate to /dashboard/${activeTab}/new`, {
// 			description: `Add new ${target} form (demo)`,
// 		});
// 	};

// 	const renderSortIcon = (key: string) => {
// 		if (sortConfig?.key !== key)
// 			return <ArrowDown className="ml-1 h-3 w-3 opacity-50" />;
// 		return sortConfig.direction === "asc" ? (
// 			<ArrowUp className="ml-1 h-3 w-3" />
// 		) : (
// 			<ArrowDown className="ml-1 h-3 w-3" />
// 		);
// 	};

// 	// Reset filters when switching tabs
// 	const handleTabChange = (value: string) => {
// 		setActiveTab(value as "rfqs" | "quotations" | "po");
// 		setSearchQuery("");
// 		setFilterStatus("all");
// 		setSortConfig(null);
// 	};

// 	// Get available status filters per tab
// 	const getStatusFilters = () => {
// 		switch (activeTab) {
// 			case "rfqs":
// 				return [
// 					{ value: "all", label: "All RFQs" },
// 					{ value: "draft", label: "Draft" },
// 					{ value: "open", label: "Open" },
// 					{ value: "closed", label: "Closed" },
// 					{ value: "converted", label: "Converted" },
// 				];
// 			case "quotations":
// 				return [
// 					{ value: "all", label: "All Quotes" },
// 					{ value: "pending", label: "Pending" },
// 					{ value: "reviewed", label: "Reviewed" },
// 					{ value: "locked", label: "Locked" },
// 					{ value: "accepted", label: "Accepted" },
// 				];
// 			case "po":
// 				return [
// 					{ value: "all", label: "All Orders" },
// 					{ value: "draft", label: "Draft" },
// 					{ value: "confirmed", label: "Confirmed" },
// 					{ value: "in_production", label: "In Production" },
// 					{ value: "shipped", label: "Shipped" },
// 					{ value: "delivered", label: "Delivered" },
// 				];
// 			default:
// 				return [];
// 		}
// 	};

// 	return (
// 		<SidebarProvider
// 			style={
// 				{
// 					"--sidebar-width": "calc(var(--spacing) * 72)",
// 					"--header-height": "calc(var(--spacing) * 12)",
// 				} as React.CSSProperties
// 			}
// 		>
// 			<AppSidebar variant="inset" items={SUPPLIER_MENU} userRole="supplier" />
// 			<SidebarInset>
// 				<SiteHeader />
// 				<div className="flex flex-1 flex-col">
// 					<div className="@container/main flex flex-1 flex-col gap-2">
// 						<div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
// 							{/* Header */}
// 							<div className="flex flex-col gap-4 px-4 lg:px-6">
// 								<div className="flex items-center justify-between">
// 									<div>
// 										<h1 className="text-2xl font-bold tracking-tight">
// 											Trade Documents
// 										</h1>
// 										<p className="text-muted-foreground">
// 											Manage RFQs, quotations, and purchase orders
// 										</p>
// 									</div>
// 									<Button onClick={handleAdd}>
// 										<Plus className="mr-2 h-4 w-4" />
// 										Add{" "}
// 										{activeTab === "rfqs"
// 											? "RFQ"
// 											: activeTab === "quotations"
// 												? "Quotation"
// 												: "Purchase Order"}
// 									</Button>
// 								</div>

// 								{/* Tabs Toggle */}
// 								<Tabs
// 									value={activeTab}
// 									onValueChange={handleTabChange}
// 									className="w-full"
// 								>
// 									<TabsList className="grid w-full grid-cols-3 md:w-[500px]">
// 										<TabsTrigger value="rfqs" className="gap-2">
// 											<FileText className="h-4 w-4" /> RFQs
// 										</TabsTrigger>
// 										<TabsTrigger value="quotations" className="gap-2">
// 											<Handshake className="h-4 w-4" /> Quotations
// 										</TabsTrigger>
// 										<TabsTrigger value="po" className="gap-2">
// 											<ShoppingCart className="h-4 w-4" /> Purchase Orders
// 										</TabsTrigger>
// 									</TabsList>

// 									{/* Shared Search & Filters */}
// 									<div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
// 										<div className="relative flex-1">
// 											<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
// 											<Input
// 												placeholder={`Search ${activeTab === "rfqs" ? "RFQs" : activeTab === "quotations" ? "quotations" : "orders"}...`}
// 												className="pl-9"
// 												value={searchQuery}
// 												onChange={(e) => setSearchQuery(e.target.value)}
// 											/>
// 										</div>
// 										<div className="flex items-center gap-2">
// 											<Filter className="h-4 w-4 text-muted-foreground" />
// 											<Select
// 												value={filterStatus}
// 												onValueChange={setFilterStatus}
// 											>
// 												<SelectTrigger className="w-[160px]">
// 													<SelectValue placeholder="Filter by status" />
// 												</SelectTrigger>
// 												<SelectContent>
// 													{getStatusFilters().map((opt) => (
// 														<SelectItem key={opt.value} value={opt.value}>
// 															{opt.label}
// 														</SelectItem>
// 													))}
// 												</SelectContent>
// 											</Select>
// 										</div>
// 									</div>

// 									{/* RFQs Table */}
// 									<TabsContent value="rfqs" className="mt-0">
// 										<DataTable
// 											data={filteredAndSortedData as RFQ[]}
// 											type="rfq"
// 											sortConfig={sortConfig}
// 											handleSort={handleSort}
// 											renderSortIcon={renderSortIcon}
// 											handleView={handleView}
// 										/>
// 									</TabsContent>

// 									{/* Quotations Table */}
// 									<TabsContent value="quotations" className="mt-0">
// 										<DataTable
// 											data={filteredAndSortedData as Quotation[]}
// 											type="quotation"
// 											sortConfig={sortConfig}
// 											handleSort={handleSort}
// 											renderSortIcon={renderSortIcon}
// 											handleView={handleView}
// 										/>
// 									</TabsContent>

// 									{/* Purchase Orders Table */}
// 									<TabsContent value="po" className="mt-0">
// 										<DataTable
// 											data={filteredAndSortedData as PurchaseOrder[]}
// 											type="po"
// 											sortConfig={sortConfig}
// 											handleSort={handleSort}
// 											renderSortIcon={renderSortIcon}
// 											handleView={handleView}
// 										/>
// 									</TabsContent>
// 								</Tabs>
// 							</div>

// 							{/* Demo Info */}
// 							<div className="px-4 lg:px-6">
// 								<Card className="bg-muted/30 border-dashed">
// 									<CardContent className="py-3">
// 										<p className="text-xs text-muted-foreground">
// 											💡 <strong>Demo Mode:</strong> Toggle between RFQs,
// 											Quotations, and Purchase Orders. Click any row to view
// 											details. Replace mock data with Go API fetches when ready.
// 										</p>
// 									</CardContent>
// 								</Card>
// 							</div>
// 						</div>
// 					</div>
// 				</div>
// 			</SidebarInset>

// 			{/* Unified Detail Modal */}
// 			<DetailModal
// 				entity={selectedEntity}
// 				type={activeTab}
// 				onClose={() => setSelectedEntity(null)}
// 				onEdit={handleEdit}
// 				onDelete={handleDelete}
// 				onAccept={activeTab === "quotations" ? handleAccept : undefined}
// 				onLock={activeTab === "quotations" ? handleLock : undefined}
// 			/>
// 		</SidebarProvider>
// 	);
// }

// app/supplier/trade-documents/page.tsx
"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import {
	Eye,
	Pencil,
	Trash2,
	Search,
	Filter,
	ArrowUp,
	ArrowDown,
	MoreHorizontal,
	CheckCircle,
	Clock,
	Plus,
	FileText,
	Handshake,
	ShoppingCart,
	Calendar,
	CurrencyDollar,
	Package,
	Loader2,
	RefreshCw,
} from "lucide-react";

import { AppSidebar, type SidebarNavItem } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// 🔹 Import hooks
import {
	useRFQs,
	useQuotations,
	usePurchaseOrders,
	useUpdateRFQ,
	useDeleteRFQ,
	useLockQuotation,
	useAcceptQuotation,
	useDeleteQuotation,
	useUpdatePurchaseOrder,
	useDeletePurchaseOrder,
	type RFQ,
	type Quotation,
	type PurchaseOrder,
} from "@/hooks/use-trade-documents";

// ─────────────────────────────────────────────────────────────
// 🔹 SIDEBAR MENU
// ─────────────────────────────────────────────────────────────

const SUPPLIER_MENU: SidebarNavItem[] = [
	{ title: "Dashboard", url: "/dashboard", icon: "layout-dashboard" },
	{
		title: "RFQs",
		url: "/dashboard/suppliers/rfqs",
		icon: "file-text",
		active: true,
	},
	{
		title: "Quotations",
		url: "/dashboard/suppliers/quotations",
		icon: "handshake",
	},
	{
		title: "Orders",
		url: "/dashboard/suppliers/orders",
		icon: "shopping-cart",
	},
	{ title: "Users", url: "/dashboard/network", icon: "users" },
	{ title: "Settings", url: "/dashboard/suppliers/settings", icon: "settings" },
];

// ─────────────────────────────────────────────────────────────
// 🔹 HELPER FUNCTIONS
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

const getStatusBadge = (status: string, type: "rfq" | "quotation" | "po") => {
	const config: Record<
		string,
		{
			variant: "default" | "secondary" | "destructive" | "outline";
			label: string;
			icon: React.ReactNode;
		}
	> = {
		// RFQ statuses
		draft: {
			variant: "secondary",
			label: "Draft",
			icon: <Clock className="mr-1 h-3 w-3" />,
		},
		open: {
			variant: "default",
			label: "Open",
			icon: <CheckCircle className="mr-1 h-3 w-3" />,
		},
		closed: {
			variant: "outline",
			label: "Closed",
			icon: <Clock className="mr-1 h-3 w-3" />,
		},
		converted: {
			variant: "default",
			label: "Converted",
			icon: <CheckCircle className="mr-1 h-3 w-3" />,
		},
		cancelled: {
			variant: "destructive",
			label: "Cancelled",
			icon: <Trash2 className="mr-1 h-3 w-3" />,
		},
		// Quotation statuses
		pending: {
			variant: "secondary",
			label: "Pending",
			icon: <Clock className="mr-1 h-3 w-3" />,
		},
		reviewed: {
			variant: "outline",
			label: "Reviewed",
			icon: <Eye className="mr-1 h-3 w-3" />,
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
			icon: <Trash2 className="mr-1 h-3 w-3" />,
		},
		// PO statuses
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
	};
	const cfg = config[status] || {
		variant: "secondary" as const,
		label: status,
		icon: <Clock className="mr-1 h-3 w-3" />,
	};
	return (
		<Badge variant={cfg.variant} className="text-xs">
			{cfg.icon}
			{cfg.label}
		</Badge>
	);
};

// ─────────────────────────────────────────────────────────────
// 🔹 UNIFIED DETAIL MODAL (unchanged UI, just typed)
// ─────────────────────────────────────────────────────────────

function DetailModal({
	entity,
	type,
	onClose,
	onEdit,
	onDelete,
	onAccept,
	onLock,
}: {
	entity: RFQ | Quotation | PurchaseOrder | null;
	type: "rfq" | "quotation" | "po";
	onClose: () => void;
	onEdit: (id: number) => void;
	onDelete: (id: number) => void;
	onAccept?: (id: number) => void;
	onLock?: (id: number) => void;
}) {
	if (!entity) return null;

	const getTitle = () => {
		switch (type) {
			case "rfq":
				return (entity as RFQ).title;
			case "quotation":
				return `Quote for ${(entity as Quotation).rfq_number}`;
			case "po":
				return (entity as PurchaseOrder).po_number;
			default:
				return "Details";
		}
	};

	const getIcon = () => {
		switch (type) {
			case "rfq":
				return <FileText className="h-5 w-5" />;
			case "quotation":
				return <Handshake className="h-5 w-5" />;
			case "po":
				return <ShoppingCart className="h-5 w-5" />;
		}
	};

	return (
		<Dialog open={!!entity} onOpenChange={(open) => !open && onClose()}>
			<DialogContent className="sm:max-w-[650px]">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						{getIcon()}
						{getTitle()}
						{type !== "po" && getStatusBadge((entity as any).status, type)}
					</DialogTitle>
					<DialogDescription>
						{type === "rfq" && "Request for Quotation details"}
						{type === "quotation" && "Supplier quotation details"}
						{type === "po" && "Purchase order details"}
					</DialogDescription>
				</DialogHeader>

				<div className="grid gap-4 py-4">
					{type === "rfq" && (
						<>
							<div className="grid grid-cols-2 gap-4">
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										RFQ Number
									</label>
									<p className="text-sm font-mono">
										{(entity as RFQ).rfq_number}
									</p>
								</div>
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Buyer
									</label>
									<p className="text-sm font-medium">
										{(entity as RFQ).buyer_company_name}
									</p>
								</div>
							</div>
							<div>
								<label className="text-xs font-medium text-muted-foreground">
									Title
								</label>
								<p className="text-sm">{(entity as RFQ).title}</p>
							</div>
							<div>
								<label className="text-xs font-medium text-muted-foreground">
									Specifications
								</label>
								<p className="text-sm text-muted-foreground">
									{(entity as RFQ).specifications}
								</p>
							</div>
							<div className="grid grid-cols-2 gap-4">
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Deadline
									</label>
									<p className="text-sm">
										{formatDate((entity as RFQ).deadline)}
									</p>
								</div>
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Line Items
									</label>
									<p className="text-sm font-medium">
										{(entity as RFQ).total_items} items
									</p>
								</div>
							</div>
							<div className="pt-2 border-t">
								<label className="text-xs font-medium text-muted-foreground">
									Created On
								</label>
								<p className="text-xs text-muted-foreground">
									{formatDate((entity as RFQ).created_at)}
								</p>
							</div>
						</>
					)}

					{type === "quotation" && (
						<>
							<div className="grid grid-cols-2 gap-4">
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Quote Number
									</label>
									<p className="text-sm font-mono">
										{(entity as Quotation).quotation_number}
									</p>
								</div>
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										RFQ Reference
									</label>
									<p className="text-sm">{(entity as Quotation).rfq_number}</p>
								</div>
							</div>
							<div>
								<label className="text-xs font-medium text-muted-foreground">
									Supplier
								</label>
								<p className="text-sm font-medium">
									{(entity as Quotation).supplier_company_name}
								</p>
							</div>
							<div className="grid grid-cols-3 gap-4">
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Base Price
									</label>
									<p className="text-sm font-medium">
										{formatCurrency((entity as Quotation).base_price)}
									</p>
								</div>
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Margin
									</label>
									<p className="text-sm font-medium">
										{(entity as Quotation).margin_pct}%
									</p>
								</div>
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Final Price
									</label>
									<p className="text-sm font-bold text-primary">
										{formatCurrency((entity as Quotation).final_price)}
									</p>
								</div>
							</div>
							<div className="grid grid-cols-2 gap-4">
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Lead Time
									</label>
									<p className="text-sm">
										{(entity as Quotation).lead_time_days} days
									</p>
								</div>
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										MOQ
									</label>
									<p className="text-sm">{(entity as Quotation).moq} units</p>
								</div>
							</div>
							{(entity as Quotation).locked_at && (
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Locked At
									</label>
									<p className="text-xs text-muted-foreground">
										{formatDate((entity as Quotation).locked_at!)}
									</p>
								</div>
							)}
							<div className="pt-2 border-t">
								<label className="text-xs font-medium text-muted-foreground">
									Submitted On
								</label>
								<p className="text-xs text-muted-foreground">
									{formatDate((entity as Quotation).submitted_at)}
								</p>
							</div>
						</>
					)}

					{type === "po" && (
						<>
							<div className="grid grid-cols-2 gap-4">
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										PO Number
									</label>
									<p className="text-sm font-mono">
										{(entity as PurchaseOrder).po_number}
									</p>
								</div>
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Status
									</label>
									{getStatusBadge((entity as PurchaseOrder).status, "po")}
								</div>
							</div>
							<div className="grid grid-cols-2 gap-4">
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Buyer
									</label>
									<p className="text-sm font-medium">
										{(entity as PurchaseOrder).buyer_company_name}
									</p>
								</div>
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Supplier
									</label>
									<p className="text-sm font-medium">
										{(entity as PurchaseOrder).supplier_company_name}
									</p>
								</div>
							</div>
							<div className="grid grid-cols-2 gap-4">
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Total Amount
									</label>
									<p className="text-lg font-bold text-primary">
										{formatCurrency((entity as PurchaseOrder).total_amount)}
									</p>
								</div>
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Incoterms
									</label>
									<p className="text-sm">
										{(entity as PurchaseOrder).incoterms}
									</p>
								</div>
							</div>
							{(entity as PurchaseOrder).delivery_date && (
								<div>
									<label className="text-xs font-medium text-muted-foreground">
										Expected Delivery
									</label>
									<p className="text-sm">
										{formatDate((entity as PurchaseOrder).delivery_date!)}
									</p>
								</div>
							)}
							<div className="pt-2 border-t">
								<label className="text-xs font-medium text-muted-foreground">
									Order Created
								</label>
								<p className="text-xs text-muted-foreground">
									{formatDate((entity as PurchaseOrder).created_at)}
								</p>
							</div>
						</>
					)}
				</div>

				<DialogFooter className="gap-2 sm:gap-0">
					<Button variant="outline" onClick={onClose}>
						Close
					</Button>
					{type === "rfq" && (entity as RFQ).status === "open" && (
						<Button
							variant="secondary"
							onClick={() => onEdit((entity as RFQ).id)}
						>
							<Pencil className="mr-2 h-4 w-4" /> Edit RFQ
						</Button>
					)}
					{type === "quotation" &&
						(entity as Quotation).status === "pending" && (
							<>
								<Button
									variant="secondary"
									onClick={() => onLock?.((entity as Quotation).id)}
								>
									<CheckCircle className="mr-2 h-4 w-4" /> Lock Quote
								</Button>
								<Button
									variant="default"
									onClick={() => onAccept?.((entity as Quotation).id)}
								>
									<Handshake className="mr-2 h-4 w-4" /> Accept
								</Button>
							</>
						)}
					{type === "po" && (entity as PurchaseOrder).status === "draft" && (
						<Button
							variant="default"
							onClick={() => onEdit((entity as PurchaseOrder).id)}
						>
							<Pencil className="mr-2 h-4 w-4" /> Confirm PO
						</Button>
					)}
					<Button variant="destructive" onClick={() => onDelete(entity.id)}>
						<Trash2 className="mr-2 h-4 w-4" /> Delete
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

// ─────────────────────────────────────────────────────────────
// 🔹 REUSABLE DATA TABLE COMPONENT (unchanged UI, typed)
// ─────────────────────────────────────────────────────────────

function DataTable<T extends { id: number; status: string }>({
	data,
	type,
	sortConfig,
	handleSort,
	renderSortIcon,
	handleView,
	isLoading,
}: {
	data: T[];
	type: "rfq" | "quotation" | "po";
	sortConfig: { key: string; direction: "asc" | "desc" } | null;
	handleSort: (key: string) => void;
	renderSortIcon: (key: string) => React.ReactNode;
	handleView: (entity: T) => void;
	isLoading: boolean;
}) {
	const getColumns = () => {
		switch (type) {
			case "rfq":
				return [
					{ key: "rfq_number", label: "RFQ #", sortable: true },
					{ key: "title", label: "Title", sortable: false },
					{ key: "buyer_company_name", label: "Buyer", sortable: true },
					{ key: "deadline", label: "Deadline", sortable: true },
					{ key: "status", label: "Status", sortable: true },
					{ key: "actions", label: "Actions", sortable: false },
				];
			case "quotation":
				return [
					{ key: "quotation_number", label: "Quote #", sortable: true },
					{ key: "rfq_number", label: "RFQ Ref", sortable: false },
					{ key: "supplier_company_name", label: "Supplier", sortable: true },
					{ key: "final_price", label: "Final Price", sortable: true },
					{ key: "status", label: "Status", sortable: true },
					{ key: "actions", label: "Actions", sortable: false },
				];
			case "po":
				return [
					{ key: "po_number", label: "PO #", sortable: true },
					{ key: "buyer_company_name", label: "Buyer", sortable: true },
					{ key: "supplier_company_name", label: "Supplier", sortable: true },
					{ key: "total_amount", label: "Amount", sortable: true },
					{ key: "status", label: "Status", sortable: true },
					{ key: "actions", label: "Actions", sortable: false },
				];
			default:
				return [];
		}
	};

	const columns = getColumns();

	if (isLoading) {
		return (
			<Card>
				<CardContent className="py-12 flex justify-center">
					<Loader2 className="h-8 w-8 animate-spin text-primary" />
				</CardContent>
			</Card>
		);
	}

	return (
		<Card>
			<CardHeader className="pb-3">
				<CardTitle className="capitalize">
					{type === "po" ? "Purchase Orders" : type + "s"}
				</CardTitle>
				<CardDescription>{data.length} records shown</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="rounded-md border">
					<Table>
						<TableHeader>
							<TableRow>
								{columns.map((col) => (
									<TableHead
										key={col.key}
										className={col.sortable ? "cursor-pointer select-none" : ""}
										onClick={() => col.sortable && handleSort(col.key)}
									>
										<div
											className={`flex items-center ${
												col.key.includes("price") || col.key.includes("amount")
													? "justify-end"
													: ""
											}`}
										>
											{col.label}
											{col.sortable && renderSortIcon(col.key)}
										</div>
									</TableHead>
								))}
							</TableRow>
						</TableHeader>
						<TableBody>
							{data.length > 0 ? (
								data.map((item: any) => (
									<TableRow
										key={item.id}
										className="cursor-pointer hover:bg-muted/50"
										onClick={() => handleView(item)}
									>
										{type === "rfq" && (
											<>
												<TableCell className="font-mono text-sm">
													{item.rfq_number}
												</TableCell>
												<TableCell className="max-w-[200px] truncate">
													{item.title}
												</TableCell>
												<TableCell className="text-muted-foreground">
													{item.buyer_company_name}
												</TableCell>
												<TableCell>{formatDate(item.deadline)}</TableCell>
												<TableCell>
													{getStatusBadge(item.status, "rfq")}
												</TableCell>
											</>
										)}
										{type === "quotation" && (
											<>
												<TableCell className="font-mono text-sm">
													{item.quotation_number}
												</TableCell>
												<TableCell className="text-muted-foreground">
													{item.rfq_number}
												</TableCell>
												<TableCell className="max-w-[200px] truncate">
													{item.supplier_company_name}
												</TableCell>
												<TableCell className="text-right font-medium">
													{formatCurrency(item.final_price)}
												</TableCell>
												<TableCell>
													{getStatusBadge(item.status, "quotation")}
												</TableCell>
											</>
										)}
										{type === "po" && (
											<>
												<TableCell className="font-mono text-sm">
													{item.po_number}
												</TableCell>
												<TableCell className="max-w-[150px] truncate">
													{item.buyer_company_name}
												</TableCell>
												<TableCell className="max-w-[150px] truncate">
													{item.supplier_company_name}
												</TableCell>
												<TableCell className="text-right font-medium">
													{formatCurrency(item.total_amount)}
												</TableCell>
												<TableCell>
													{getStatusBadge(item.status, "po")}
												</TableCell>
											</>
										)}
										<TableCell className="text-right">
											<DropdownMenu>
												<DropdownMenuTrigger
													asChild
													onClick={(e) => e.stopPropagation()}
												>
													<Button
														variant="ghost"
														size="icon"
														className="h-8 w-8"
													>
														<MoreHorizontal className="h-4 w-4" />
													</Button>
												</DropdownMenuTrigger>
												<DropdownMenuContent align="end">
													<DropdownMenuItem
														onClick={(e) => {
															e.stopPropagation();
															handleView(item);
														}}
													>
														<Eye className="mr-2 h-4 w-4" /> View Details
													</DropdownMenuItem>
													<DropdownMenuItem
														onClick={(e) => {
															e.stopPropagation();
															/* handleEdit */
														}}
													>
														<Pencil className="mr-2 h-4 w-4" /> Edit
													</DropdownMenuItem>
													<DropdownMenuSeparator />
													<DropdownMenuItem
														variant="destructive"
														onClick={(e) => {
															e.stopPropagation();
															/* handleDelete */
														}}
													>
														<Trash2 className="mr-2 h-4 w-4" /> Delete
													</DropdownMenuItem>
												</DropdownMenuContent>
											</DropdownMenu>
										</TableCell>
									</TableRow>
								))
							) : (
								<TableRow>
									<TableCell
										colSpan={columns.length}
										className="h-24 text-center text-muted-foreground"
									>
										No {type === "po" ? "purchase orders" : type + "s"} found
										matching your filters.
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</div>
			</CardContent>
		</Card>
	);
}

// ─────────────────────────────────────────────────────────────
// 🔹 MAIN PAGE COMPONENT
// ─────────────────────────────────────────────────────────────

export default function TradeDocumentsPage() {
	const [activeTab, setActiveTab] = useState<"rfqs" | "quotations" | "po">(
		"rfqs",
	);
	const [searchQuery, setSearchQuery] = useState("");
	const [filterStatus, setFilterStatus] = useState<string>("all");
	const [sortConfig, setSortConfig] = useState<{
		key: string;
		direction: "asc" | "desc";
	} | null>(null);
	const [selectedEntity, setSelectedEntity] = useState<
		RFQ | Quotation | PurchaseOrder | null
	>(null);

	// 🔹 Fetch data with TanStack Query
	const {
		data: rfqsData,
		isLoading: rfqsLoading,
		isError: rfqsError,
		refetch: refetchRFQs,
	} = useRFQs({
		status: activeTab === "rfqs" ? filterStatus : undefined,
		search: activeTab === "rfqs" ? searchQuery : undefined,
	});

	const {
		data: quotationsData,
		isLoading: quotationsLoading,
		isError: quotationsError,
		refetch: refetchQuotations,
	} = useQuotations({
		status: activeTab === "quotations" ? filterStatus : undefined,
		search: activeTab === "quotations" ? searchQuery : undefined,
	});

	const {
		data: posData,
		isLoading: posLoading,
		isError: posError,
		refetch: refetchPOs,
	} = usePurchaseOrders({
		status: activeTab === "po" ? filterStatus : undefined,
		search: activeTab === "po" ? searchQuery : undefined,
	});

	// 🔹 Mutations
	const updateRFQ = useUpdateRFQ();
	const deleteRFQ = useDeleteRFQ();
	const lockQuotation = useLockQuotation();
	const acceptQuotation = useAcceptQuotation();
	const deleteQuotation = useDeleteQuotation();
	const updatePO = useUpdatePurchaseOrder();
	const deletePO = useDeletePurchaseOrder();

	// 🔹 Get current data based on active tab
	const currentData = useMemo(() => {
		switch (activeTab) {
			case "rfqs":
				return rfqsData?.data || [];
			case "quotations":
				return quotationsData?.data || [];
			case "po":
				return posData?.data || [];
			default:
				return [];
		}
	}, [activeTab, rfqsData, quotationsData, posData]);

	const currentLoading = useMemo(() => {
		switch (activeTab) {
			case "rfqs":
				return rfqsLoading;
			case "quotations":
				return quotationsLoading;
			case "po":
				return posLoading;
			default:
				return false;
		}
	}, [activeTab, rfqsLoading, quotationsLoading, posLoading]);

	// 🔹 Filter & Sort Logic (client-side for demo; move to backend for production)
	const filteredAndSortedData = useMemo(() => {
		let result = [...currentData];

		if (
			searchQuery &&
			activeTab !== "rfqs" &&
			activeTab !== "quotations" &&
			activeTab !== "po"
		) {
			// Search is handled by backend via query params, so we skip client-side filtering
		}

		if (sortConfig) {
			result.sort((a: any, b: any) => {
				const aVal = a[sortConfig.key];
				const bVal = b[sortConfig.key];
				if (aVal == null) return 1;
				if (bVal == null) return -1;
				if (typeof aVal === "string") {
					return sortConfig.direction === "asc"
						? aVal.localeCompare(bVal)
						: bVal.localeCompare(aVal);
				}
				if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
				if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
				return 0;
			});
		}

		return result;
	}, [currentData, searchQuery, sortConfig, activeTab]);

	// 🔹 Handlers
	const handleSort = (key: string) => {
		setSortConfig((prev) => {
			if (prev?.key === key && prev.direction === "asc")
				return { key, direction: "desc" };
			return { key, direction: "asc" };
		});
	};

	const handleView = (entity: RFQ | Quotation | PurchaseOrder) =>
		setSelectedEntity(entity);

	const handleEdit = (id: number) => {
		toast.info(`Edit ${activeTab}: ${id}`, {
			description: "Navigate to edit form",
		});
		setSelectedEntity(null);
		// router.push(`/dashboard/${activeTab}/${id}/edit`);
	};

	const handleDelete = (id: number) => {
		toast.loading(`Deleting record...`, { id: "delete-entity" });

		const mutation =
			activeTab === "rfqs"
				? deleteRFQ
				: activeTab === "quotations"
					? deleteQuotation
					: deletePO;

		mutation.mutate(id, {
			onSuccess: () => {
				toast.success("Record deleted", { id: "delete-entity" });
				setSelectedEntity(null);
			},
			onError: (error: Error) => {
				toast.error(error.message, { id: "delete-entity" });
			},
		});
	};

	const handleAccept = (id: number) => {
		toast.loading("Accepting quotation...", { id: "accept-quote" });
		acceptQuotation.mutate(id, {
			onSuccess: () => {
				toast.success("Quotation accepted & converted to PO", {
					id: "accept-quote",
				});
				setSelectedEntity(null);
			},
			onError: (error: Error) => {
				toast.error(error.message, { id: "accept-quote" });
			},
		});
	};

	const handleLock = (id: number) => {
		toast.loading("Locking quotation...", { id: "lock-quote" });
		lockQuotation.mutate(id, {
			onSuccess: () => {
				toast.success("Quotation locked", { id: "lock-quote" });
				setSelectedEntity(null);
			},
			onError: (error: Error) => {
				toast.error(error.message, { id: "lock-quote" });
			},
		});
	};

	const handleAdd = () => {
		const target =
			activeTab === "rfqs"
				? "RFQ"
				: activeTab === "quotations"
					? "quotation"
					: "purchase order";
		toast.info(`Navigate to /dashboard/${activeTab}/new`, {
			description: `Add new ${target} form`,
		});
	};

	const renderSortIcon = (key: string) => {
		if (sortConfig?.key !== key)
			return <ArrowDown className="ml-1 h-3 w-3 opacity-50" />;
		return sortConfig.direction === "asc" ? (
			<ArrowUp className="ml-1 h-3 w-3" />
		) : (
			<ArrowDown className="ml-1 h-3 w-3" />
		);
	};

	// Reset filters when switching tabs
	const handleTabChange = (value: string) => {
		setActiveTab(value as "rfqs" | "quotations" | "po");
		setSearchQuery("");
		setFilterStatus("all");
		setSortConfig(null);
	};

	// Get available status filters per tab
	const getStatusFilters = () => {
		switch (activeTab) {
			case "rfqs":
				return [
					{ value: "all", label: "All RFQs" },
					{ value: "draft", label: "Draft" },
					{ value: "open", label: "Open" },
					{ value: "closed", label: "Closed" },
					{ value: "converted", label: "Converted" },
				];
			case "quotations":
				return [
					{ value: "all", label: "All Quotes" },
					{ value: "pending", label: "Pending" },
					{ value: "reviewed", label: "Reviewed" },
					{ value: "locked", label: "Locked" },
					{ value: "accepted", label: "Accepted" },
				];
			case "po":
				return [
					{ value: "all", label: "All Orders" },
					{ value: "draft", label: "Draft" },
					{ value: "confirmed", label: "Confirmed" },
					{ value: "in_production", label: "In Production" },
					{ value: "shipped", label: "Shipped" },
					{ value: "delivered", label: "Delivered" },
				];
			default:
				return [];
		}
	};

	// Handle refetch on search/filter change (debounced in production)
	const handleSearchChange = (value: string) => {
		setSearchQuery(value);
		if (activeTab === "rfqs") refetchRFQs();
		if (activeTab === "quotations") refetchQuotations();
		if (activeTab === "po") refetchPOs();
	};

	const handleFilterChange = (value: string) => {
		setFilterStatus(value);
		if (activeTab === "rfqs") refetchRFQs();
		if (activeTab === "quotations") refetchQuotations();
		if (activeTab === "po") refetchPOs();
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
									<div>
										<h1 className="text-2xl font-bold tracking-tight">
											Trade Documents
										</h1>
										<p className="text-muted-foreground">
											Manage RFQs, quotations, and purchase orders
										</p>
									</div>
									<Button onClick={handleAdd}>
										<Plus className="mr-2 h-4 w-4" />
										Add{" "}
										{activeTab === "rfqs"
											? "RFQ"
											: activeTab === "quotations"
												? "Quotation"
												: "Purchase Order"}
									</Button>
								</div>

								{/* Tabs Toggle */}
								<Tabs
									value={activeTab}
									onValueChange={handleTabChange}
									className="w-full"
								>
									<TabsList className="grid w-full grid-cols-3 md:w-[500px]">
										<TabsTrigger value="rfqs" className="gap-2">
											<FileText className="h-4 w-4" /> RFQs
										</TabsTrigger>
										<TabsTrigger value="quotations" className="gap-2">
											<Handshake className="h-4 w-4" /> Quotations
										</TabsTrigger>
										<TabsTrigger value="po" className="gap-2">
											<ShoppingCart className="h-4 w-4" /> Purchase Orders
										</TabsTrigger>
									</TabsList>

									{/* Shared Search & Filters */}
									<div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
										<div className="relative flex-1">
											<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
											<Input
												placeholder={`Search ${activeTab === "rfqs" ? "RFQs" : activeTab === "quotations" ? "quotations" : "orders"}...`}
												className="pl-9"
												value={searchQuery}
												onChange={(e) => handleSearchChange(e.target.value)}
											/>
										</div>
										<div className="flex items-center gap-2">
											<Filter className="h-4 w-4 text-muted-foreground" />
											<Select
												value={filterStatus}
												onValueChange={handleFilterChange}
											>
												<SelectTrigger className="w-[160px]">
													<SelectValue placeholder="Filter by status" />
												</SelectTrigger>
												<SelectContent>
													{getStatusFilters().map((opt) => (
														<SelectItem key={opt.value} value={opt.value}>
															{opt.label}
														</SelectItem>
													))}
												</SelectContent>
											</Select>
										</div>
										{/* Manual refetch button */}
										<Button
											variant="outline"
											size="icon"
											onClick={() => {
												if (activeTab === "rfqs") refetchRFQs();
												if (activeTab === "quotations") refetchQuotations();
												if (activeTab === "po") refetchPOs();
											}}
											title="Refresh data"
										>
											<RefreshCw className="h-4 w-4" />
										</Button>
									</div>

									{/* RFQs Table */}
									<TabsContent value="rfqs" className="mt-0">
										<DataTable
											data={filteredAndSortedData as RFQ[]}
											type="rfq"
											sortConfig={sortConfig}
											handleSort={handleSort}
											renderSortIcon={renderSortIcon}
											handleView={handleView}
											isLoading={currentLoading}
										/>
									</TabsContent>

									{/* Quotations Table */}
									<TabsContent value="quotations" className="mt-0">
										<DataTable
											data={filteredAndSortedData as Quotation[]}
											type="quotation"
											sortConfig={sortConfig}
											handleSort={handleSort}
											renderSortIcon={renderSortIcon}
											handleView={handleView}
											isLoading={currentLoading}
										/>
									</TabsContent>

									{/* Purchase Orders Table */}
									<TabsContent value="po" className="mt-0">
										<DataTable
											data={filteredAndSortedData as PurchaseOrder[]}
											type="po"
											sortConfig={sortConfig}
											handleSort={handleSort}
											renderSortIcon={renderSortIcon}
											handleView={handleView}
											isLoading={currentLoading}
										/>
									</TabsContent>
								</Tabs>
							</div>

							{/* Error State */}
							{(rfqsError || quotationsError || posError) && (
								<Card className="border-destructive/50">
									<CardContent className="py-4 text-center">
										<p className="text-destructive">
											Failed to load data. Please try again.
										</p>
										<Button
											variant="outline"
											size="sm"
											className="mt-2"
											onClick={() => {
												if (activeTab === "rfqs") refetchRFQs();
												if (activeTab === "quotations") refetchQuotations();
												if (activeTab === "po") refetchPOs();
											}}
										>
											Retry
										</Button>
									</CardContent>
								</Card>
							)}

							{/* Demo Info */}
							<div className="px-4 lg:px-6">
								<Card className="bg-muted/30 border-dashed">
									<CardContent className="py-3">
										<p className="text-xs text-muted-foreground">
											💡 <strong>Live Mode:</strong> Data is fetched from your
											Go backend via Axios + TanStack Query. Mutations
											auto-invalidate cache for real-time updates.
										</p>
									</CardContent>
								</Card>
							</div>
						</div>
					</div>
				</div>
			</SidebarInset>

			{/* Unified Detail Modal */}
			<DetailModal
				entity={selectedEntity}
				type={activeTab}
				onClose={() => setSelectedEntity(null)}
				onEdit={handleEdit}
				onDelete={handleDelete}
				onAccept={activeTab === "quotations" ? handleAccept : undefined}
				onLock={activeTab === "quotations" ? handleLock : undefined}
			/>
		</SidebarProvider>
	);
}
