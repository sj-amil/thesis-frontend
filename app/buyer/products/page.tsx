// app/buyer/products/page.tsx
"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import {
	Search,
	Filter,
	Eye,
	Package,
	Loader2,
	X,
	Award,
	FileText,
	ExternalLink,
	MapPin,
	Mail,
	Phone,
	Calendar,
	Tag,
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
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogClose,
} from "@/components/ui/dialog";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// ─────────────────────────────────────────────────────────────
// 🔹 TYPES (enhanced with images & certificates)
// ─────────────────────────────────────────────────────────────

type Certificate = {
	name: string;
	url: string;
	issuedBy: string;
	validUntil: string;
};

type Product = {
	id: number;
	name: string;
	description: string;
	fullDescription: string; // Rich HTML or long text for modal
	category: string;
	unit: string;
	availableQuantity: number;
	unitPrice: number;
	supplierId: number;
	supplierName: string;
	supplierRating: number;
	leadTimeDays: number;
	imageUrl: string;
	certificates: Certificate[];
	isActive: boolean;
};

// ─────────────────────────────────────────────────────────────
// 🔹 MOCK DATA
// ─────────────────────────────────────────────────────────────

const MOCK_PRODUCTS: Product[] = [
	{
		id: 1,
		name: "Frozen Hilsa Fillets - Premium Grade",
		description: "IQF processed, 500g vacuum packs, HACCP certified",
		fullDescription: `Our premium Hilsa fillets are sourced from the cleanest waters of the Meghna River, ensuring unmatched taste and quality. The fillets undergo Individual Quick Freezing (IQF) technology to lock in freshness and nutrients. Each 500g pack is vacuum-sealed for extended shelf life and hygiene compliance.
    
    Key Features:
    • 100% wild-caught Hilsa (Tenualosa ilisha)
    • Boneless preparation with minimal waste
    • Temperature maintained at -18°C throughout cold chain
    • Complies with EU & FDA export standards`,
		category: "Frozen Fish",
		unit: "kg",
		availableQuantity: 5000,
		unitPrice: 12.5,
		supplierId: 1,
		supplierName: "OceanFresh Exports Ltd.",
		supplierRating: 9.25,
		leadTimeDays: 21,
		imageUrl: "/api/placeholder/400/320",
		certificates: [
			{
				name: "HACCP Certificate",
				url: "#",
				issuedBy: "Bangladesh Food Safety Authority",
				validUntil: "2026-12-31",
			},
			{
				name: "ISO 22000:2018",
				url: "#",
				issuedBy: "BSIC",
				validUntil: "2026-08-15",
			},
		],
		isActive: true,
	},
	{
		id: 2,
		name: "Dried Salted Fish Mix",
		description: "Organic, vacuum packed, ISO 22000 certified",
		fullDescription: `Traditional sun-dried fish mix prepared using organic sea salt. This product is a staple in South Asian cuisine, offering rich flavor and long shelf life without artificial preservatives. Vacuum packaging ensures hygiene during transit.
    
    Varieties Included:
    • Rupchanda
    • Loitta
    • Chingri
    
    Processing: Hand-cleaned, naturally sun-dried for 7-10 days, sorted, and vacuum-sealed.`,
		category: "Dried Fish",
		unit: "kg",
		availableQuantity: 2000,
		unitPrice: 8.75,
		supplierId: 2,
		supplierName: "Delta Seafood Processors",
		supplierRating: 8.8,
		leadTimeDays: 14,
		imageUrl: "/api/placeholder/400/320",
		certificates: [
			{
				name: "Organic Certification",
				url: "#",
				issuedBy: "BD Organic Council",
				validUntil: "2027-01-20",
			},
		],
		isActive: true,
	},
	{
		id: 3,
		name: "Fresh Tiger Prawns - Size 16/20",
		description: "Peeled & deveined, blast frozen, -18°C storage",
		fullDescription: `Jumbo Tiger Prawns (Penaeus monodon) sourced from sustainable farms in the Sundarbans delta. Available in headless, shell-on, or peeled & deveined options. Our blast freezing technology preserves texture and flavor comparable to fresh catch.
    
    Specifications:
    • Size: 16/20 count per kg
    • Glazing: 15% optional
    • Packaging: 2kg master carton with poly-bags
    • Traceability: Full farm-to-fork tracking available`,
		category: "Frozen Shrimp",
		unit: "kg",
		availableQuantity: 3000,
		unitPrice: 18.9,
		supplierId: 1,
		supplierName: "OceanFresh Exports Ltd.",
		supplierRating: 9.25,
		leadTimeDays: 21,
		imageUrl: "/api/placeholder/400/320",
		certificates: [
			{
				name: "ASC Certification",
				url: "#",
				issuedBy: "Aquaculture Stewardship Council",
				validUntil: "2026-11-10",
			},
			{
				name: "BAP 4-Star",
				url: "#",
				issuedBy: "Global Seafood Alliance",
				validUntil: "2026-09-30",
			},
		],
		isActive: true,
	},
];

// ─────────────────────────────────────────────────────────────
// 🔹 SIDEBAR MENU
// ─────────────────────────────────────────────────────────────

const BUYER_MENU: SidebarNavItem[] = [
	{ title: "Dashboard", url: "/dashboard", icon: "layout-dashboard" },
	{ title: "RFQs", url: "/dashboard/buyer/rfqs", icon: "file-text" },
	{
		title: "Products",
		url: "/dashboard/buyer/products",
		icon: "shopping-cart",
		active: true,
	},
	{ title: "Orders", url: "/dashboard/buyer/orders", icon: "package" },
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

// ─────────────────────────────────────────────────────────────
// 🔹 PRODUCT DETAIL MODAL
// ─────────────────────────────────────────────────────────────

function ProductDetailModal({
	product,
	onClose,
}: {
	product: Product | null;
	onClose: () => void;
}) {
	if (!product) return null;

	return (
		<Dialog open={!!product} onOpenChange={(open) => !open && onClose()}>
			<DialogContent className="sm:max-w-[850px] max-h-[90vh] overflow-y-auto">
				<DialogHeader className="pb-4 border-b">
					<div className="flex items-start justify-between">
						<div>
							<DialogTitle className="text-2xl font-bold">
								{product.name}
							</DialogTitle>
							<DialogDescription className="mt-1 flex items-center gap-2">
								<Badge variant="outline">{product.category}</Badge>
								<span className="text-muted-foreground">
									by {product.supplierName}
								</span>
							</DialogDescription>
						</div>
						<DialogClose asChild>
							<Button variant="ghost" size="icon" className="h-8 w-8">
								<X className="h-4 w-4" />
							</Button>
						</DialogClose>
					</div>
				</DialogHeader>

				<div className="grid gap-6 py-4 md:grid-cols-2">
					{/* Left: Image & Price */}
					<div className="space-y-4">
						<div className="aspect-square w-full rounded-lg bg-muted overflow-hidden">
							<img
								src={product.imageUrl}
								alt={product.name}
								className="h-full w-full object-cover"
							/>
						</div>
						<div className="flex items-center justify-between rounded-lg border p-4 bg-card">
							<div>
								<p className="text-sm text-muted-foreground">Unit Price</p>
								<p className="text-2xl font-bold text-primary">
									{formatCurrency(product.unitPrice)}{" "}
									<span className="text-base font-normal text-muted-foreground">
										/ {product.unit}
									</span>
								</p>
							</div>
							<div className="text-right">
								<p className="text-sm text-muted-foreground">Available Stock</p>
								<p className="text-lg font-medium">
									{product.availableQuantity.toLocaleString()} {product.unit}
								</p>
							</div>
						</div>
						<Button
							className="w-full"
							size="lg"
							onClick={() => {
								toast.info(`Inquiry sent to ${product.supplierName}`, {
									id: "inquiry",
								});
								onClose();
							}}
						>
							<Mail className="mr-2 h-4 w-4" />
							Contact Supplier for Quote
						</Button>
					</div>

					{/* Right: Tabs & Info */}
					<div className="space-y-6">
						<Tabs defaultValue="details" className="w-full">
							<TabsList className="grid w-full grid-cols-3">
								<TabsTrigger value="details">Details</TabsTrigger>
								<TabsTrigger value="certs">Certificates</TabsTrigger>
								<TabsTrigger value="supplier">Supplier</TabsTrigger>
							</TabsList>

							{/* Details Tab */}
							<TabsContent value="details" className="mt-4 space-y-4">
								<div className="space-y-2">
									<h4 className="text-sm font-medium">Product Description</h4>
									<div className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
										{product.fullDescription}
									</div>
								</div>
								<div className="grid grid-cols-2 gap-3 pt-2 border-t">
									<div className="flex items-center gap-2 text-sm">
										<Tag className="h-4 w-4 text-muted-foreground" />
										<span>
											Unit: <strong>{product.unit}</strong>
										</span>
									</div>
									<div className="flex items-center gap-2 text-sm">
										<Calendar className="h-4 w-4 text-muted-foreground" />
										<span>
											Lead Time: <strong>{product.leadTimeDays} days</strong>
										</span>
									</div>
								</div>
							</TabsContent>

							{/* Certificates Tab */}
							<TabsContent value="certs" className="mt-4 space-y-3">
								<p className="text-sm text-muted-foreground mb-3">
									Verified compliance documents uploaded by the supplier.
								</p>
								{product.certificates.map((cert, idx) => (
									<div
										key={idx}
										className="flex items-start justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors"
									>
										<div className="flex items-start gap-3">
											<div className="mt-1 rounded bg-primary/10 p-2">
												<Award className="h-4 w-4 text-primary" />
											</div>
											<div>
												<p className="text-sm font-medium">{cert.name}</p>
												<p className="text-xs text-muted-foreground">
													Issued by {cert.issuedBy}
												</p>
												<p className="text-xs text-muted-foreground">
													Valid until {cert.validUntil}
												</p>
											</div>
										</div>
										<Button variant="ghost" size="sm" className="h-8 w-8 p-0">
											<ExternalLink className="h-4 w-4" />
										</Button>
									</div>
								))}
							</TabsContent>

							{/* Supplier Tab */}
							<TabsContent value="supplier" className="mt-4 space-y-4">
								<div className="rounded-lg border p-4 space-y-3">
									<div className="flex items-center gap-3">
										<div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-lg">
											{product.supplierName.charAt(0)}
										</div>
										<div>
											<p className="font-medium">{product.supplierName}</p>
											<div className="flex items-center gap-1 text-xs text-muted-foreground">
												<Award className="h-3 w-3 text-yellow-500" />
												Rating: {product.supplierRating.toFixed(2)}/10.00
											</div>
										</div>
									</div>
									<div className="grid gap-2 pt-2 border-t">
										<div className="flex items-center gap-2 text-sm">
											<MapPin className="h-4 w-4 text-muted-foreground" />
											<span className="text-muted-foreground">
												Chittagong EPZ, Bangladesh
											</span>
										</div>
										<div className="flex items-center gap-2 text-sm">
											<Mail className="h-4 w-4 text-muted-foreground" />
											<span className="text-muted-foreground">
												sales@
												{product.supplierName.toLowerCase().replace(/\s/g, "")}
												.com
											</span>
										</div>
										<div className="flex items-center gap-2 text-sm">
											<Phone className="h-4 w-4 text-muted-foreground" />
											<span className="text-muted-foreground">
												+880 1712 345 678
											</span>
										</div>
									</div>
									<Button variant="outline" size="sm" className="w-full mt-2">
										<Eye className="mr-2 h-4 w-4" />
										View Full Supplier Profile
									</Button>
								</div>
							</TabsContent>
						</Tabs>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}

// ─────────────────────────────────────────────────────────────
// 🔹 PRODUCT CARD COMPONENT
// ─────────────────────────────────────────────────────────────

function ProductCard({
	product,
	onViewDetails,
}: {
	product: Product;
	onViewDetails: (product: Product) => void;
}) {
	return (
		<Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 border-0 bg-card">
			<div className="aspect-video w-full overflow-hidden bg-muted relative">
				<img
					src={product.imageUrl}
					alt={product.name}
					className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
				/>
				<div className="absolute top-2 right-2">
					<Badge className="bg-background/90 text-foreground backdrop-blur-sm shadow-sm">
						{product.category}
					</Badge>
				</div>
			</div>
			<CardHeader className="pb-2">
				<div className="flex items-start justify-between gap-2">
					<CardTitle className="text-lg line-clamp-2 leading-tight">
						{product.name}
					</CardTitle>
				</div>
				<CardDescription className="line-clamp-2 mt-1">
					{product.description}
				</CardDescription>
			</CardHeader>
			<CardContent className="pb-3">
				<div className="flex items-baseline justify-between">
					<span className="text-xl font-bold text-primary">
						{formatCurrency(product.unitPrice)}
					</span>
					<span className="text-sm text-muted-foreground">
						/ {product.unit}
					</span>
				</div>
				<div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
					<span>Available: {product.availableQuantity.toLocaleString()}</span>
					<span>Lead: {product.leadTimeDays} days</span>
				</div>
			</CardContent>
			<CardFooter className="pt-0 border-t bg-muted/20">
				<Button
					className="w-full"
					variant="ghost"
					onClick={() => onViewDetails(product)}
				>
					<Eye className="mr-2 h-4 w-4" />
					View Details & Certificates
				</Button>
			</CardFooter>
		</Card>
	);
}

// ─────────────────────────────────────────────────────────────
// 🔹 MAIN PAGE COMPONENT
// ─────────────────────────────────────────────────────────────

export default function ProductCatalogPage() {
	const [searchQuery, setSearchQuery] = useState("");
	const [categoryFilter, setCategoryFilter] = useState<string>("all");
	const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
	const [loading, setLoading] = useState(true);

	// Simulate loading
	useState(() => {
		setTimeout(() => setLoading(false), 500);
	}, []);

	// Filter products
	const filteredProducts = useMemo(() => {
		return MOCK_PRODUCTS.filter((product) => {
			const matchesSearch =
				product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
				product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
				product.supplierName.toLowerCase().includes(searchQuery.toLowerCase());
			const matchesCategory =
				categoryFilter === "all" || product.category === categoryFilter;
			return matchesSearch && matchesCategory && product.isActive;
		});
	}, [searchQuery, categoryFilter]);

	const categories = ["all", ...new Set(MOCK_PRODUCTS.map((p) => p.category))];

	if (loading) {
		return (
			<SidebarProvider>
				<AppSidebar variant="inset" items={BUYER_MENU} userRole="buyer" />
				<SidebarInset>
					<SiteHeader />
					<div className="flex items-center justify-center h-full">
						<Loader2 className="h-8 w-8 animate-spin text-primary" />
					</div>
				</SidebarInset>
			</SidebarProvider>
		);
	}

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
							<div className="px-4 lg:px-6">
								<div>
									<h1 className="text-2xl font-bold tracking-tight">
										Product Catalog
									</h1>
									<p className="text-muted-foreground">
										Browse verified supplier products with full transparency
									</p>
								</div>
							</div>

							{/* Search & Filters */}
							<div className="px-4 lg:px-6">
								<div className="flex flex-col gap-3 sm:flex-row sm:items-center">
									<div className="relative flex-1">
										<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
										<Input
											placeholder="Search products, suppliers, or categories..."
											className="pl-9"
											value={searchQuery}
											onChange={(e) => setSearchQuery(e.target.value)}
										/>
									</div>
									<div className="flex items-center gap-2">
										<Filter className="h-4 w-4 text-muted-foreground" />
										<Select
											value={categoryFilter}
											onValueChange={setCategoryFilter}
										>
											<SelectTrigger className="w-[160px]">
												<SelectValue placeholder="All Categories" />
											</SelectTrigger>
											<SelectContent>
												{categories.map((cat) => (
													<SelectItem key={cat} value={cat}>
														{cat === "all" ? "All Categories" : cat}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
								</div>
							</div>

							{/* Products Grid */}
							<div className="px-4 lg:px-6">
								{filteredProducts.length > 0 ? (
									<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
										{filteredProducts.map((product) => (
											<ProductCard
												key={product.id}
												product={product}
												onViewDetails={setSelectedProduct}
											/>
										))}
									</div>
								) : (
									<Card>
										<CardContent className="py-12 text-center">
											<Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
											<p className="text-muted-foreground">
												No products found matching your search.
											</p>
											<Button
												variant="link"
												className="mt-2"
												onClick={() => {
													setSearchQuery("");
													setCategoryFilter("all");
												}}
											>
												Clear filters
											</Button>
										</CardContent>
									</Card>
								)}
							</div>

							{/* Info Banner */}
							<div className="px-4 lg:px-6">
								<Card className="bg-muted/30 border-dashed">
									<CardContent className="py-3">
										<p className="text-xs text-muted-foreground">
											💡 <strong>Direct Sourcing:</strong> View supplier
											certificates and product specs before requesting a
											quotation. No cart checkout needed.
										</p>
									</CardContent>
								</Card>
							</div>
						</div>
					</div>
				</div>
			</SidebarInset>

			{/* Product Detail Modal */}
			<ProductDetailModal
				product={selectedProduct}
				onClose={() => setSelectedProduct(null)}
			/>
		</SidebarProvider>
	);
}
