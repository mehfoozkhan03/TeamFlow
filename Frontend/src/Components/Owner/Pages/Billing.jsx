
import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  CreditCard,
  Receipt,
  Wallet,
  CalendarDays,
  Download,
  RefreshCw,
  XCircle,
} from "lucide-react";

import PageHeader from "../Components/PageHeader";
import {
  getOrganizationSubscription,
  getActivePlans,
  cancelOrganizationSubscription,
} from "../../../Services/OwnerServices";

export const Billing = () => {
  const { organizationId } = useOutletContext();

  const [subscription, setSubscription] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");

  const fetchBillingData = async () => {
    try {
      setLoading(true);
      setError("");

      const [subscriptionResult, plansResult] = await Promise.allSettled([
        getOrganizationSubscription(organizationId),
        getActivePlans(),
      ]);

      if (subscriptionResult.status === "fulfilled") {
        setSubscription(subscriptionResult.value?.subscription || null);
      } else {
        const status = subscriptionResult.reason?.response?.status;

        if (status === 404) {
          setSubscription(null);
        } else {
          throw subscriptionResult.reason;
        }
      }

      if (plansResult.status === "fulfilled") {
        const result = plansResult.value;
        setPlans(result?.plans || result?.data || []);
      } else {
        console.error("Failed to load plans:", plansResult.reason);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load billing information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (organizationId) fetchBillingData();
  }, [organizationId]);

  const handleCancelSubscription = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this subscription immediately?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setMessage("");

      const result = await cancelOrganizationSubscription(organizationId, true);

      setSubscription(result.subscription || null);
      setMessage(result.message || "Subscription canceled successfully.");
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to cancel subscription."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const currentPlan = subscription?.plan;
  const isActive = ["active", "trialing"].includes(subscription?.status);
  const canCancel =
    subscription &&
    !["canceled", "expired"].includes(subscription.status);

  const formatPrice = (plan) => {
    if (plan?.price == null) return "Price not available";

    const currency = plan.currency || "INR";

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(plan.price);
  };

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <RefreshCw className="animate-spin text-purple-600" size={28} />
      </div>
    );
  }

  return (
    <div className="space-y-6 px-4 py-4">
      <PageHeader
        title="Subscription & Billing"
        description="Manage your organization subscription and plans."
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* CURRENT SUBSCRIPTION */}
        <div className="rounded-2xl border border-purple-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Current Plan</h2>
            <CreditCard className="text-purple-600" />
          </div>

          {subscription ? (
            <>
              <h3 className="mt-6 text-3xl font-bold text-slate-900">
                {currentPlan?.name || "Plan details unavailable"}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {formatPrice(currentPlan)}
                {currentPlan?.interval
                  ? ` / ${currentPlan.interval}`
                  : ""}
              </p>

              <div className="mt-5">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    isActive
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {subscription.status || "Unknown"}
                </span>
              </div>

              <div className="mt-6 space-y-3 text-sm text-slate-600">
                <p className="flex items-center gap-2">
                  <CalendarDays size={16} />
                  Billing starts: {formatDate(subscription.currentPeriodStart)}
                </p>

                <p className="flex items-center gap-2">
                  <CalendarDays size={16} />
                  Current period ends: {formatDate(subscription.currentPeriodEnd)}
                </p>

                <p>
                  Billing provider: {subscription.billingProvider || "Manual"}
                </p>

                {subscription.cancelAtPeriodEnd && (
                  <p className="text-amber-700">
                    Cancellation is scheduled for the end of this billing period.
                  </p>
                )}
              </div>

              {canCancel && (
                <button
                  onClick={handleCancelSubscription}
                  disabled={actionLoading}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <XCircle size={17} />
                  {actionLoading ? "Processing..." : "Cancel Subscription"}
                </button>
              )}
            </>
          ) : (
            <>
              <h3 className="mt-6 text-3xl font-bold text-slate-900">
                No Subscription
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                This organization does not have a subscription record yet.
              </p>
            </>
          )}
        </div>

        {/* BILLING INFORMATION */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-bold text-slate-900">Billing Information</h2>

          <p className="mt-3 text-sm text-slate-500">
            Payment methods and transaction history are not available through
            the current backend API.
          </p>

          <div className="mt-6 flex h-32 flex-col items-center justify-center gap-3 rounded-xl bg-slate-50">
            <Wallet size={35} className="text-slate-300" />
            <p className="text-sm text-slate-400">
              No payment information available
            </p>
          </div>
        </div>
      </div>

      {/* AVAILABLE PLANS */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900">Available Plans</h2>

          <button
            onClick={fetchBillingData}
            className="flex items-center gap-2 text-sm font-medium text-purple-600 hover:text-purple-700"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {plans.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500">
            No active plans are currently available.
          </p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan._id}
                className="rounded-xl border border-slate-200 p-5"
              >
                <h3 className="font-bold text-slate-900">{plan.name}</h3>

                <p className="mt-3 text-2xl font-bold text-purple-700">
                  {formatPrice(plan)}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {plan.interval
                    ? `Billed ${plan.interval}`
                    : "Billing interval not specified"}
                </p>

                {plan.description && (
                  <p className="mt-3 text-sm text-slate-500">
                    {plan.description}
                  </p>
                )}

                <button
                  type="button"
                  disabled
                  title="Payment checkout integration is not configured"
                  className="mt-5 w-full cursor-not-allowed rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-400"
                >
                  Checkout unavailable
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
