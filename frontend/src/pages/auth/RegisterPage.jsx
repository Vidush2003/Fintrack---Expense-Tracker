import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Eye, EyeOff, ShieldCheck } from "lucide-react";
import AuthLayout from "../../layouts/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../utils/errors";
import { validateEmail } from "../../utils/validation";

const PASSWORD_RULES = [
  { key: "length", label: "8–72 characters", test: (p) => p.length >= 8 && p.length <= 72 },
  { key: "upper", label: "One uppercase letter (A–Z)", test: (p) => /[A-Z]/.test(p) },
  { key: "lower", label: "One lowercase letter (a–z)", test: (p) => /[a-z]/.test(p) },
  { key: "number", label: "One number (0–9)", test: (p) => /\d/.test(p) },
  { key: "special", label: "One special character (!@#$...)", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const ruleResults = useMemo(
    () => PASSWORD_RULES.map((rule) => ({ ...rule, passed: rule.test(password) })),
    [password],
  );
  const passedCount = ruleResults.filter((r) => r.passed).length;
  const isStrongPassword = passedCount === PASSWORD_RULES.length;

  const strengthLabel =
    passedCount <= 2 ? "Weak" : passedCount <= 4 ? "Moderate" : "Strong";
  const strengthColor =
    passedCount <= 2
      ? "bg-crimson-deep"
      : passedCount <= 4
        ? "bg-brass"
        : "bg-emerald-deep";

  function validate() {
    const next = {};
    if (!name.trim()) next.name = "Full name is required";
    else if (name.trim().length > 50) next.name = "Name must be 50 characters or fewer";

    const emailErr = validateEmail(email);
    if (emailErr) next.email = emailErr;
    if (!isStrongPassword) {
      next.password = "Password must meet all security requirements below";
    }
    if (confirmPassword !== password) {
      next.confirmPassword = "Passwords do not match";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function blockClipboard(e) {
    e.preventDefault();
    if (e.type === "paste") {
      toast("Copy/paste is disabled for password fields", "info");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      toast("Account created successfully", "success");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err, "Could not create account."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start tracking your income, expenses, and monthly savings."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-crimson-deep/30 bg-crimson-tint px-3.5 py-2.5 text-xs font-medium text-crimson-deep"
          >
            {serverError}
          </div>
        )}

        <Input
          label="Full Name"
          type="text"
          autoComplete="name"
          placeholder="Enter your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          required
        />

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          required
        />

        <div className="space-y-2.5">
          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Create a strong password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onCopy={blockClipboard}
            onPaste={blockClipboard}
            onCut={blockClipboard}
            error={errors.password}
            required
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="rounded p-1 text-muted hover:text-ink cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          {/* Password Security Strength Meter */}
          <div className="rounded-xl border border-hairline bg-canvas p-3 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-ink/80">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-deep" aria-hidden="true" />
                Password strength
              </span>
              <span className="font-semibold text-ink">
                {password ? strengthLabel : "—"}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1" aria-hidden="true">
              {PASSWORD_RULES.map((rule, idx) => (
                <div
                  key={rule.key}
                  className={`h-1.5 rounded-full transition-colors ${
                    password && idx < passedCount ? strengthColor : "bg-hairline"
                  }`}
                />
              ))}
            </div>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]">
              {ruleResults.map((rule) => (
                <li
                  key={rule.key}
                  className={`flex items-center gap-1.5 ${
                    rule.passed ? "text-emerald-deep font-medium" : "text-muted"
                  }`}
                >
                  <Check
                    className={`h-3 w-3 shrink-0 ${rule.passed ? "opacity-100" : "opacity-30"}`}
                    aria-hidden="true"
                  />
                  <span>{rule.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Input
          label="Confirm Password"
          type={showConfirmPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Confirm your password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          onCopy={blockClipboard}
          onPaste={blockClipboard}
          onCut={blockClipboard}
          error={errors.confirmPassword}
          required
          rightElement={
            <button
              type="button"
              onClick={() => setShowConfirmPassword((s) => !s)}
              aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
              className="rounded p-1 text-muted hover:text-ink cursor-pointer"
            >
              {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />

        <Button type="submit" loading={submitting} className="w-full mt-2" size="lg">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-muted">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-emerald-deep hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
