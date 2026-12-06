
import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

import { signupUser, loginUser } from "../Store/User/User";
import { validateForm } from "../utils/validation";
import { getMyOrganizations } from "../Services/OrganizationServices";

export const Form = ({ props = [], button }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Check whether the current page is signup.
  const isSignup = location.pathname.toLowerCase().includes("signup");

  // Get authentication state from Redux.
  const { isError, isLoading, message } = useSelector(
    (store) => store.user
  );

  // Store form input values.
  const [form, setForm] = React.useState(() =>
    props.reduce((acc, field) => {
      acc[field.name] = "";
      return acc;
    }, {})
  );

  // Store validation errors.
  const [errors, setErrors] = React.useState({});

  // Show or hide password.
  const [showPassword, setShowPassword] = React.useState(false);

  // Update input values.
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear the error for the field being edited.
    setErrors((prev) => ({
      ...prev,
      [name]: "",
      submit: "",
    }));
  };



const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm(form, isSignup);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    try {
        // ================= SIGNUP =================
        if (isSignup) {
            await dispatch(signupUser(form)).unwrap();
            return;
        }

        // ================= LOGIN =================
        const result = await dispatch(loginUser(form)).unwrap();

        const payload = result?.data ?? result;

        console.log("Login response:", payload);

        if (!payload?.success || !payload?.user) {
            throw new Error(payload?.msg || "Login failed.");
        }

        const teams = payload.teams || [];

        console.log("Logged-in user:", payload.user);
        console.log("User teams:", teams);

        // ==========================================
        // 1. CHECK ORGANIZATION OWNER FIRST
        // ==========================================

        const orgResponse = await getMyOrganizations();

        console.log("My Organizations Response:", orgResponse);

        const organizations =
            orgResponse?.organizations ||
            orgResponse?.data?.organizations ||
            [];

        console.log("User Organizations:", organizations);

        const ownedOrganization = organizations.find((org) => {
            const role =
                org.organizationRole ||
                org.role ||
                org.membership?.role;

            return role?.toLowerCase() === "owner";
        });

        if (ownedOrganization) {
            const organizationId =
            ownedOrganization._id||
                ownedOrganization.organizationId?._id ||
                ownedOrganization.organizationId;

            if (!organizationId) {
                throw new Error("Owner organization ID is missing.");
            }

            console.log("Organization Owner detected");

            navigate("/owner/overview", {
                replace: true,
                state: {
                    organizationId,
                    organization: ownedOrganization,
                    organizationRole: "owner",
                },
            });

            return;
        }

        // ==========================================
        // 2. CHECK TEAM LEADER / MEMBER
        // ==========================================

        if (teams.length === 0) {
            navigate("/", { replace: true });
            return;
        }

        const selectedTeam = teams[0];

        const teamId =
            selectedTeam.teamId?._id ||
            selectedTeam.teamId ||
            selectedTeam._id;

        const organizationId =
            typeof selectedTeam.organizationId === "object"
                ? selectedTeam.organizationId?._id
                : selectedTeam.organizationId;

        const role = selectedTeam.role?.toLowerCase();

        console.log("Selected Team:", selectedTeam);
        console.log("Team ID:", teamId);
        console.log("Organization ID:", organizationId);
        console.log("Team Role:", role);

        if (!teamId || !organizationId || !role) {
            throw new Error(
                "Team or organization information is incomplete."
            );
        }

        const navigationState = {
            organizationId,
            teamId,
            team: selectedTeam,
            teamRole: role,
        };

        // ==========================================
        // 3. ROLE-BASED NAVIGATION
        // ==========================================

        if (role === "leader") {
            navigate("/leader/overview", {
                replace: true,
                state: navigationState,
            });
        } else if (role === "member") {
            navigate("/member/overview", {
                replace: true,
                state: navigationState,
            });
        } else {
            throw new Error(`Unsupported team role: ${role}`);
        }

    } catch (error) {
        console.error("Authentication failed:", error);

        const errorMessage =
            (typeof error === "string" && error) ||
            error?.message ||
            error?.msg ||
            error?.response?.data?.msg ||
            error?.response?.data?.message ||
            "Something went wrong.";

        setErrors((prev) => ({
            ...prev,
            submit: errorMessage,
        }));
    }
};



  // Determine whether Redux is showing a success message.
  const isSuccess = Boolean(message) && !isError;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#101426] px-4 py-12 sm:px-6">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]" />

      <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]" />

      {/* Authentication card */}
      <section className="relative w-full max-w-115 rounded-[28px] border border-white/10 bg-white p-7 shadow-2xl shadow-black/30 sm:p-10">

        {/* Logo */}
        <Link to="/" className="mb-9 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200/60">
            <img
              src="/favicon.svg"
              alt="Logo"
              className="h-10 w-10 object-contain"
            />
          </div>

          <div>
            <span className="block text-xl font-extrabold tracking-tight text-slate-900">
              TeamFlow
            </span>

            <span className="text-xs font-medium text-slate-500">
              Your team's workspace
            </span>
          </div>
        </Link>

        {/* Heading */}
        <div className="mb-8">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
            {isSignup ? "GET STARTED" : "WELCOME BACK"}
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            {isSignup ? "Create your account" : "Sign in to TeamFlow"}
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {isSignup
              ? "Set up your account and bring your team together."
              : "Enter your details to access your workspace."}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>

          {props.map((field) => (
            <div key={field.id}>

              <label
                htmlFor={field.name}
                className="mb-2 block text-sm font-semibold capitalize text-slate-700"
              >
                {field.name === "dob" ? "Date of birth" : field.name}
              </label>

              {field.type === "select" ? (
                <select
                  id={field.name}
                  name={field.name}
                  value={form[field.name] ?? ""}
                  onChange={handleChange}
                  required
                  aria-invalid={Boolean(errors[field.name])}
                  aria-describedby={
                    errors[field.name]
                      ? `${field.name}-error`
                      : undefined
                  }
                  className={`w-full rounded-xl border bg-slate-50 px-4 py-3.5 text-sm text-slate-700 outline-none transition focus:bg-white focus:ring-4 ${
                    errors[field.name]
                      ? "border-rose-500 focus:border-rose-500 focus:ring-rose-50"
                      : "border-slate-200 hover:border-indigo-300 focus:border-indigo-500 focus:ring-indigo-50"
                  }`}
                >
                  <option value="" disabled>
                    Select {field.name}
                  </option>

                  {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>

              ) : (
                <div className="relative">

                  <input
                    id={field.name}
                    name={field.name}
                    type={
                      field.name === "password" && showPassword
                        ? "text"
                        : field.type
                    }
                    placeholder={
                      field.placeholder || `Enter your ${field.name}`
                    }
                    value={form[field.name] ?? ""}
                    onChange={handleChange}
                    required
                    minLength={
                      field.name === "password" ? 8 : undefined
                    }
                    autoComplete={
                      field.name === "password"
                        ? isSignup
                          ? "new-password"
                          : "current-password"
                        : field.name === "email"
                          ? "email"
                          : field.name === "name"
                            ? "name"
                            : field.name === "phone"
                              ? "tel"
                              : field.name === "dob"
                                ? "bday"
                                : "on"
                    }
                    aria-invalid={Boolean(errors[field.name])}
                    aria-describedby={
                      errors[field.name]
                        ? `${field.name}-error`
                        : undefined
                    }
                    className={`w-full rounded-xl border bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 ${
                      field.name === "password" ? "pr-16" : ""
                    } ${
                      errors[field.name]
                        ? "border-rose-500 focus:border-rose-500 focus:ring-rose-50"
                        : "border-slate-200 hover:border-indigo-300 focus:border-indigo-500 focus:ring-indigo-50"
                    }`}
                  />

                  {/* Show/Hide password */}
                  {field.name === "password" && (
                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((prev) => !prev)
                      }
                      className="absolute inset-y-0 right-0 px-4 text-xs font-semibold text-slate-500 transition hover:text-indigo-600"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  )}

                </div>
              )}

              {/* Field validation error */}
              {errors[field.name] && (
                <p
                  id={`${field.name}-error`}
                  role="alert"
                  className="mt-1.5 text-sm text-rose-600"
                >
                  {errors[field.name]}
                </p>
              )}

            </div>
          ))}

          {/* Submission error */}
          {errors.submit && (
            <p
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600"
              role="alert"
            >
              {errors.submit}
            </p>
          )}

          {/* Redux status message */}
          {message && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-xl border px-4 py-3 text-sm ${
                isSuccess
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              {message}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={isLoading}
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-200/70 transition duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Please wait..." : button}

            {!isLoading && (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-5 w-5 transition-transform group-hover:translate-x-1"
              >
                <path
                  d="M5 12h14m-7-7 7 7-7 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>

        </form>

        {/* Footer divider */}
        <div className="mt-7 flex items-center gap-4">
          <div className="h-px flex-1 bg-slate-200" />

          <span className="text-xs font-medium text-slate-400">
            TEAMFLOW
          </span>

          <div className="h-px flex-1 bg-slate-200" />
        </div>

        {/* Switch between login and signup */}
        <p className="mt-6 text-center text-sm text-slate-500">
          {isSignup
            ? "Already have an account?"
            : "New to TeamFlow?"}{" "}

          <Link
            to={isSignup ? "/login" : "/signup"}
            className="font-bold text-indigo-600 transition hover:text-indigo-800 hover:underline"
          >
            {isSignup ? "Sign in" : "Create an account"}
          </Link>
        </p>

      </section>

      {/* Footer */}
      <p className="absolute bottom-3 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} TeamFlow. Built for better teamwork.
      </p>

    </main>
  );
};
