"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
	Eye,
	Search,
	ArrowUp,
	ArrowDown,
	MoreHorizontal,
	Handshake,
	Clock,
	CheckCircle,
	XCircle,
} from "lucide-react";

import { AppSidebar } from "@/components/app-sidebar";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Quotation = {
	id: string;
	quotation_number: string;
	rfq_number: string;
	buyer_company_name: string;
	final_price: number;
	lead_time_days: number;
	moq: number;
	status: "pending" | "reviewed" | "locked" | "accepted" | "rejected";
	submitted_at: string;
};

const MOCK_QUOTATIONS: Quotation[] = [
	{
		id: "qt-1",
		quotation_number: "QT-2026-00456",
		rfq_number: "RFQ-2026-00123",
		buyer_company_name: "Global Retail Corp",
		final_price: 14.38,
		lead_time_days: 21,
		moq: 500,
		status: "locked",
		submitted_at: "2026-06-05T11:20:00Z",
	},
	{
		id: "qt-2",
		quotation_number: "QT-2026-00457",
		rfq_number: "RFQ-2026-00124",
		buyer_company_name: "Nordic Foods AB",
		final_price: 13.92,
		lead_time_days: 28,
		moq: 300,
		status: "pending",
		submitted_at: "2026-06-07T09:15:00Z",
	},
];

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
		month: "short",
		day: "numeric",
	});

const formatCurrency = (amount: number) =>
	new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
		amount,
	);

const getStatusBadge = (status: Quotation["status"]) => {
	const config: Record<
		Quotation["status"],
		{
			variant: "default" | "secondary" | "destructive" | "outline";
			label: string;
		}
	> = {
		pending: { variant: "secondary", label: "Pending" },
		reviewed: { variant: "outline", label: "Reviewed" },
		locked: { variant: "default", label: "Locked" },
		accepted: { variant: "default", label: "Accepted" },
		rejected: { variant: "destructive", label: "Rejected" },
	};
	const cfg = config[status];
	return (
		<Badge variant={cfg.variant} className="text-xs">
			{cfg.label}
		</Badge>
	);
};

export default function SupplierQuotationsPage() {
	const router = useRouter();
	const [quotations, setQuotations] = useState<Quotation[]>(MOCK_QUOTATIONS);
	const [searchQuery, setSearchQuery] = useState("");
	const [activeTab, setActiveTab] = useState<
		"all" | "pending" | "accepted" | "rejected"
	>("all");

	const filteredQuotations = useMemo(() => {
		let result = [...quotations];
		if (activeTab !== "all") {
			result = result.filter((q) => q.status === activeTab);
		}
		if (searchQuery) {
			const query = searchQuery.toLowerCase();
			result = result.filter(
				(q) =>
					q.quotation_number.toLowerCase().includes(query) ||
					q.rfq_number.toLowerCase().includes(query) ||
					q.buyer_company_name.toLowerCase().includes(query),
			);
		}
		return result;
	}, [quotations, activeTab, searchQuery]);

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
										My Quotations
									</h1>
									<p className="text-muted-foreground">
										Track all your submitted quotations
									</p>
								</div>

								<Tabs
									value={activeTab}
									onValueChange={(v: any) => setActiveTab(v)}
								>
									<TabsList className="grid w-full grid-cols-4 md:w-[500px]">
										<TabsTrigger value="all">All</TabsTrigger>
										<TabsTrigger value="pending">Pending</TabsTrigger>
										<TabsTrigger value="accepted">Accepted</TabsTrigger>
										<TabsTrigger value="rejected">Rejected</TabsTrigger>
									</TabsList>

									<div className="mt-4 relative">
										<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
										<Input
											placeholder="Search quotations..."
											className="pl-9"
											value={searchQuery}
											onChange={(e) => setSearchQuery(e.target.value)}
										/>
									</div>

									<TabsContent value={activeTab} className="mt-4">
										<Card>
											<CardHeader className="pb-3">
												<CardTitle>Quotations</CardTitle>
												<CardDescription>
													{filteredQuotations.length} quotations
												</CardDescription>
											</CardHeader>
											<CardContent>
												<div className="rounded-md border">
													<Table>
														<TableHeader>
															<TableRow>
																<TableHead>Quote #</TableHead>
																<TableHead>RFQ Ref</TableHead>
																<TableHead>Buyer</TableHead>
																<TableHead className="text-right">
																	Final Price
																</TableHead>
																<TableHead>Lead Time</TableHead>
																<TableHead>Status</TableHead>
																<TableHead className="text-right">
																	Actions
																</TableHead>
															</TableRow>
														</TableHeader>
														<TableBody>
															{filteredQuotations.length > 0 ? (
																filteredQuotations.map((q) => (
																	<TableRow key={q.id}>
																		<TableCell className="font-mono text-sm">
																			{q.quotation_number}
																		</TableCell>
																		<TableCell className="text-muted-foreground">
																			{q.rfq_number}
																		</TableCell>
																		<TableCell>
																			{q.buyer_company_name}
																		</TableCell>
																		<TableCell className="text-right font-medium">
																			{formatCurrency(q.final_price)}
																		</TableCell>
																		<TableCell>
																			{q.lead_time_days} days
																		</TableCell>
																		<TableCell>
																			{getStatusBadge(q.status)}
																		</TableCell>
																		<TableCell className="text-right">
																			<Button
																				variant="ghost"
																				size="sm"
																				onClick={() =>
																					router.push(
																						`/dashboard/supplier/quotations/${q.id}`,
																					)
																				}
																			>
																				<Eye className="mr-2 h-4 w-4" /> View
																			</Button>
																		</TableCell>
																	</TableRow>
																))
															) : (
																<TableRow>
																	<TableCell
																		colSpan={7}
																		className="h-24 text-center text-muted-foreground"
																	>
																		No quotations found.
																	</TableCell>
																</TableRow>
															)}
														</TableBody>
													</Table>
												</div>
											</CardContent>
										</Card>
									</TabsContent>
								</Tabs>
							</div>
						</div>
					</div>
				</div>
			</SidebarInset>
		</SidebarProvider>
	);
}
