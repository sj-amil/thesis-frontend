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
	Users,
	Briefcase,
	ShoppingBag,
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

// ─────────────────────────────────────────────────────────────
// 🔹 TYPES & MOCK DATA
// ─────────────────────────────────────────────────────────────

type Supplier = {
	id: string;
	company_name: string;
	contact_info: string;
	address: string;
	compliance_docs_url: string;
	is_verified: boolean;
	rating?: number; // Optional to handle missing data
	created_at: string;
};

type Buyer = {
	id: string;
	company_name: string;
	contact_info: string;
	address: string;
	total_orders: number;
	total_spent?: number; // Optional to handle missing data
	is_verified: boolean;
	created_at: string;
};

const MOCK_SUPPLIERS: Supplier[] = [
	{
		id: "s-1",
		company_name: "OceanFresh Exports Ltd.",
		contact_info: "contact@oceanfresh.bd | +8801712345678",
		address: "Plot 45, Karnaphuli EPZ, Chittagong, Bangladesh",
		compliance_docs_url: "https://storage.example.com/docs/oceanfresh-cert.pdf",
		is_verified: true,
		rating: 9.25,
		created_at: "2026-03-15T08:30:00Z",
	},
	{
		id: "s-2",
		company_name: "Delta Seafood Processors",
		contact_info: "info@deltaseafood.com",
		address: "Sector 7, Uttara, Dhaka, Bangladesh",
		compliance_docs_url: "",
		is_verified: false,
		rating: 6.8,
		created_at: "2026-05-22T11:15:00Z",
	},
	{
		id: "s-3",
		company_name: "Bengal Fish Traders Co.",
		contact_info: "+8801887654321",
		address: "Sadarghat Road, Cox's Bazar, Bangladesh",
		compliance_docs_url: "https://drive.google.com/file/d/abc123",
		is_verified: true,
		// rating intentionally omitted to test crash fix
		created_at: "2026-01-10T09:00:00Z",
	},
];

const MOCK_BUYERS: Buyer[] = [
	{
		id: "b-1",
		company_name: "Global Retail Corp",
		contact_info: "procurement@globalretail.com",
		address: "123 Market St, New York, USA",
		total_orders: 142,
		total_spent: 450000.5,
		is_verified: true,
		created_at: "2025-11-10T09:00:00Z",
	},
	{
		id: "b-2",
		company_name: "Nordic Foods AB",
		contact_info: "+46 8 123 4567",
		address: "Stockholm, Sweden",
		total_orders: 12,
		// total_spent intentionally omitted to test crash fix
		is_verified: false,
		created_at: "2026-05-01T14:20:00Z",
	},
];

// ─────────────────────────────────────────────────────────────
// 🔹 SIDEBAR MENU
// ─────────────────────────────────────────────────────────────

const SUPPLIER_MENU: SidebarNavItem[] = [
	{ title: "Dashboard", url: "/dashboard", icon: "layout-dashboard" },
	{ title: "RFQs", url: "/dashboard/suppliers/profile", icon: "user" },
	{
		title: "Quotations",
		url: "/dashboard/suppliers/products",
		icon: "package",
	},
	{ title: "Users", url: "/dashboard/network", icon: "users", active: true },
	{
		title: "Orders",
		url: "/dashboard/suppliers/orders",
		icon: "shopping-cart",
	},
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
		amount ?? 0,
	);

// ─────────────────────────────────────────────────────────────
// 🔹 UNIFIED DETAIL MODAL
// ─────────────────────────────────────────────────────────────

function DetailModal({
	entity,
	type,
	onClose,
	onEdit,
	onDelete,
}: {
	entity: Supplier | Buyer | null;
	type: "supplier" | "buyer";
	onClose: () => void;
	onEdit: (id: string) => void;
	onDelete: (id: string) => void;
}) {
	if (!entity) return null;

	const isSupplier = type === "supplier";
	const title = isSupplier
		? (entity as Supplier).company_name
		: (entity as Buyer).company_name;
	const isVerified = entity.is_verified;

	return (
		<Dialog open={!!entity} onOpenChange={(open) => !open && onClose()}>
			<DialogContent className="sm:max-w-[600px]">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						{isSupplier ? (
							<Briefcase className="h-5 w-5" />
						) : (
							<ShoppingBag className="h-5 w-5" />
						)}
						{title}
						{isVerified && (
							<Badge variant="default" className="text-xs">
								<CheckCircle className="mr-1 h-3 w-3" />
								Verified
							</Badge>
						)}
					</DialogTitle>
					<DialogDescription>
						{isSupplier ? "Supplier profile details" : "Buyer account details"}
					</DialogDescription>
				</DialogHeader>

				<div className="grid gap-4 py-4">
					<div className="grid grid-cols-2 gap-4">
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Company Name
							</label>
							<p className="text-sm font-medium">{title}</p>
						</div>
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								{isSupplier ? "Rating" : "Total Spent"}
							</label>
							<p className="text-sm font-medium">
								{isSupplier
									? `${((entity as Supplier).rating ?? 0).toFixed(2)} / 10.00`
									: formatCurrency((entity as Buyer).total_spent)}
							</p>
						</div>
					</div>

					<div>
						<label className="text-xs font-medium text-muted-foreground">
							Contact Info
						</label>
						<p className="text-sm">{entity.contact_info || "—"}</p>
					</div>

					<div>
						<label className="text-xs font-medium text-muted-foreground">
							Address
						</label>
						<p className="text-sm">{entity.address || "—"}</p>
					</div>

					{isSupplier && (entity as Supplier).compliance_docs_url && (
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Compliance Documents
							</label>
							<a
								href={(entity as Supplier).compliance_docs_url}
								target="_blank"
								rel="noopener noreferrer"
								className="text-sm text-primary hover:underline break-all"
							>
								{(entity as Supplier).compliance_docs_url}
							</a>
						</div>
					)}

					{!isSupplier && (
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Total Orders
							</label>
							<p className="text-sm font-medium">
								{(entity as Buyer).total_orders} orders
							</p>
						</div>
					)}

					<div className="pt-2 border-t">
						<label className="text-xs font-medium text-muted-foreground">
							Registered On
						</label>
						<p className="text-xs text-muted-foreground">
							{formatDate(entity.created_at)}
						</p>
					</div>
				</div>

				<DialogFooter className="gap-2 sm:gap-0">
					<Button variant="outline" onClick={onClose}>
						Close
					</Button>
					<Button variant="secondary" onClick={() => onEdit(entity.id)}>
						<Pencil className="mr-2 h-4 w-4" />
						Edit
					</Button>
					<Button variant="destructive" onClick={() => onDelete(entity.id)}>
						<Trash2 className="mr-2 h-4 w-4" />
						Delete
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

// ─────────────────────────────────────────────────────────────
// 🔹 REUSABLE DATA TABLE COMPONENT
// ─────────────────────────────────────────────────────────────

function DataTable({
	data,
	type,
	sortConfig,
	handleSort,
	renderSortIcon,
	handleView,
}: {
	data: any[];
	type: "supplier" | "buyer";
	sortConfig: { key: string; direction: "asc" | "desc" } | null;
	handleSort: (key: string) => void;
	renderSortIcon: (key: string) => React.ReactNode;
	handleView: (entity: any) => void;
}) {
	return (
		<Card>
			<CardHeader className="pb-3">
				<CardTitle className="capitalize">{type} List</CardTitle>
				<CardDescription>{data.length} records shown</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="rounded-md border">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead
									className="cursor-pointer select-none"
									onClick={() => handleSort("company_name")}
								>
									<div className="flex items-center">
										Company {renderSortIcon("company_name")}
									</div>
								</TableHead>
								<TableHead>Contact</TableHead>
								<TableHead>Location</TableHead>
								{type === "supplier" ? (
									<TableHead
										className="cursor-pointer select-none text-right"
										onClick={() => handleSort("rating")}
									>
										<div className="flex items-center justify-end">
											Rating {renderSortIcon("rating")}
										</div>
									</TableHead>
								) : (
									<TableHead
										className="cursor-pointer select-none text-right"
										onClick={() => handleSort("total_spent")}
									>
										<div className="flex items-center justify-end">
											Total Spent {renderSortIcon("total_spent")}
										</div>
									</TableHead>
								)}
								<TableHead>Status</TableHead>
								<TableHead className="text-right">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{data.length > 0 ? (
								data.map((item) => (
									<TableRow
										key={item.id}
										className="cursor-pointer hover:bg-muted/50"
										onClick={() => handleView(item)}
									>
										<TableCell className="font-medium">
											<div className="flex items-center gap-2">
												{item.is_verified && (
													<CheckCircle className="h-4 w-4 text-green-500" />
												)}
												{item.company_name}
											</div>
										</TableCell>
										<TableCell className="text-muted-foreground text-sm max-w-[200px] truncate">
											{item.contact_info?.split("|")[0].trim() || "—"}
										</TableCell>
										<TableCell className="text-muted-foreground text-sm max-w-[200px] truncate">
											{item.address?.split(",")[0] || "—"}
										</TableCell>
										<TableCell className="text-right font-medium">
											{type === "supplier"
												? (item.rating?.toFixed(2) ?? "0.00")
												: formatCurrency(item.total_spent)}
										</TableCell>
										<TableCell>
											<Badge
												variant={item.is_verified ? "default" : "secondary"}
												className="text-xs"
											>
												{item.is_verified ? (
													<CheckCircle className="mr-1 h-3 w-3" />
												) : (
													<Clock className="mr-1 h-3 w-3" />
												)}
												{item.is_verified ? "Verified" : "Pending"}
											</Badge>
										</TableCell>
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
															e.stopPropagation(); /* handleEdit */
														}}
													>
														<Pencil className="mr-2 h-4 w-4" /> Edit
													</DropdownMenuItem>
													<DropdownMenuSeparator />
													<DropdownMenuItem
														variant="destructive"
														onClick={(e) => {
															e.stopPropagation(); /* handleDelete */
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
										colSpan={6}
										className="h-24 text-center text-muted-foreground"
									>
										No {type} found matching your filters.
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

export default function NetworkPage() {
	const [activeTab, setActiveTab] = useState<"suppliers" | "buyers">(
		"suppliers",
	);

	// Separate states for independent filtering/sorting per tab
	const [suppliers, setSuppliers] = useState<Supplier[]>(MOCK_SUPPLIERS);
	const [buyers, setBuyers] = useState<Buyer[]>(MOCK_BUYERS);

	const [searchQuery, setSearchQuery] = useState("");
	const [filterVerified, setFilterVerified] = useState<
		"all" | "verified" | "pending"
	>("all");
	const [sortConfig, setSortConfig] = useState<{
		key: string;
		direction: "asc" | "desc";
	} | null>(null);
	const [selectedEntity, setSelectedEntity] = useState<Supplier | Buyer | null>(
		null,
	);

	// Get current data based on active tab
	const currentData = activeTab === "suppliers" ? suppliers : buyers;
	const setCurrentData = activeTab === "suppliers" ? setSuppliers : setBuyers;

	// 🔹 Filter & Sort Logic
	const filteredAndSortedData = useMemo(() => {
		let result = [...currentData];

		if (searchQuery) {
			const query = searchQuery.toLowerCase();
			result = result.filter(
				(item) =>
					item.company_name?.toLowerCase().includes(query) ||
					item.contact_info?.toLowerCase().includes(query) ||
					item.address?.toLowerCase().includes(query),
			);
		}

		if (filterVerified === "verified") {
			result = result.filter((item) => item.is_verified);
		} else if (filterVerified === "pending") {
			result = result.filter((item) => !item.is_verified);
		}

		if (sortConfig) {
			result.sort((a: any, b: any) => {
				const aVal = a[sortConfig.key];
				const bVal = b[sortConfig.key];
				if (aVal == null) return 1;
				if (bVal == null) return -1;
				if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
				if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
				return 0;
			});
		}

		return result;
	}, [currentData, searchQuery, filterVerified, sortConfig]);

	// 🔹 Handlers
	const handleSort = (key: string) => {
		setSortConfig((prev) => {
			if (prev?.key === key && prev.direction === "asc")
				return { key, direction: "desc" };
			return { key, direction: "asc" };
		});
	};

	const handleView = (entity: Supplier | Buyer) => setSelectedEntity(entity);

	const handleEdit = (id: string) => {
		toast.info(
			`Edit ${activeTab === "suppliers" ? "supplier" : "buyer"}: ${id}`,
			{ description: "Navigate to edit form (demo)" },
		);
		setSelectedEntity(null);
	};

	const handleDelete = (id: string) => {
		toast.loading(
			`Deleting ${activeTab === "suppliers" ? "supplier" : "buyer"}...`,
			{ id: "delete-entity" },
		);
		setTimeout(() => {
			setCurrentData((prev: any) => prev.filter((item: any) => item.id !== id));
			toast.success("Record deleted", { id: "delete-entity" });
			setSelectedEntity(null);
		}, 600);
	};

	const handleAdd = () => {
		const target = activeTab === "suppliers" ? "supplier" : "buyer";
		toast.info(`Navigate to /dashboard/${target}s/new`, {
			description: `Add new ${target} form (demo)`,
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
		setActiveTab(value as "suppliers" | "buyers");
		setSearchQuery("");
		setFilterVerified("all");
		setSortConfig(null);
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
											Network Management
										</h1>
										<p className="text-muted-foreground">
											Manage your suppliers and buyers in one place
										</p>
									</div>
									<Button onClick={handleAdd}>
										<Plus className="mr-2 h-4 w-4" />
										Add {activeTab === "suppliers" ? "Supplier" : "Buyer"}
									</Button>
								</div>

								{/* Tabs Toggle */}
								<Tabs
									value={activeTab}
									onValueChange={handleTabChange}
									className="w-full"
								>
									<TabsList className="grid w-full grid-cols-2 md:w-[400px]">
										<TabsTrigger value="suppliers" className="gap-2">
											<Briefcase className="h-4 w-4" /> Suppliers
										</TabsTrigger>
										<TabsTrigger value="buyers" className="gap-2">
											<ShoppingBag className="h-4 w-4" /> Buyers
										</TabsTrigger>
									</TabsList>

									{/* Shared Search & Filters (Works for both tabs) */}
									<div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
										<div className="relative flex-1">
											<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
											<Input
												placeholder={`Search ${activeTab}...`}
												className="pl-9"
												value={searchQuery}
												onChange={(e) => setSearchQuery(e.target.value)}
											/>
										</div>
										<div className="flex items-center gap-2">
											<Filter className="h-4 w-4 text-muted-foreground" />
											<Select
												value={filterVerified}
												onValueChange={(v: any) => setFilterVerified(v)}
											>
												<SelectTrigger className="w-[140px]">
													<SelectValue placeholder="Filter" />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="all">All Records</SelectItem>
													<SelectItem value="verified">
														Verified Only
													</SelectItem>
													<SelectItem value="pending">
														Pending Review
													</SelectItem>
												</SelectContent>
											</Select>
										</div>
									</div>

									{/* Suppliers Table Content */}
									<TabsContent value="suppliers" className="mt-0">
										<DataTable
											data={filteredAndSortedData as Supplier[]}
											type="supplier"
											sortConfig={sortConfig}
											handleSort={handleSort}
											renderSortIcon={renderSortIcon}
											handleView={handleView}
										/>
									</TabsContent>

									{/* Buyers Table Content */}
									<TabsContent value="buyers" className="mt-0">
										<DataTable
											data={filteredAndSortedData as Buyer[]}
											type="buyer"
											sortConfig={sortConfig}
											handleSort={handleSort}
											renderSortIcon={renderSortIcon}
											handleView={handleView}
										/>
									</TabsContent>
								</Tabs>
							</div>

							{/* Demo Info */}
							<div className="px-4 lg:px-6">
								<Card className="bg-muted/30 border-dashed">
									<CardContent className="py-3">
										<p className="text-xs text-muted-foreground">
											💡 <strong>Demo Mode:</strong> Toggle between tabs to see
											different datasets. Click any row to view details. Replace
											mock data with Go API fetches when ready.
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
			/>
		</SidebarProvider>
	);
}
