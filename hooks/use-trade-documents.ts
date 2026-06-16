// // hooks/use-trade-documents.ts
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { apiClient } from "@/lib/api";

// // ─────────────────────────────────────────────────────────────
// // 🔹 TYPES (matching your Go structs)
// // ─────────────────────────────────────────────────────────────

// export type RFQ = {
// 	id: number;
// 	rfq_number: string;
// 	buyer_id: number;
// 	buyer_company_name: string;
// 	title: string;
// 	specifications: string;
// 	status: "draft" | "open" | "closed" | "converted" | "cancelled";
// 	deadline: string;
// 	total_items: number;
// 	created_at: string;
// };

// export type Quotation = {
// 	id: number;
// 	quotation_number: string;
// 	rfq_id: number;
// 	rfq_number: string;
// 	supplier_id: number;
// 	supplier_company_name: string;
// 	base_price: number;
// 	margin_pct: number;
// 	final_price: number;
// 	lead_time_days: number;
// 	moq: number;
// 	status: "pending" | "reviewed" | "locked" | "accepted" | "rejected";
// 	submitted_at: string;
// 	locked_at?: string | null;
// };

// export type PurchaseOrder = {
// 	id: number;
// 	po_number: string;
// 	quotation_id: number;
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
// 	delivery_date?: string | null;
// 	created_at: string;
// };

// type ListResponse<T> = {
// 	data: T[];
// 	total: number;
// 	page: number;
// 	limit: number;
// };

// // ─────────────────────────────────────────────────────────────
// // 🔹 RFQ HOOKS
// // ─────────────────────────────────────────────────────────────

// export function useRFQs(filters?: { status?: string; search?: string }) {
// 	const searchParams = new URLSearchParams();
// 	if (filters?.status && filters.status !== "all")
// 		searchParams.set("status", filters.status);
// 	if (filters?.search) searchParams.set("search", filters.search);

// 	return useQuery({
// 		queryKey: ["rfqs", filters],
// 		queryFn: () =>
// 			apiClient.get<ListResponse<RFQ>>(
// 				`/api/v1/rfqs?${searchParams.toString()}`,
// 			),
// 		staleTime: 1000 * 60 * 5, // 5 minutes
// 		retry: 1,
// 	});
// }

// export function useUpdateRFQ() {
// 	const queryClient = useQueryClient();
// 	return useMutation({
// 		mutationFn: ({ id, data }: { id: number; data: Partial<RFQ> }) =>
// 			apiClient.patch<RFQ>(`/api/v1/rfqs/${id}`, data),
// 		onSuccess: (_, { id }) => {
// 			queryClient.invalidateQueries({ queryKey: ["rfqs"] });
// 			queryClient.invalidateQueries({ queryKey: ["rfq", id] });
// 		},
// 	});
// }

// export function useDeleteRFQ() {
// 	const queryClient = useQueryClient();
// 	return useMutation({
// 		mutationFn: (id: number) => apiClient.delete(`/api/v1/rfqs/${id}`),
// 		onSuccess: () => {
// 			queryClient.invalidateQueries({ queryKey: ["rfqs"] });
// 		},
// 	});
// }

// // ─────────────────────────────────────────────────────────────
// // 🔹 QUOTATION HOOKS
// // ─────────────────────────────────────────────────────────────

// export function useQuotations(filters?: { status?: string; search?: string }) {
// 	const searchParams = new URLSearchParams();
// 	if (filters?.status && filters.status !== "all")
// 		searchParams.set("status", filters.status);
// 	if (filters?.search) searchParams.set("search", filters.search);

// 	return useQuery({
// 		queryKey: ["quotations", filters],
// 		queryFn: () =>
// 			apiClient.get<ListResponse<Quotation>>(
// 				`/api/v1/quotations?${searchParams.toString()}`,
// 			),
// 		staleTime: 1000 * 60 * 3,
// 		retry: 1,
// 	});
// }

// export function useLockQuotation() {
// 	const queryClient = useQueryClient();
// 	return useMutation({
// 		mutationFn: (id: number) =>
// 			apiClient.patch<Quotation>(`/api/v1/quotations/${id}/lock`),
// 		onSuccess: (_, id) => {
// 			queryClient.invalidateQueries({ queryKey: ["quotations"] });
// 			queryClient.invalidateQueries({ queryKey: ["quotation", id] });
// 		},
// 	});
// }

// export function useAcceptQuotation() {
// 	const queryClient = useQueryClient();
// 	return useMutation({
// 		mutationFn: (id: number) =>
// 			apiClient.patch<Quotation>(`/api/v1/quotations/${id}/accept`),
// 		onSuccess: (_, id) => {
// 			queryClient.invalidateQueries({ queryKey: ["quotations"] });
// 			queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
// 		},
// 	});
// }

// export function useDeleteQuotation() {
// 	const queryClient = useQueryClient();
// 	return useMutation({
// 		mutationFn: (id: number) => apiClient.delete(`/api/v1/quotations/${id}`),
// 		onSuccess: () => {
// 			queryClient.invalidateQueries({ queryKey: ["quotations"] });
// 		},
// 	});
// }

// // ─────────────────────────────────────────────────────────────
// // 🔹 PURCHASE ORDER HOOKS
// // ─────────────────────────────────────────────────────────────

// export function usePurchaseOrders(filters?: {
// 	status?: string;
// 	search?: string;
// }) {
// 	const searchParams = new URLSearchParams();
// 	if (filters?.status && filters.status !== "all")
// 		searchParams.set("status", filters.status);
// 	if (filters?.search) searchParams.set("search", filters.search);

// 	return useQuery({
// 		queryKey: ["purchase-orders", filters],
// 		queryFn: () =>
// 			apiClient.get<ListResponse<PurchaseOrder>>(
// 				`/api/v1/purchase-orders?${searchParams.toString()}`,
// 			),
// 		staleTime: 1000 * 60 * 2,
// 		retry: 1,
// 	});
// }

// export function useUpdatePurchaseOrder() {
// 	const queryClient = useQueryClient();
// 	return useMutation({
// 		mutationFn: ({ id, data }: { id: number; data: Partial<PurchaseOrder> }) =>
// 			apiClient.patch<PurchaseOrder>(`/api/v1/purchase-orders/${id}`, data),
// 		onSuccess: (_, { id }) => {
// 			queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
// 			queryClient.invalidateQueries({ queryKey: ["purchase-order", id] });
// 		},
// 	});
// }

// export function useDeletePurchaseOrder() {
// 	const queryClient = useQueryClient();
// 	return useMutation({
// 		mutationFn: (id: number) =>
// 			apiClient.delete(`/api/v1/purchase-orders/${id}`),
// 		onSuccess: () => {
// 			queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
// 		},
// 	});
// }
