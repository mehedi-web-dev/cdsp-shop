"use client";

import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Mail,
  Phone,
  Search,
  UserCheck,
  Users,
  UserX,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  getAdminCustomerById,
  listAdminCustomers,
  updateAdminCustomerStatus,
} from "@/services/adminService";
import type { AdminCustomer, AdminPagination } from "@/types/admin";

export function AdminCustomersView() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [pagination, setPagination] = useState<AdminPagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [selectedCustomer, setSelectedCustomer] =
    useState<AdminCustomer | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  const [confirmTarget, setConfirmTarget] = useState<AdminCustomer | null>(
    null
  );
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;

    listAdminCustomers({
      search: search.trim() || undefined,
      isActive:
        statusFilter === "active"
          ? true
          : statusFilter === "inactive"
            ? false
            : undefined,
      page,
      limit: 10,
      sort: "newest",
    })
      .then((res) => {
        if (!active) return;
        setCustomers(res.customers);
        setPagination(res.pagination);
        setErrorMessage(null);
      })
      .catch((error) => {
        if (!active) return;
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load customers."
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, statusFilter, page, reloadKey]);

  const handleViewCustomer = async (id: string) => {
    setErrorMessage(null);
    setIsLoadingDetail(true);
    try {
      const detail = await getAdminCustomerById(id);
      setSelectedCustomer(detail);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to load customer details."
      );
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleConfirmStatusChange = async () => {
    if (!confirmTarget || isUpdatingStatus) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsUpdatingStatus(true);

    const nextActive = !confirmTarget.isActive;
    try {
      const updated = await updateAdminCustomerStatus(
        confirmTarget._id,
        nextActive
      );
      setSuccessMessage(
        `${updated.name} has been ${updated.isActive ? "activated" : "deactivated"}.`
      );
      if (selectedCustomer?._id === updated._id) {
        setSelectedCustomer(updated);
      }
      setConfirmTarget(null);
      reload();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to update customer status."
      );
      setConfirmTarget(null);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
          Customers
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          View registered customer accounts and manage account activation.
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-zinc-200 bg-white p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setIsLoading(true);
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, email, or phone..."
            aria-label="Search customers"
            className="h-10 w-full rounded-xl border border-zinc-200 bg-stone-50 pl-9 pr-3 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setIsLoading(true);
            setStatusFilter(e.target.value as "all" | "active" | "inactive");
            setPage(1);
          }}
          aria-label="Filter by account status"
          className="h-10 rounded-xl border border-zinc-200 bg-stone-50 px-3 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
        >
          <option value="all">All Account Statuses</option>
          <option value="active">Active Accounts</option>
          <option value="inactive">Inactive Accounts</option>
        </select>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Confirmation Banner */}
      {confirmTarget && (
        <div
          role="alertdialog"
          aria-label="Confirm customer status change"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/40"
        >
          <p className="text-sm font-semibold text-amber-950 dark:text-amber-200">
            {confirmTarget.isActive ? "Deactivate" : "Activate"} account for{" "}
            <span className="underline">{confirmTarget.name}</span> (
            {confirmTarget.email})?
          </p>
          <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
            {confirmTarget.isActive
              ? "Deactivated customers will not be able to sign in or place orders."
              : "Activated customers will regain access to sign in and place orders."}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={isUpdatingStatus}
              onClick={() => void handleConfirmStatusChange()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-zinc-950"
            >
              {isUpdatingStatus && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              <span>Confirm</span>
            </button>
            <button
              type="button"
              disabled={isUpdatingStatus}
              onClick={() => setConfirmTarget(null)}
              className="h-9 rounded-xl border border-zinc-300 bg-white px-4 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Customer Detail Drawer/Card */}
      {(selectedCustomer || isLoadingDetail) && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          {isLoadingDetail ? (
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading customer details...</span>
            </div>
          ) : selectedCustomer ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-zinc-950 dark:text-white">
                    {selectedCustomer.name}
                  </h2>
                  <p className="font-mono text-xs text-zinc-500">
                    ID: {selectedCustomer._id}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  aria-label="Close customer details"
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-zinc-100 pt-4 text-xs sm:grid-cols-3 dark:border-zinc-800">
                <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                  <Mail className="h-4 w-4 text-zinc-400" />
                  <span>{selectedCustomer.email}</span>
                </div>
                <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                  <Phone className="h-4 w-4 text-zinc-400" />
                  <span>{selectedCustomer.phone || "Not provided"}</span>
                </div>
                <div className="text-zinc-500">
                  Registered:{" "}
                  {new Date(selectedCustomer.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-white py-16 dark:border-zinc-800 dark:bg-zinc-900">
          <Loader2 className="h-6 w-6 animate-spin text-zinc-500" />
          <p className="mt-2 text-xs text-zinc-500">Loading customers...</p>
        </div>
      ) : customers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <Users className="mx-auto h-10 w-10 text-zinc-400" />
          <h2 className="mt-3 text-base font-semibold text-zinc-950 dark:text-white">
            No customers found
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Adjust your search or status filter.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-stone-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {customers.map((customer) => (
                  <tr key={customer._id}>
                    <td className="px-4 py-3">
                      <p className="text-xs font-semibold text-zinc-950 dark:text-white">
                        {customer.name}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {customer.email}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-600 dark:text-zinc-400">
                      {customer.phone || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-500">
                      {new Date(customer.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          customer.isActive
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                            : "bg-rose-500/15 text-rose-700 dark:text-rose-400"
                        }`}
                      >
                        {customer.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleViewCustomer(customer._id)}
                          aria-label={`View details for ${customer.name}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Details</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmTarget(customer)}
                          className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                            customer.isActive
                              ? "border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400"
                              : "border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-900 dark:text-emerald-400"
                          }`}
                        >
                          {customer.isActive ? (
                            <>
                              <UserX className="h-3.5 w-3.5" />
                              <span>Deactivate</span>
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3.5 w-3.5" />
                              <span>Activate</span>
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-3 text-xs dark:border-zinc-800">
              <span className="text-zinc-500">
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => {
                    setIsLoading(true);
                    setPage((p) => Math.max(1, p - 1));
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-zinc-200 px-3 font-semibold disabled:opacity-40 dark:border-zinc-700"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => {
                    setIsLoading(true);
                    setPage((p) => p + 1);
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-zinc-200 px-3 font-semibold disabled:opacity-40 dark:border-zinc-700"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
