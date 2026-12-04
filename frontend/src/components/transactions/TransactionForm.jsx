import { useState } from "react";
import Input from "../common/Input";
import Button from "../common/Button";
import { inputToPaise, paiseToInput } from "../../utils/money";
import { todayInput } from "../../utils/date";
import { getErrorMessage } from "../../utils/errors";

const SUGGESTED_CATEGORIES = {
  income: ["Salary", "Freelancing", "Business", "Investment", "Scholarship", "Other"],
  expense: ["Food", "Transport", "Rent", "Bills", "Shopping", "Health", "Entertainment"],
};

export default function TransactionForm({
  initial = null,
  lockType = false,
  onSubmit,
  onCancel,
  submitLabel,
}) {
  const [type, setType] = useState(initial?.type ?? "expense");
  const [amount, setAmount] = useState(initial ? paiseToInput(initial.amount) : "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [date, setDate] = useState(initial?.date ? initial.date.slice(0, 10) : todayInput());
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const suggestions = SUGGESTED_CATEGORIES[type] ?? [];

  function validate() {
    const next = {};
    const paise = inputToPaise(amount);
    if (paise === null) {
      next.amount = "Enter a valid positive amount (up to 2 decimal places)";
    }
    if (!category.trim()) {
      next.category = "Category is required";
    } else if (category.trim().length > 50) {
      next.category = "Category must be 50 characters or fewer";
    }
    if (description.trim().length > 200) {
      next.description = "Description must be 200 characters or fewer";
    }
    if (!date) {
      next.date = "Date is required";
    }
    setErrors(next);
    return Object.keys(next).length === 0 ? paise : null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const paise = validate();
    if (!paise) return;

    const payload = {
      amount: paise,
      category: category.trim(),
      date,
    };
    if (description.trim()) {
      payload.description = description.trim();
    }

    setSubmitting(true);
    try {
      await onSubmit(type, payload);
    } catch (err) {
      setServerError(getErrorMessage(err, "Failed to save transaction."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-crimson-deep/30 bg-crimson-tint px-3.5 py-2.5 text-xs font-medium text-crimson-deep"
        >
          {serverError}
        </div>
      )}

      {/* Type selector */}
      {!lockType && (
        <div>
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink/85">
            Transaction Type
          </span>
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-hairline bg-subtle p-1">
            <button
              type="button"
              onClick={() => {
                setType("expense");
                setCategory("");
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
                type === "expense"
                  ? "bg-paper text-crimson-deep shadow-xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => {
                setType("income");
                setCategory("");
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
                type === "income"
                  ? "bg-paper text-emerald-deep shadow-xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              Income
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Amount (₹)"
          type="text"
          inputMode="decimal"
          placeholder="e.g. 250.50"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          error={errors.amount}
          required
        />

        <Input
          label="Date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          error={errors.date}
          required
        />
      </div>

      <div>
        <Input
          label="Category"
          type="text"
          placeholder={type === "income" ? "e.g. Salary" : "e.g. Food"}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          error={errors.category}
          required
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {suggestions.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors cursor-pointer ${
                category === cat
                  ? "border-ink bg-ink text-paper"
                  : "border-hairline bg-paper text-muted hover:border-ink/40 hover:text-ink"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <Input
        label="Description (optional)"
        type="text"
        placeholder="Short note about this transaction"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        error={errors.description}
      />

      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          variant={type === "income" ? "accent" : "primary"}
          loading={submitting}
        >
          {submitLabel || (initial ? "Save changes" : `Add ${type}`)}
        </Button>
      </div>
    </form>
  );
}
