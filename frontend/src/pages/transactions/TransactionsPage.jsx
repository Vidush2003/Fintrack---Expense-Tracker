import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { useTransactions } from "../../hooks/useTransactions";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../utils/errors";
import { formatINR } from "../../utils/money";
import TransactionFilters from "../../components/transactions/TransactionFilters";
import TransactionLedger from "../../components/transactions/TransactionLedger";
import TransactionForm from "../../components/transactions/TransactionForm";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Button from "../../components/common/Button";

export default function TransactionsPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [month, setMonth] = useState("");
  const [category, setCategory] = useState("");
  const [sortBy, setSortBy] = useState("date-desc");

  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { items, categories, loading, error, editTransaction, removeTransaction } =
    useTransactions({ month, category, typeFilter });

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? items.filter(
          (tx) =>
            tx.category.toLowerCase().includes(q) ||
            (tx.description && tx.description.toLowerCase().includes(q)),
        )
      : items;

    return [...filtered].sort((a, b) => {
      if (sortBy === "date-asc") return new Date(a.date) - new Date(b.date);
      if (sortBy === "amount-desc") return b.amount - a.amount;
      if (sortBy === "amount-asc") return a.amount - b.amount;
      return new Date(b.date) - new Date(a.date);
    });
  }, [items, search, sortBy]);

  async function handleEditSave(type, payload) {
    await editTransaction(type, editing.id, payload);
    toast("Transaction updated", "success");
    setEditing(null);
  }

  async function handleConfirmDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await removeTransaction(deleting.type, deleting.id);
      toast("Transaction deleted", "success");
      setDeleting(null);
    } catch (err) {
      toast(getErrorMessage(err, "Failed to delete transaction"), "error");
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            Financial Ledger
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Transactions
          </h1>
        </div>

        <Link to="/transactions/new">
          <Button variant="accent" size="sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            New transaction
          </Button>
        </Link>
      </div>

      <TransactionFilters
        search={search}
        onSearchChange={setSearch}
        typeFilter={typeFilter}
        onTypeChange={setTypeFilter}
        month={month}
        onMonthChange={setMonth}
        category={category}
        onCategoryChange={setCategory}
        categories={categories}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onClear={() => {
          setSearch("");
          setTypeFilter("all");
          setMonth("");
          setCategory("");
        }}
      />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-crimson-deep/30 bg-crimson-tint px-4 py-3 text-sm font-medium text-crimson-deep"
        >
          {error}
        </div>
      )}

      <TransactionLedger
        items={filteredAndSorted}
        loading={loading}
        onEdit={(tx) => setEditing(tx)}
        onDelete={(tx) => setDeleting(tx)}
      />

      {/* Edit Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Edit ${editing?.type ?? "transaction"}`}
        subtitle="Update amount, category, description, or date."
      >
        {editing && (
          <TransactionForm
            initial={editing}
            lockType
            onSubmit={handleEditSave}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
        title="Delete transaction?"
        message={
          deleting
            ? `This will permanently remove the ${deleting.type} entry "${deleting.description || deleting.category}" (${formatINR(deleting.amount)}).`
            : ""
        }
      />
    </div>
  );
}
