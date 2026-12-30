import { useCallback, useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";

import {
  CreditCard,
  Wallet,
  CalendarDays,
  RefreshCw,
  XCircle,
  CheckCircle,
  Receipt,
} from "lucide-react";

import { useTheme } from "../../../Context/ThemeContext";

import PageHeader from "../Components/PageHeader";

import {
  getOrganizationSubscription,
  getActivePlans,
  cancelOrganizationSubscription,
} from "../../../Services/OwnerServices";

const LOADING_DURATION = 1000;

const BillingSkeleton = ({
  pageStyle,
  cardStyle,
  isDark,
}) => {
  const bar = isDark ? "bg-slate-700/80" : "bg-slate-200/80";

  return (
    <div
      className={`min-h-screen space-y-6 px-4 py-4 transition-colors duration-300 ${pageStyle}`}
    >
      <div className="space-y-2">
        <div className={`h-7 w-56 animate-pulse rounded ${bar}`} />
        <div className={`h-4 w-80 animate-pulse rounded ${bar}`} />
      </div>

      <div className="flex justify-end">
        <div className={`h-10 w-28 animate-pulse rounded-lg ${bar}`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`rounded-2xl border p-5 sm:p-6 ${cardStyle}`}>
          <div className="flex items-center justify-between">
            <div className={`h-5 w-28 animate-pulse rounded ${bar}`} />
            <div className={`h-10 w-10 animate-pulse rounded-xl ${bar}`} />
          </div>
          <div className={`mt-6 h-9 w-48 animate-pulse rounded ${bar}`} />
          <div className={`mt-3 h-4 w-32 animate-pulse rounded ${bar}`} />
          <div className={`mt-5 h-6 w-20 animate-pulse rounded-full ${bar}`} />
          <div className="mt-6 space-y-3 border-t border-slate-700/40 pt-5">
            <div className={`h-4 w-60 animate-pulse rounded ${bar}`} />
            <div className={`h-4 w-56 animate-pulse rounded ${bar}`} />
            <div className={`h-4 w-40 animate-pulse rounded ${bar}`} />
          </div>
        </div>

        <div className={`rounded-2xl border p-5 sm:p-6 ${cardStyle}`}>
          <div className="flex items-center justify-between">
            <div className={`h-5 w-36 animate-pulse rounded ${bar}`} />
            <div className={`h-6 w-6 animate-pulse rounded ${bar}`} />
          </div>
          <div className={`mt-4 h-4 w-full animate-pulse rounded ${bar}`} />
          <div className={`mt-2 h-4 w-2/3 animate-pulse rounded ${bar}`} />
          <div className={`mt-6 h-36 w-full animate-pulse rounded-xl ${bar}`} />
        </div>
      </div>

      <div className={`rounded-2xl border p-5 sm:p-6 ${cardStyle}`}>
        <div className={`h-5 w-36 animate-pulse rounded ${bar}`} />
        <div className={`mt-2 h-4 w-64 animate-pulse rounded ${bar}`} />
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className={`space-y-3 rounded-xl border p-5 ${cardStyle}`}
            >
              <div className={`h-5 w-32 animate-pulse rounded ${bar}`} />
              <div className={`h-7 w-24 animate-pulse rounded ${bar}`} />
              <div className={`h-4 w-40 animate-pulse rounded ${bar}`} />
              <div className={`mt-4 h-10 w-full animate-pulse rounded-lg ${bar}`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const Billing = () => {
  const { organizationId } = useOutletContext();
  const { theme } = useTheme();

  const isDark = theme === "dark";

  const [subscription, setSubscription] = useState(null);
  const [plans, setPlans] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");

  const loadingTimeoutRef = useRef(null);

  // ================= THEME STYLES =================

  const pageStyle = isDark
    ? "bg-[#171923] text-slate-100"
    : "bg-[#f7f8fc] text-slate-900";

  const cardStyle = isDark
    ? "border-slate-700 bg-[#202433]"
    : "border-slate-200 bg-white";

  const headingStyle = isDark
    ? "text-slate-100"
    : "text-slate-900";

  const descriptionStyle = isDark
    ? "text-slate-400"
    : "text-slate-500";

  const mutedStyle = isDark
    ? "text-slate-500"
    : "text-slate-400";

  const dividerStyle = isDark
    ? "border-slate-700"
    : "border-slate-100";

  useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  // ================= FETCH BILLING DATA =================

  const fetchBillingData = useCallback(
    async (isRefresh = false) => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }

      if (!organizationId) {
        setError("Organization ID is missing.");
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const startTime = Date.now();

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const [
          subscriptionResult,
          plansResult,
        ] = await Promise.allSettled([
          getOrganizationSubscription(organizationId),
          getActivePlans(),
        ]);

        // Subscription
        if (subscriptionResult.status === "fulfilled") {
          const result = subscriptionResult.value;

          setSubscription(
            result?.subscription ||
              result?.data?.subscription ||
              null
          );
        } else {
          const status =
            subscriptionResult.reason?.response?.status;

          if (status === 404) {
            setSubscription(null);
          } else {
            throw subscriptionResult.reason;
          }
        }

        // Available Plans
        if (plansResult.status === "fulfilled") {
          const result = plansResult.value;

          const planList = Array.isArray(result)
            ? result
            : Array.isArray(result?.plans)
              ? result.plans
              : Array.isArray(result?.data?.plans)
                ? result.data.plans
                : Array.isArray(result?.data)
                  ? result.data
                  : [];

          setPlans(planList);
        } else {
          console.error(
            "Failed to load plans:",
            plansResult.reason
          );
        }
      } catch (err) {
        console.error("Fetch Billing Error:", err);

        setError(
          err?.response?.data?.message ||
            err?.response?.data?.msg ||
            err?.message ||
            "Failed to load billing information."
        );
      } finally {
        setRefreshing(false);

        if (!isRefresh) {
          const elapsedTime = Date.now() - startTime;
          const remainingTime = Math.max(0, LOADING_DURATION - elapsedTime);

          loadingTimeoutRef.current = setTimeout(() => {
            setLoading(false);
            loadingTimeoutRef.current = null;
          }, remainingTime);
        } else {
          setLoading(false);
        }
      }
    },
    [organizationId]
  );

  // ================= INITIAL FETCH =================

  useEffect(() => {
    fetchBillingData(false);
  }, [fetchBillingData]);

  // ================= CANCEL SUBSCRIPTION =================

  const handleCancelSubscription = async () => {
    if (!subscription || actionLoading) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this subscription immediately?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setMessage("");
      setError("");

      const result = await cancelOrganizationSubscription(
        organizationId,
        true
      );

      setSubscription(
        result?.subscription ||
          result?.data?.subscription ||
          null
      );

      setMessage(
        result?.message ||
          "Subscription canceled successfully."
      );
    } catch (err) {
      console.error("Cancel Subscription Error:", err);

      setError(
        err?.response?.data?.message ||
          err?.response?.data?.msg ||
          err?.message ||
          "Unable to cancel subscription."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // ================= FORMAT DATE =================

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ================= FORMAT PRICE =================

  const formatPrice = (plan) => {
    if (plan?.price == null) {
      return "Price not available";
    }

    const currency = plan.currency || "INR";

    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }).format(plan.price);
    } catch {
      return `${currency} ${plan.price}`;
    }
  };

  // ================= SUBSCRIPTION DETAILS =================

  const currentPlan = subscription?.plan;

  const isActive = [
    "active",
    "trialing",
  ].includes(subscription?.status);

  const canCancel =
    subscription &&
    !["canceled", "expired"].includes(subscription.status) &&
    !subscription.cancelAtPeriodEnd;

  // ================= LOADING =================

  if (loading) {
    return (
      <BillingSkeleton
        pageStyle={pageStyle}
        cardStyle={cardStyle}
        isDark={isDark}
      />
    );
  }

  // ================= UI =================

  return (
    <div
      className={`min-h-screen space-y-6 px-4 py-4 transition-colors duration-300 ${pageStyle}`}
    >
      {/* PAGE HEADER */}

      <PageHeader
        title="Subscription & Billing"
        description="Manage your organization subscription and plans."
      />

      {/* REFRESH BUTTON */}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => fetchBillingData(true)}
          disabled={refreshing || actionLoading}
          className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
            isDark
              ? "border-slate-700 bg-[#202433] text-slate-300 hover:bg-slate-700"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />

          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
            isDark
              ? "border-red-900/60 bg-red-950/40 text-red-300"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => fetchBillingData(true)}
            className="shrink-0 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {message && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-4 text-sm ${
            isDark
              ? "border-green-900/60 bg-green-950/40 text-green-300"
              : "border-green-200 bg-green-50 text-green-700"
          }`}
        >
          <CheckCircle size={18} />
          {message}
        </div>
      )}

      {/* SUBSCRIPTION AND BILLING */}

      <div className="grid gap-6 lg:grid-cols-2">

        {/* CURRENT SUBSCRIPTION */}

        <div
          className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${cardStyle}`}
        >
          <div className="flex items-center justify-between">
            <h2 className={`font-bold ${headingStyle}`}>
              Current Plan
            </h2>

            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                isDark
                  ? "bg-purple-500/15"
                  : "bg-purple-50"
              }`}
            >
              <CreditCard
                className="text-purple-500"
                size={21}
              />
            </div>
          </div>

          {subscription ? (
            <>
              <h3 className={`mt-6 text-3xl font-bold ${headingStyle}`}>
                {currentPlan?.name || "Plan details unavailable"}
              </h3>

              <p className={`mt-2 text-sm ${descriptionStyle}`}>
                {formatPrice(currentPlan)}
                {currentPlan?.interval
                  ? ` / ${currentPlan.interval}`
                  : ""}
              </p>

              {/* SUBSCRIPTION STATUS */}

              <div className="mt-5">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    isActive
                      ? isDark
                        ? "bg-green-500/15 text-green-400"
                        : "bg-green-100 text-green-700"
                      : isDark
                        ? "bg-amber-500/15 text-amber-400"
                        : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {subscription.status || "Unknown"}
                </span>
              </div>

              {/* SUBSCRIPTION DETAILS */}

              <div className={`mt-6 space-y-4 border-t pt-5 text-sm ${dividerStyle} ${descriptionStyle}`}>
                <p className="flex items-center gap-2">
                  <CalendarDays
                    size={16}
                    className="shrink-0 text-purple-500"
                  />

                  <span>
                    Billing starts:{" "}
                    {formatDate(subscription.currentPeriodStart)}
                  </span>
                </p>

                <p className="flex items-center gap-2">
                  <CalendarDays
                    size={16}
                    className="shrink-0 text-purple-500"
                  />

                  <span>
                    Current period ends:{" "}
                    {formatDate(subscription.currentPeriodEnd)}
                  </span>
                </p>

                <p>
                  Billing provider:{" "}
                  <span className={headingStyle}>
                    {subscription.billingProvider || "Manual"}
                  </span>
                </p>

                {subscription.cancelAtPeriodEnd && (
                  <p
                    className={
                      isDark
                        ? "text-amber-400"
                        : "text-amber-700"
                    }
                  >
                    Cancellation is scheduled for the end of this billing period.
                  </p>
                )}
              </div>

              {/* CANCEL SUBSCRIPTION */}

              {canCancel && (
                <button
                  type="button"
                  onClick={handleCancelSubscription}
                  disabled={actionLoading}
                  className={`mt-7 flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    isDark
                      ? "border-red-900/70 text-red-400 hover:bg-red-500/10"
                      : "border-red-200 text-red-600 hover:bg-red-50"
                  }`}
                >
                  {actionLoading ? (
                    <RefreshCw
                      size={17}
                      className="animate-spin"
                    />
                  ) : (
                    <XCircle size={17} />
                  )}

                  {actionLoading
                    ? "Processing..."
                    : "Cancel Subscription"}
                </button>
              )}
            </>
          ) : (
            <div className="py-8">
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-full ${
                  isDark
                    ? "bg-slate-700"
                    : "bg-slate-100"
                }`}
              >
                <CreditCard
                  size={26}
                  className={mutedStyle}
                />
              </div>

              <h3 className={`mt-5 text-2xl font-bold ${headingStyle}`}>
                No Subscription
              </h3>

              <p className={`mt-2 text-sm ${descriptionStyle}`}>
                This organization does not have a subscription record yet.
              </p>
            </div>
          )}
        </div>

        {/* BILLING INFORMATION */}

        <div
          className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${cardStyle}`}
        >
          <div className="flex items-center justify-between">
            <h2 className={`font-bold ${headingStyle}`}>
              Billing Information
            </h2>

            <Receipt
              size={23}
              className="text-purple-500"
            />
          </div>

          <p className={`mt-3 text-sm leading-6 ${descriptionStyle}`}>
            Payment methods and transaction history are not available through
            the current backend API.
          </p>

          <div
            className={`mt-6 flex h-36 flex-col items-center justify-center gap-3 rounded-xl ${
              isDark
                ? "bg-[#171923]"
                : "bg-slate-50"
            }`}
          >
            <Wallet
              size={35}
              className={mutedStyle}
            />

            <p className={`text-sm ${descriptionStyle}`}>
              No payment information available
            </p>
          </div>
        </div>
      </div>

      {/* AVAILABLE PLANS */}

      <div
        className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${cardStyle}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className={`font-bold ${headingStyle}`}>
              Available Plans
            </h2>

            <p className={`mt-1 text-sm ${descriptionStyle}`}>
              View subscription plans available for your organization.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchBillingData(true)}
            disabled={refreshing || actionLoading}
            className="flex items-center gap-2 text-sm font-semibold text-purple-500 transition hover:text-purple-600 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin" : ""}
            />

            Refresh
          </button>
        </div>

        {plans.length === 0 ? (
          <div
            className={`mt-5 rounded-xl py-10 text-center text-sm ${
              isDark
                ? "bg-[#171923] text-slate-400"
                : "bg-slate-50 text-slate-500"
            }`}
          >
            No active plans are currently available.
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan._id}
                className={`rounded-xl border p-5 transition hover:shadow-md ${cardStyle}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className={`font-bold ${headingStyle}`}>
                    {plan.name}
                  </h3>

                  <CreditCard
                    size={19}
                    className="shrink-0 text-purple-500"
                  />
                </div>

                <p className="mt-4 text-2xl font-bold text-purple-500">
                  {formatPrice(plan)}
                </p>

                <p className={`mt-1 text-sm ${descriptionStyle}`}>
                  {plan.interval
                    ? `Billed ${plan.interval}`
                    : "Billing interval not specified"}
                </p>

                {plan.description && (
                  <p className={`mt-3 text-sm leading-6 ${descriptionStyle}`}>
                    {plan.description}
                  </p>
                )}

                <button
                  type="button"
                  disabled
                  title="Payment checkout integration is not configured"
                  className={`mt-5 w-full cursor-not-allowed rounded-lg px-4 py-2.5 text-sm font-semibold ${
                    isDark
                      ? "bg-slate-700 text-slate-400"
                      : "bg-slate-100 text-slate-400"
                  }`}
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