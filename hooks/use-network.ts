// // hooks/use-network.ts
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { apiClient } from "@/lib/api";

// // ─────────────────────────────────────────────────────────────
// // 🔹 TYPES (EXACTLY matching your Go structs)
// // ─────────────────────────────────────────────────────────────

// export type Supplier = {
// 	id: number;
// 	user_id: number; // Matches Go: UserID
// 	company_name: string;
// 	contact_info: string;
// 	address: string;
// 	compliance_docs_url: string; // Matches Go: ComplianceDocs (with omitempty)
// 	is_verified: boolean;
// 	rating: number; // Matches Go: Rating decimal(3,2)
// 	created_at: string;
// 	updated_at: string;
// };

// export type Buyer = {
// 	id: number;
// 	user_id: number; // Matches Go: UserID
// 	company_name: string;
// 	contact_info: string;
// 	trade_license_url: string; // ✅ ADDED: Matches Go: TradeLicense
// 	is_verified: boolean;
// 	created_at: string;
// 	updated_at: string;
// };

// type ListResponse<T> = {
// 	data: T[];
// 	total: number;
// 	page: number;
// 	limit: number;
// };
// // ─────────────────────────────────────────────────────────────
// // 🔹 SUPPLIER HOOKS
// // ─────────────────────────────────────────────────────────────

// export function useSuppliers(filters?: {
// 	verified?: boolean;
// 	search?: string;
// }) {
// 	const searchParams = new URLSearchParams();
// 	if (filters?.verified !== undefined)
// 		searchParams.set("verified", String(filters.verified));
// 	if (filters?.search) searchParams.set("search", filters.search);

// 	return useQuery({
// 		queryKey: ["suppliers", filters],
// 		queryFn: () =>
// 			apiClient.get<ListResponse<Supplier>>(
// 				`/all-supplier?${searchParams.toString()}`,
// 			),
// 		staleTime: 1000 * 60 * 5, // 5 minutes
// 		retry: 1,
// 	});
// }

// export function useUpdateSupplier() {
// 	const queryClient = useQueryClient();
// 	return useMutation({
// 		mutationFn: ({ id, data }: { id: number; data: Partial<Supplier> }) =>
// 			apiClient.patch<Supplier>(`/edit-supplier${id}`, data),
// 		onSuccess: (_, { id }) => {
// 			queryClient.invalidateQueries({ queryKey: ["suppliers"] });
// 			queryClient.invalidateQueries({ queryKey: ["supplier", id] });
// 		},
// 	});
// }

// export function useDeleteSupplier() {
// 	const queryClient = useQueryClient();
// 	return useMutation({
// 		mutationFn: (id: number) => apiClient.delete(`/delete-supplier/${id}`),
// 		onSuccess: () => {
// 			queryClient.invalidateQueries({ queryKey: ["suppliers"] });
// 		},
// 	});
// }

// // ─────────────────────────────────────────────────────────────
// // 🔹 BUYER HOOKS
// // ─────────────────────────────────────────────────────────────

// export function useBuyers(filters?: { verified?: boolean; search?: string }) {
// 	const searchParams = new URLSearchParams();
// 	if (filters?.verified !== undefined)
// 		searchParams.set("verified", String(filters.verified));
// 	if (filters?.search) searchParams.set("search", filters.search);

// 	return useQuery({
// 		queryKey: ["buyers", filters],
// 		queryFn: () =>
// 			apiClient.get<ListResponse<Buyer>>(
// 				`/all-buyer?${searchParams.toString()}`,
// 			),
// 		staleTime: 1000 * 60 * 5,
// 		retry: 1,
// 	});
// }

// export function useUpdateBuyer() {
// 	const queryClient = useQueryClient();
// 	return useMutation({
// 		mutationFn: ({ id, data }: { id: number; data: Partial<Buyer> }) =>
// 			apiClient.patch<Buyer>(`/edit-buyer/${id}`, data),
// 		onSuccess: (_, { id }) => {
// 			queryClient.invalidateQueries({ queryKey: ["buyers"] });
// 			queryClient.invalidateQueries({ queryKey: ["buyer", id] });
// 		},
// 	});
// }

// export function useDeleteBuyer() {
// 	const queryClient = useQueryClient();
// 	return useMutation({
// 		mutationFn: (id: number) => apiClient.delete(`/delete-buyer/${id}`),
// 		onSuccess: () => {
// 			queryClient.invalidateQueries({ queryKey: ["buyers"] });
// 		},
// 	});
// }
