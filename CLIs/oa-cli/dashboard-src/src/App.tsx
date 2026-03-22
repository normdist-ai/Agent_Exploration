import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { useOAData } from "./hooks/useOAData";
import { SystemHealth } from "./components/SystemHealth";
import { MechanismView } from "./components/MechanismView";
import "./i18n/config";

type Tab = "system-health" | "mechanism";

export default function App() {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<Tab>("system-health");
  const { goals, health, traces, cronRuns, teamHealth, goalMetrics, isLoading, error } = useOAData(30_000);

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  const currentLanguage = i18n.language || 'zh';

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
              {t('common.oaDashboard')}
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              {t('common.machineBetter')}
            </p>
          </div>

          <nav className="flex gap-6 items-center">
            {/* Tabs */}
            {([
              ["system-health", "tabs.systemHealth"],
              ["mechanism", "tabs.mechanism"],
            ] as [Tab, string][]).map(([tab, labelKey]) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-1 text-sm transition-all ${
                  activeTab === tab ? "tab-active" : "tab-inactive"
                }`}
              >
                {t(labelKey)}
              </button>
            ))}

            {/* Language Switcher - at the end */}
            <div className="flex gap-2">
              <button
                onClick={() => changeLanguage('zh')}
                className={`px-3 py-1 text-sm transition-all rounded ${
                  currentLanguage === 'zh'
                    ? 'bg-blue-100 text-blue-700 font-semibold'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                中文
              </button>
              <button
                onClick={() => changeLanguage('en')}
                className={`px-3 py-1 text-sm transition-all rounded ${
                  currentLanguage === 'en'
                    ? 'bg-blue-100 text-blue-700 font-semibold'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                EN
              </button>
            </div>
          </nav>
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center py-32"
            >
              <div className="text-center space-y-4">
                <motion.div
                  className="w-8 h-8 rounded-full border-2 border-gray-200 mx-auto"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  style={{ borderTopColor: "#60A5FA" }}
                />
                <p className="text-[10px] text-gray-400 uppercase tracking-[0.3em] font-mono">
                  {t('common.loading')}
                </p>
              </div>
            </motion.div>
          ) : error && !goals.length ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center py-32"
            >
              <div className="glass-card p-8 max-w-md text-center space-y-3">
                <p className="text-sm text-gray-600">{t('common.connectionError')}</p>
                <p className="text-xs text-gray-400 font-mono">{error}</p>
                <p className="text-[10px] text-gray-400">
                  {t('common.ensureApiServer', { code: '<code>oa serve</code>' })}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === "system-health" ? (
                <SystemHealth
                  goals={goals}
                  health={health}
                  goalMetrics={goalMetrics}
                  cronRuns={cronRuns}
                  teamHealth={teamHealth}
                />
              ) : activeTab === "mechanism" ? (
                <MechanismView
                  goals={goals}
                  traces={traces}
                  cronRuns={cronRuns}
                />
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <motion.div
          className="text-center py-4 mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <span className="text-[10px] text-gray-300 font-mono tracking-wider uppercase">
            {t('footer.oaOperationalAnalytics')}
          </span>
        </motion.div>
      </div>
    </div>
  );
}
