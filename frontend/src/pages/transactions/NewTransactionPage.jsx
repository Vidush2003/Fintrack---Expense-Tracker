import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { createIncome } from "../../api/income.api";
import { createExpense } from "../../api/expense.api";
import { useToast } from "../../context/ToastContext";
import TransactionForm from "../../components/transactions/TransactionForm";

export default function NewTransactionPage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  async function handleSubmit(type, payload) {
    if (type === "income") {
      await createIncome(payload);
    } else {
      await createExpense(payload);
    }
    toast(`${type === "income" ? "Income" : "Expense"} recorded`, "success");
    navigate("/transactions");
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link
          to="/transactions"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to ledger
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">
          Record Transaction
        </h1>
        <p className="mt-1 text-sm text-muted">
          Add a new income or expense entry to your FinTrack ledger.
        </p>
      </div>

      <div className="rounded-2xl border border-hairline bg-paper p-6 sm:p-8 shadow-xs">
        <TransactionForm
          onSubmit={handleSubmit}
          onCancel={() => navigate("/transactions")}
        />
      </div>
    </div>
  );
}
