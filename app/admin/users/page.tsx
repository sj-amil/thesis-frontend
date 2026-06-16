// app/supplier/network/page.tsx
"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
	Eye,
	Pencil,
	Trash2,
	Search,
	MoreHorizontal,
	CheckCircle,
	Clock,
	Plus,
	Briefcase,
	ShoppingBag,
	Loader2,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// ─────────────────────────────────────────────────────────────
// 🔹 TYPES (define based on your Go schema)
// ─────────────────────────────────────────────────────────────

export type Supplier = {
	id: number;
	company_name: string;
	contact_info: string;
	address: string;
	compliance_docs_url: string;
	is_verified: boolean;
	rating: number;
	created_at: string;
};

export type Buyer = {
	id: number;
	company_name: string;
	contact_info: string;
	address: string;
	trade_license_url: string;
	is_verified: boolean;
	created_at: string;
};

// ─────────────────────────────────────────────────────────────
// 🔹 SIDEBAR MENU
// ─────────────────────────────────────────────────────────────

const SUPPLIER_MENU: SidebarNavItem[] = [
	{ title: "Dashboard", url: "/dashboard", icon: "layout-dashboard" },
	{ title: "RFQs", url: "/dashboard/suppliers/rfqs", icon: "file-text" },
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
	{ title: "Users", url: "/dashboard/network", icon: "users", active: true },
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
	onEdit: (id: number) => void;
	onDelete: (id: number) => void;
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
								{isSupplier ? "Rating" : "Status"}
							</label>
							<p className="text-sm font-medium">
								{isSupplier
									? `${((entity as Supplier).rating ?? 0).toFixed(2)} / 10.00`
									: isVerified
										? "Verified"
										: "Pending"}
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

					{!isSupplier && (entity as Buyer).trade_license_url && (
						<div>
							<label className="text-xs font-medium text-muted-foreground">
								Trade License
							</label>
							<a
								href={(entity as Buyer).trade_license_url}
								target="_blank"
								rel="noopener noreferrer"
								className="text-sm text-primary hover:underline break-all"
							>
								{(entity as Buyer).trade_license_url}
							</a>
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
// 🔹 SIMPLE DATA TABLE COMPONENT
// ─────────────────────────────────────────────────────────────

function DataTable<
	T extends { id: number; company_name: string; is_verified: boolean },
>({
	data,
	type,
	handleView,
	isLoading,
}: {
	data: T[];
	type: "supplier" | "buyer";
	handleView: (entity: T) => void;
	isLoading: boolean;
}) {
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
				<CardTitle className="capitalize">{type} List</CardTitle>
				<CardDescription>{data.length} records</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="rounded-md border">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Company</TableHead>
								<TableHead>Contact</TableHead>
								<TableHead>Location</TableHead>
								{type === "supplier" ? (
									<TableHead className="text-right">Rating</TableHead>
								) : (
									<TableHead>Status</TableHead>
								)}
								<TableHead className="text-right">Actions</TableHead>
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
										{type === "supplier" ? (
											<TableCell className="text-right font-medium">
												{(item.rating ?? 0).toFixed(2)}
											</TableCell>
										) : (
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
										colSpan={5}
										className="h-24 text-center text-muted-foreground"
									>
										No {type} found.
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
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedEntity, setSelectedEntity] = useState<Supplier | Buyer | null>(
		null,
	);

	// 🔹 Get current data based on active tab (replace with your fetched data)
	const currentData: (Supplier | Buyer)[] = []; // Replace with your state
	const currentLoading = false; // Replace with your loading state

	// 🔹 Handlers
	const handleView = (entity: Supplier | Buyer) => setSelectedEntity(entity);

	const handleEdit = (id: number) => {
		toast.info(`Edit ${activeTab}: ${id}`, {
			description: "Navigate to edit form",
		});
		setSelectedEntity(null);
	};

	const handleDelete = (id: number) => {
		toast.loading(`Deleting record...`, { id: "delete-entity" });
		// TODO: Add your delete logic here
		setTimeout(() => {
			toast.success("Record deleted", { id: "delete-entity" });
			setSelectedEntity(null);
		}, 600);
	};

	const handleAdd = () => {
		const target = activeTab === "suppliers" ? "supplier" : "buyer";
		toast.info(`Navigate to /dashboard/${target}s/new`, {
			description: `Add new ${target} form`,
		});
	};

	// Reset search when switching tabs
	const handleTabChange = (value: string) => {
		setActiveTab(value as "suppliers" | "buyers");
		setSearchQuery("");
	};

	// Handle search input change (add your filtering logic here)
	const handleSearchChange = (value: string) => {
		setSearchQuery(value);
		// TODO: Add your search/filter logic here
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

									{/* Simple Search */}
									<div className="mt-4">
										<div className="relative">
											<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
											<Input
												placeholder={`Search ${activeTab}...`}
												className="pl-9"
												value={searchQuery}
												onChange={(e) => handleSearchChange(e.target.value)}
											/>
										</div>
									</div>

									{/* Suppliers Table */}
									<TabsContent value="suppliers" className="mt-0">
										<DataTable
											data={currentData as Supplier[]}
											type="supplier"
											handleView={handleView}
											isLoading={currentLoading}
										/>
									</TabsContent>

									{/* Buyers Table */}
									<TabsContent value="buyers" className="mt-0">
										<DataTable
											data={currentData as Buyer[]}
											type="buyer"
											handleView={handleView}
											isLoading={currentLoading}
										/>
									</TabsContent>
								</Tabs>
							</div>

							{/* Demo Info */}
							<div className="px-4 lg:px-6">
								<Card className="bg-muted/30 border-dashed">
									<CardContent className="py-3">
										<p className="text-xs text-muted-foreground">
											💡 <strong>Ready for your data fetching logic:</strong>{" "}
											Add your Axios/TanStack Query code to fetch suppliers and
											buyers.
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
