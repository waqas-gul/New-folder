/**
 * Persistent Logger - Saves all console logs to localStorage
 * Logs won't disappear when page reloads
 */

interface LogEntry {
  timestamp: string;
  level: "log" | "error" | "warn" | "info";
  message: string;
  data?: any;
}

class PersistentLogger {
  private logs: LogEntry[] = [];
  private maxLogs = 500; // Keep last 500 logs
  private storageKey = "app_logs";

  constructor() {
    this.loadFromStorage();
    this.setupConsoleInterception();
  }

  private loadFromStorage() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      this.logs = stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.warn("Failed to load logs from storage");
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.logs.slice(-this.maxLogs)));
    } catch (e) {
      console.warn("Failed to save logs to storage");
    }
  }

  private setupConsoleInterception() {
    const originalLog = console.log;
    const originalError = console.error;
    const originalWarn = console.warn;
    const originalInfo = console.info;

    console.log = (...args: any[]) => {
      originalLog(...args);
      this.addLog("log", args);
    };

    console.error = (...args: any[]) => {
      originalError(...args);
      this.addLog("error", args);
    };

    console.warn = (...args: any[]) => {
      originalWarn(...args);
      this.addLog("warn", args);
    };

    console.info = (...args: any[]) => {
      originalInfo(...args);
      this.addLog("info", args);
    };
  }

  private addLog(level: LogEntry["level"], data: any[]) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message: data.map((d) => (typeof d === "string" ? d : JSON.stringify(d))).join(" "),
      data,
    };

    this.logs.push(entry);
    this.saveToStorage();

    // Also show in a persistent banner if there are recent errors
    if (level === "error" || (typeof data[0] === "string" && data[0].includes("❌"))) {
      this.showErrorBanner(entry.message);
    }
  }

  private showErrorBanner(message: string) {
    // Create a persistent error display
    let banner = document.getElementById("logger-banner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "logger-banner";
      banner.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: #1a1a1e;
        border-bottom: 2px solid #ff4444;
        color: #ff6666;
        padding: 15px;
        font-family: monospace;
        font-size: 12px;
        max-height: 150px;
        overflow-y: auto;
        z-index: 9999;
        box-shadow: 0 2px 10px rgba(255, 0, 0, 0.2);
      `;
      document.body.insertBefore(banner, document.body.firstChild);
    }

    banner.innerHTML = `
      <div style="margin-bottom: 10px;">
        <strong>⚠️ Recent Activity:</strong>
      </div>
      <div>${message}</div>
      <button onclick="this.parentElement.style.display='none'" style="
        margin-top: 10px;
        background: #C9A84C;
        border: none;
        color: #000;
        padding: 5px 10px;
        cursor: pointer;
        border-radius: 3px;
      ">Close</button>
    `;

    // Auto-hide after 10 seconds if no errors
    setTimeout(() => {
      if (banner && !message.includes("❌")) {
        banner.style.display = "none";
      }
    }, 10000);
  }

  public getLogs() {
    return this.logs;
  }

  public clearLogs() {
    this.logs = [];
    localStorage.removeItem(this.storageKey);
  }

  public displayAllLogs() {
    console.group("📋 ALL LOGS");
    this.logs.forEach((log) => {
      const icon =
        {
          log: "📝",
          error: "❌",
          warn: "⚠️",
          info: "ℹ️",
        }[log.level] || "•";

      console.log(`${icon} [${log.timestamp}] ${log.message}`);
    });
    console.groupEnd();
  }
}

// Initialize the logger
export const persistentLogger = new PersistentLogger();

// Make it available globally
(window as any).persistentLogger = persistentLogger;

// Add keyboard shortcut to show logs
document.addEventListener("keydown", (e) => {
  // Ctrl+Shift+L to view logs
  if (e.ctrlKey && e.shiftKey && e.key === "L") {
    persistentLogger.displayAllLogs();
    console.log("%c💾 Logs saved in localStorage under key: 'app_logs'", "color: #C9A84C");
    console.log("%c📋 Call window.persistentLogger.displayAllLogs() anytime to see all logs", "color: #C9A84C");
    console.log("%c🧹 Call window.persistentLogger.clearLogs() to clear all logs", "color: #ff6666");
  }
});

console.log(
  "%cPersistent Logger Initialized ✅",
  "color: #C9A84C; font-size: 14px; font-weight: bold;"
);
console.log(
  "%cPress Ctrl+Shift+L to view all saved logs anytime",
  "color: #999; font-size: 12px;"
);
console.log(
  "%cOr call: window.persistentLogger.displayAllLogs()",
  "color: #999; font-size: 12px;"
);
