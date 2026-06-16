// // hooks/use-rfqs.ts
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { apiClient } from "@/lib/api";

// // Types matching your Go structs
// export type RFQItem = {
// 	id?: number;
// 	rfq_id?: number;
// 	line_number: number;
// 	description: string;
// 	quantity: number;
// 	taxable: boolean;
// 	unit_price?: number | null;
// 	amount?: number;
// };

// export type RFQ = {
// 	id: number;
// 	rfq_number: string;
// 	buyer_id: number;
// 	buyer_company_name: string;
// 	buyer_address: string;
// 	buyer_contact_info: string;
// 	supplier_company_name?: string;
// 	supplier_address?: string;
// 	supplier_contact_info?: string;
// 	po_number?: string;
// 	ship_date?: string | null;
// 	ship_via?: string;
// 	fob_point?: string;
// 	payment_terms?: string;
// 	quote_valid_until?: string | null;
// 	status: "draft" | "open" | "closed" | "converted" | "cancelled";
// 	comments?: string;
// 	special_instructions: string;
// 	items: RFQItem[];
// 	created_at: string;
// 	updated_at: string;
// 	created_by: number;
// };

// type RFQListResponse = {
// 	data: RFQ[];
// 	total: number;
// 	page: number;
// 	limit: number;
// };

// // 🔹 Query: Fetch RFQs list with optional filters
// export function useRFQs(filters?: {
// 	status?: string;
// 	search?: string;
// 	page?: number;
// 	limit?: number;
// }) {
// 	const searchParams = new URLSearchParams();
// 	if (filters?.status) searchParams.set("status", filters.status);
// 	if (filters?.search) searchParams.set("search", filters.search);
// 	if (filters?.page) searchParams.set("page", String(filters.page));
// 	if (filters?.limit) searchParams.set("limit", String(filters.limit));

// 	return useQuery({
// 		queryKey: ["rfqs", filters],
// 		queryFn: () =>
// 			apiClient.get<RFQListResponse>(`/api/v1/rfqs?${searchParams.toString()}`),
// 		staleTime: 1000 * 60 * 5, // 5 minutes
// 		retry: 1,
// 	});
// }

// // 🔹 Query: Fetch single RFQ by ID
// export function useRFQ(id: number | null) {
// 	return useQuery({
// 		queryKey: ["rfq", id],
// 		queryFn: () => apiClient.get<RFQ>(`/api/v1/rfqs/${id}`),
// 		enabled: !!id, // Only fetch if ID exists
// 		staleTime: 1000 * 60 * 2, // 2 minutes
// 	});
// }

// // 🔹 Mutation: Create new RFQ
// export function useCreateRFQ() {
// 	const queryClient = useQueryClient();

// 	return useMutation({
// 		mutationFn: (data: Omit<RFQ, "id" | "created_at" | "updated_at">) =>
// 			apiClient.post<RFQ>("/api/v1/rfqs", data),

// 		onSuccess: () => {
// 			// Invalidate RFQ list cache to trigger refetch
// 			queryClient.invalidateQueries({ queryKey: ["rfqs"] });
// 		},
// 	});
// }

// // 🔹 Mutation: Update RFQ
// export function useUpdateRFQ() {
// 	const queryClient = useQueryClient();

// 	return useMutation({
// 		mutationFn: ({ id, data }: { id: number; data: Partial<RFQ> }) =>
// 			apiClient.patch<RFQ>(`/api/v1/rfqs/${id}`, data),

// 		onSuccess: (_, variables) => {
// 			// Invalidate both list and detail cache
// 			queryClient.invalidateQueries({ queryKey: ["rfqs"] });
// 			queryClient.invalidateQueries({ queryKey: ["rfq", variables.id] });
// 		},
// 	});
// }
