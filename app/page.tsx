// app/page.tsx
import Link from "next/link";

export default function LandingPage() {
	return (
		<main className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
			<div className="max-w-3xl w-full text-center space-y-8 py-12">
				{/* Title & Subtitle */}
				<div className="space-y-2">
					<h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-gray-900">
						Managed B2B Marketplace
					</h1>
					<p className="text-lg sm:text-xl text-gray-600 font-medium">
						A Digital Trading House for Global Sourcing
					</p>
				</div>

				{/* Project Description */}
				<p className="text-base sm:text-lg text-gray-700 max-w-2xl mx-auto leading-relaxed">
					Connecting international buyers with verified Bangladeshi
					manufacturers through active platform management. Streamline RFQs,
					ensure quality compliance, track production in real-time, and simplify
					export documentation—all in one secure workspace.
				</p>

				{/* Key Features Grid */}
				<div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
					{features.map((feature, idx) => (
						<div
							key={idx}
							className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
						>
							<p className="text-sm font-semibold text-gray-800">{feature}</p>
						</div>
					))}
				</div>

				{/* CTA Buttons */}
				<div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
					<Link
						href="/login"
						className="w-full sm:w-auto px-8 py-3 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
					>
						Log In
					</Link>
					<Link
						href="/register"
						className="w-full sm:w-auto px-8 py-3 bg-white text-gray-900 font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-gray-300"
					>
						Sign Up
					</Link>
				</div>

				{/* Footer Note */}
				<p className="text-xs text-gray-500 pt-2">
					Built with Next.js, Go & PostgreSQL • Brac University Thesis Project
					2026
				</p>
			</div>
		</main>
	);
}

const features = [
	"Digital Trading House",
	"Verified Suppliers",
	"RFQ & Quotations",
	"Production Tracking",
];
