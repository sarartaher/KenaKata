"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { BD_DISTRICTS } from "@/lib/districts";
import { getDashboardHome } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Dhaka");
  const [role, setRole] = useState("user");
  const [farmName, setFarmName] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session?.user) {
      router.replace(getDashboardHome(session.user.role));
    }
  }, [session, router]);

  function validatePassword(pw) {
    if (pw.length < 6) return "Password must be at least 6 characters.";
    if (!/[A-Z]/.test(pw)) return "Password must include at least one uppercase letter.";
    if (!/[a-z]/.test(pw)) return "Password must include at least one lowercase letter.";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const pwErr = validatePassword(password);
    setPasswordError(pwErr);
    if (pwErr) return;

    if (role === "operator" && !farmName.trim()) {
      toast.error("Farm / Group Name is required for operators.");
      return;
    }

    setLoading(true);
    try {
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        role: role === "operator" ? "operator" : "user",
        phone: phone.trim(),
        district,
        farmName: role === "operator" ? farmName.trim() : "",
      });

      if (result.error) {
        toast.error(result.error.message || "Registration failed.");
        return;
      }

      toast.success("Account created!");
      router.push(getDashboardHome(role));
      router.refresh();
    } catch {
      toast.error("Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-lg flex-col justify-center px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Create your KrishiHaat account
        </h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Account Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("user")}
                className={`h-10 rounded-lg border text-sm font-medium transition ${
                  role === "user"
                    ? "border-primary bg-accent-soft text-primary"
                    : "border-input bg-background text-muted-foreground"
                }`}
              >
                Buyer (User)
              </button>
              <button
                type="button"
                onClick={() => setRole("operator")}
                className={`h-10 rounded-lg border text-sm font-medium transition ${
                  role === "operator"
                    ? "border-primary bg-accent-soft text-primary"
                    : "border-input bg-background text-muted-foreground"
                }`}
              >
                Farmer Group (Operator)
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="reg-name" className="mb-1.5 block text-sm font-medium text-foreground">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>

          {role === "operator" && (
            <div>
              <label htmlFor="reg-farm" className="mb-1.5 block text-sm font-medium text-foreground">
                Farm / Cooperative Name
              </label>
              <input
                id="reg-farm"
                type="text"
                required
                placeholder="e.g. Barind Mango Growers"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>
          )}

          <div>
            <label htmlFor="reg-email" className="mb-1.5 block text-sm font-medium text-foreground">
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="mb-1.5 block text-sm font-medium text-foreground">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) setPasswordError(validatePassword(e.target.value));
              }}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
            {passwordError && (
              <p className="mt-1 text-xs text-destructive">{passwordError}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-phone" className="mb-1.5 block text-sm font-medium text-foreground">
                Phone
              </label>
              <input
                id="reg-phone"
                type="tel"
                required
                placeholder="017XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="reg-district" className="mb-1.5 block text-sm font-medium text-foreground">
                District
              </label>
              <select
                id="reg-district"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                {BD_DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary underline">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}
