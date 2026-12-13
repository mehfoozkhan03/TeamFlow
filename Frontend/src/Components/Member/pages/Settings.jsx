
import React, { useEffect, useState } from "react";
import {
  Check,
  Settings as SettingsIcon,
} from "lucide-react";

import { SettingsSkeleton } from "../../../ResuableComponents/DashboardSkeleton/DashboardSkeleton";

const DEFAULT_SETTINGS = {
  compact: false,
  motion: false,
  monday: true,
};

const Settings = () => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load saved settings from localStorage when the page opens.
  useEffect(() => {
    let isMounted = true;

    const loadSettings = () => {
      try {
        const savedSettings = localStorage.getItem(
          "teamflow_member_settings"
        );

        if (savedSettings) {
          const parsedSettings = JSON.parse(savedSettings);

          if (isMounted) {
            setSettings({
              ...DEFAULT_SETTINGS,
              ...parsedSettings,
            });
          }
        }
      } catch (error) {
        console.error("Error loading settings:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Keep skeleton visible briefly for a consistent loading experience.
    const timer = setTimeout(loadSettings, 500);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, []);

  // Update a setting and save it to localStorage.
  const updateSetting = (key) => {
    setSettings((previousSettings) => {
      const updatedSettings = {
        ...previousSettings,
        [key]: !previousSettings[key],
      };

      try {
        localStorage.setItem(
          "teamflow_member_settings",
          JSON.stringify(updatedSettings)
        );
      } catch (error) {
        console.error("Error saving settings:", error);
      }

      return updatedSettings;
    });

    setSaved(true);
  };

  // Reset all settings to their default values.
  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);

    try {
      localStorage.setItem(
        "teamflow_member_settings",
        JSON.stringify(DEFAULT_SETTINGS)
      );
    } catch (error) {
      console.error("Error resetting settings:", error);
    }

    setSaved(true);
  };

  const options = [
    {
      key: "compact",
      title: "Compact View",
      description: "Show more content with less spacing.",
    },
    {
      key: "motion",
      title: "Reduce Animations",
      description: "Minimize animations and transitions.",
    },
    {
      key: "monday",
      title: "Start Week on Monday",
      description: "Use Monday as the first day of the week.",
    },
  ];

  // Show skeleton while settings are loading.
  if (loading) {
    return <SettingsSkeleton />;
  }

  return (
    <div className="space-y-6 p-6">

      {/* Page Heading */}
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
          <SettingsIcon size={22} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Settings
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Customize your dashboard preferences.
          </p>
        </div>
      </div>

      {/* Preferences Section */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Preferences
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage your dashboard experience.
            </p>
          </div>

          {saved && (
            <div className="flex items-center gap-1 text-sm font-medium text-green-600">
              <Check size={16} />
              Saved
            </div>
          )}
        </div>

        {/* Settings Options */}
        <div className="mt-6 divide-y divide-slate-100">
          {options.map((option) => (
            <div
              key={option.key}
              className="flex items-center justify-between gap-4 py-5"
            >
              <div>
                <h3 className="font-medium text-slate-800">
                  {option.title}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {option.description}
                </p>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                onClick={() => updateSetting(option.key)}
                aria-label={`Toggle ${option.title}`}
                aria-pressed={settings[option.key]}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  settings[option.key]
                    ? "bg-blue-600"
                    : "bg-slate-300"
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${
                    settings[option.key]
                      ? "translate-x-6"
                      : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        {/* Reset Button */}
        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={resetSettings}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Reset to Default
          </button>
        </div>

      </div>
    </div>
  );
};

export default Settings;
