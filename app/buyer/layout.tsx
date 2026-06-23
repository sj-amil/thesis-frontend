// import React from "react";

// //This function MUST be the default export and return JSX
// export default function SupplierLayout({
// 	children,
// }: Readonly<{
// 	children: React.ReactNode;
// }>) {
// 	return (
// 		<div className="supplier-layout-wrapper w-full min-h-screen">
// 			{/* You can add a specific Supplier Nav/Sidebar here later */}
// 			<main>{children}</main>
// 		</div>
// 	);
// }

import React from "react";
import {
	SidebarProvider,
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarTrigger,
} from "@/components/ui/sidebar";
import {
	LayoutDashboard,
	Users,
	Settings,
	Package,
	PackageSearch,
} from "lucide-react";

// 1. Define your buyer navigation links
const buyerNavItems = [
	{ title: "Dashboard", url: "/buyer", icon: LayoutDashboard },
	{ title: "RFQs", url: "/buyer/rfqs", icon: Package },
	{ title: "Quotations", url: "/buyer/quotes", icon: Settings },
	{ title: "Orders", url: "/buyer/orders", icon: Users },
	{ title: "Products", url: "/buyer/products", icon: PackageSearch },
];

export default function BuyerLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		// 2. Wrap everything in SidebarProvider to manage states
		<SidebarProvider>
			<div className="buyer-layout-wrapper flex w-full min-h-screen">
				{/* 3. The Sidebar Component */}
				<Sidebar>
					<SidebarContent>
						<SidebarGroup>
							<SidebarGroupLabel>Buyer Portal</SidebarGroupLabel>
							<SidebarGroupContent>
								<SidebarMenu>
									{buyerNavItems.map((item) => (
										<SidebarMenuItem key={item.title}>
											<SidebarMenuButton asChild>
												<a href={item.url} className="flex items-center gap-2">
													<item.icon className="h-4 w-4" />
													<span>{item.title}</span>
												</a>
											</SidebarMenuButton>
										</SidebarMenuItem>
									))}
								</SidebarMenu>
							</SidebarGroupContent>
						</SidebarGroup>
					</SidebarContent>
				</Sidebar>

				{/* 4. The Main Content Area */}
				<main className="flex-1 p-6">
					{/* SidebarTrigger adds a button to open/close the sidebar */}
					{/* <div className="mb-4">
						<SidebarTrigger />
					</div> */}
					{children}
				</main>
			</div>
		</SidebarProvider>
	);
}

// import React from "react";
// import { AppSidebar } from "@/components/app-sidebar"; // Adjust this import path to your actual sidebar file path
// import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

// export default function BuyerLayout({
// 	children,
// }: Readonly<{
// 	children: React.ReactNode;
// }>) {
// 	return (
// 		// 1. Wrap the entire layout in SidebarProvider so AppSidebar can access collapse state
// 		<SidebarProvider>
// 			<div className="supplier-layout-wrapper flex w-full min-h-screen">
// 				{/* 2. Mount your existing component and specify the role */}
// 				<AppSidebar userRole="buyer" />

// 				{/* 3. Wrap your main page content */}
// 				<main className="flex-1 p-6">
// 					{/* 4. Optional: Adds a persistent menu button to toggle the sidebar */}
// 					{/* <div className="mb-4">
// 						<SidebarTrigger />
// 					</div> */}

// 					{children}
// 				</main>
// 			</div>
// 		</SidebarProvider>
// 	);
// }
