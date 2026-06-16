// // hooks/use-quotations.ts
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { apiClient } from "@/lib/api";

// export type Quotation = {
//   id: number;
//   quotation_number: string;
//   rfq_id: number;
//   rfq_number: string;
//   supplier_id: number;
//   supplier_company_name: string;
//   base_price: number;
//   margin_pct: number;
//   final_price: number;
//   lead_time_days: number;
//   moq: number;
//   status: "pending" | "reviewed" | "locked" | "accepted" | "rejected";
//   submitted_at: string;
//   locked_at?: string | null;
//   accepted_at?: string | null;
//   rejected_reason?: string;
// };

// // 🔹 Query: Fetch quotations for a specific RFQ
// export function useQuotations(rfqId: number | null) {
//   return useQuery({
//     queryKey: ["quotations", rfqId],
//     queryFn: () =>
//       apiClient.get<{ data: Quotation[] }>(
//         rfqId ? `/api/v1/rfqs/${rfqId}/quotations` : "/api/v1/quotations"
//       ),
//     enabled: !!rfqId,
//     staleTime: 1000 * 60 * 3,
//   });
// }

// // 🔹 Mutation: Submit new quotation
// export function useSubmitQuotation() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (data: Omit<Quotation, "id" | "submitted_at">) =>
//       apiClient.post<Quotation>("/api/v1/quotations", data),

//     onSuccess: (_, variables) => {
//       queryClient.invalidateQueries({ queryKey: ["quotations", variables.rfq_id] });
//       queryClient.invalidateQueries({ queryKey: ["rfqs"] });
//     },
//   });
// }

// // 🔹 Mutation: Accept quotation (converts to PO)
// export function useAcceptQuotation() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (id: number) =>
//       apiClient.patch<Quotation>(`/api/v1/quotations/${id}/accept`),

//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["quotations"] });
//       queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
//     },
//   });
// }
