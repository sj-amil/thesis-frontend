import React from "react";

// This function MUST be the default export and return JSX
export default function SupplierLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<div className="supplier-layout-wrapper w-full min-h-screen">
			{/* You can add a specific Supplier Nav/Sidebar here later */}
			<main>{children}</main>
		</div>
	);
}
