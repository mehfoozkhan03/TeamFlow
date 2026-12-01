
import React, { useEffect, useState } from "react";
import { Check, Settings as SettingsIcon } from "lucide-react";

const DEFAULT_SETTINGS = {
  compact: false,
  motion: false,
  monday: true,
};

const STORAGE_KEY = "teamflow_member_settings";

export const Settings = () => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);

  // Load saved settings
  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem(STORAGE_KEY);

      if (storedSettings) {
        const parsedSettings = JSON.parse(storedSettings);

        setSettings({
          ...DEFAULT_SETTINGS,
          ...parsedSettings,
        });
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
    }
  }, []);

  // Update settings and save
  const update = (key) => {
    setSettings((current) => {
      const updatedSettings = {
        ...current,
        [key]: !current[key],
      };

      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(updatedSettings)
        );
      } catch (error) {
        console.error("Failed to save settings:", error);
      }

      return updatedSettings;
    });

    setSaved(true);
  };

  const options = [
    {
      key: "compact",
      title: "Compact task cards",
      description: "Show more tasks on screen at once.",
    },
    {
      key: "motion",
      title: "Reduce motion",
      description: "Minimize interface animations.",
    },
    {
      key: "monday",
      title: "Start week on Monday",
      description: "Use Monday as the first day in calendars.",
    },
  ];

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(DEFAULT_SETTINGS)
    );
    setSaved(true);
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <main className="p-[30px] max-md:p-4">
        <div className="flex items-center gap-3">
          <SettingsIcon size={26} className="text-violet-600" />

          <h1 className="text-[30px] font-medium text-slate-900">
            Settings
          </h1>
        </div>

        <p className="mt-2 text-sm text-slate-500">
          Personalize how TeamFlow works for you.
        </p>

        <section className="mt-7 max-w-[875px] rounded-2xl border border-slate-200 bg-white px-6">
          <div className="flex items-center justify-between border-b border-slate-200 py-6">
            <div>
              <h2 className="text-lg font-medium text-slate-900">
                Workspace preferences
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Customize your workspace experience.
              </p>
            </div>

            {saved && (
              <span className="flex items-center gap-1 text-xs text-emerald-600">
                <Check size={15} />
                Saved
              </span>
            )}
          </div>

          {options.map((option) => (
            <div
              key={option.key}
              className="flex items-center justify-between gap-5 border-b border-slate-100 py-5"
            >
              <div>
                <b className="text-xs text-slate-800">
                  {option.title}
                </b>

                <p className="mt-1 text-[10px] text-slate-400">
                  {option.description}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={settings[option.key]}
                aria-label={`Toggle ${option.title}`}
                onClick={() => update(option.key)}
                className={`h-6 w-11 shrink-0 rounded-full p-1 transition ${
                  settings[option.key]
                    ? "bg-violet-600"
                    : "bg-slate-300"
                }`}
              >
                <span
                  className={`block h-4 w-4 rounded-full bg-white transition ${
                    settings[option.key]
                      ? "translate-x-5"
                      : ""
                  }`}
                />
              </button>
            </div>
          ))}

          <div className="flex justify-end py-5">
            <button
              type="button"
              onClick={resetSettings}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Reset to default
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
