// app/blog/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import { AppSidebar, type SidebarNavItem } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import { responseCookiesToRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";
import { Jsx01FreeIcons } from "@hugeicons/core-free-icons";
import axios from "axios";

// ─────────────────────────────────────────────────────────────
// 🔹 TYPES & MOCK DATA
// ─────────────────────────────────────────────────────────────

// type BlogPost = {
// 	id: string;
// 	title: string;
// 	content: string;
// };

const getBlogs = async () => {
	const response = await axios.get("http://127.0.0.1:8000/all-blogs");
	return response?.data?.blog_records || [];
};

// const BLOG_POSTS: BlogPost[] = [
// 	{
// 		id: "1",
// 		title:
// 			"How Our Platform Simplifies Export Documentation for Bangladeshi SMEs",
// 		content:
// 			"Learn how our digital trading house automates bills of lading, certificates of origin, and compliance docs to reduce export delays.",
// 	},
// 	{
// 		id: "2",
// 		title: "5 Tips for Finding Verified International Buyers",
// 		content:
// 			"Discover practical strategies to connect with serious buyers while avoiding scams and time-wasters in global sourcing.",
// 	},
// 	{
// 		id: "3",
// 		title: "Platform Update: Real-Time Production Tracking Now Live",
// 		content:
// 			"Suppliers can now update production milestones in real-time, giving buyers full visibility into manufacturing progress.",
// 	},
// 	{
// 		id: "4",
// 		title: "Success Story: How OceanFresh Exports Scaled to 3 New Markets",
// 		content:
// 			"A case study on how a Chittagong-based supplier used our platform to reach verified buyers in Europe and North America.",
// 	},
// ];

// ─────────────────────────────────────────────────────────────
// 🔹 SIDEBAR MENU
// ─────────────────────────────────────────────────────────────

const BLOG_MENU: SidebarNavItem[] = [
	{ title: "Dashboard", url: "/dashboard", icon: "layout-dashboard" },
	{ title: "Blog", url: "/blog", icon: "newspaper", active: true },
	{ title: "Resources", url: "/resources", icon: "folder" },
	{ title: "Settings", url: "/settings", icon: "settings" },
];

// ─────────────────────────────────────────────────────────────
// 🔹 MAIN PAGE COMPONENT
// ─────────────────────────────────────────────────────────────

export default function BlogPage() {
	const {
		data: blogs = [],
		isError,
		error,
	} = useQuery({
		queryKey: ["blogs"],
		queryFn: getBlogs,
	});

	if (isError) {
		return (
			<div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 text-center">
				Failed to load blogs:{" "}
				{error instanceof Error ? error.message : "Unknown error"}
			</div>
		);
	}
	// const [apiData, setApiData] = useState([]);

	// useEffect(() => {
	// 	const fetchData = async () => {
	// 		try {
	// 			const apiUrl = "http://127.0.0.1:8000/all-blogs";
	// 			const response = await axios.get(apiUrl);

	// 			if (response.status === 200) {
	// 				setApiData(response?.data?.blog_records);
	// 			}
	// 		} catch (error) {
	// 			console.log(error.response);
	// 		}
	// 	};
	// 	fetchData();
	// 	return () => {};
	// }, []);

	// console.log(apiData);

	const [searchQuery, setSearchQuery] = useState("");
	const router = useRouter();

	// const filteredPosts = apiData.filter(
	// 	(apiData) =>
	// 		apiData.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
	// 		apiDatadata.content.toLowerCase().includes(searchQuery.toLowerCase()),
	// );

	return (
		<SidebarProvider
			style={
				{
					"--sidebar-width": "calc(var(--spacing) * 72)",
					"--header-height": "calc(var(--spacing) * 12)",
				} as React.CSSProperties
			}
		>
			<AppSidebar variant="inset" items={BLOG_MENU} userRole="user" />
			<SidebarInset>
				<SiteHeader />
				<div className="flex flex-1 flex-col">
					<div className="@container/main flex flex-1 flex-col gap-2">
						<div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
							{/* Header */}
							<div className="px-4 lg:px-6">
								<h1 className="text-2xl font-bold tracking-tight">Blog</h1>
							</div>

							{/* Search */}
							<div className="px-4 lg:px-6">
								<div className="relative max-w-md">
									<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
									<Input
										placeholder="Search posts..."
										className="pl-9"
										value={searchQuery}
										onChange={(e) => setSearchQuery(e.target.value)}
									/>
								</div>
							</div>

							{/* Blog Table */}
							<div className="px-4 lg:px-6">
								<Card>
									<CardHeader>
										<CardTitle>Articles</CardTitle>
									</CardHeader>
									<CardContent>
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead className="w-[80px]">ID</TableHead>
													<TableHead>Title</TableHead>
													<TableHead>Content</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{/* {filteredPosts.length > 0 ? (
													filteredPosts.map((data) => (
														<TableRow
															key={data.id}
															className="cursor-pointer hover:bg-muted/50"
															onClick={() => router.push(`/blog/${data.id}`)}
														>
															<TableCell className="font-mono text-sm">
																{JSON.stringify(data)}
															</TableCell>
															<TableCell className="font-medium">
																{JSON.stringify(data)}
															</TableCell>
															<TableCell className="text-muted-foreground line-clamp-2">
																{JSON.stringify(data)}
															</TableCell>
														</TableRow>
													))
												) : (
													<TableRow>
														<TableCell
															colSpan={3}
															className="h-24 text-center text-muted-foreground"
														>
															No posts found.
														</TableCell>
													</TableRow>
												)} */}
												{blogs.length > 0 ? (
													blogs.map((blog: any) => (
														<TableRow key={blog.id}>
															<TableCell className="font-mono text-sm">
																{blog.id}
															</TableCell>
															<TableCell className="font-medium">
																{blog.title}
															</TableCell>
															<TableCell className="text-muted-foreground line-clamp-2">
																{blog.contnet}
															</TableCell>
														</TableRow>
													))
												) : (
													<TableRow>
														<TableCell
															colSpan={3}
															className="h-24 text-center text-muted-foreground"
														>
															No posts found.
														</TableCell>
													</TableRow>
												)}
											</TableBody>
										</Table>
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
