import { useCallback, useEffect, useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import DashboardPage from "./pages/DashboardPage";
import OverviewPage from "./pages/OverviewPage";
import HealthPage from "./pages/HealthPage";
import SourceMetricsPage from "./pages/SourceMetricsPage";
import CommentMetricsPage from "./pages/CommentMetricsPage";
import ActivityPage from "./pages/ActivityPage";
import AnomaliesPage from "./pages/AnomaliesPage";
import AboutPage from "./pages/AboutPage";
import NotFoundPage from "./pages/NotFoundPage";
import { analyzeRepositoryRequest, checkBackendHealth } from "./utils/api";
import { validateGitHubRepoUrl } from "./utils/githubUrl";
import { matchRoute, normalizePathname } from "./utils/routes";

const STORAGE_KEY_URL = "codepulse:lastUrl";
const STORAGE_KEY_ANALYSIS = "codepulse:lastAnalysis";

const readSessionJson = (key) => {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

function App() {
  const [pathname, setPathname] = useState(() =>
    normalizePathname(window.location.pathname)
  );
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [backendError, setBackendError] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [repositoryUrl, setRepositoryUrl] = useState(() => {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY_URL) || "";
    } catch {
      return "";
    }
  });

  const [analysis, setAnalysis] = useState(() =>
    readSessionJson(STORAGE_KEY_ANALYSIS)
  );
  const [loading, setLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  const activeAbortRef = useRef(null);

  const verifyBackend = useCallback(async () => {
    setBackendStatus("Checking...");
    setBackendError("");
    try {
      const data = await checkBackendHealth();
      setBackendStatus(data.message || "CodePulse API is running");
    } catch (err) {
      setBackendError(err.message || "Backend unavailable");
      setBackendStatus("Backend unavailable");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    checkBackendHealth({ signal: controller.signal })
      .then((data) => {
        setBackendError("");
        setBackendStatus(data.message || "CodePulse API is running");
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setBackendError(err.message || "Backend unavailable");
          setBackendStatus("Backend unavailable");
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePathname(window.location.pathname));
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    return () => {
      if (activeAbortRef.current) {
        activeAbortRef.current.abort();
      }
    };
  }, []);

  const navigate = useCallback((targetPath) => {
    const normalized = normalizePathname(targetPath);
    const matched = matchRoute(normalized);
    const finalPath = matched.route ? matched.route.path : normalized;

    if (window.location.pathname !== finalPath) {
      window.history.pushState({}, "", finalPath);
    }
    setPathname(finalPath);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const clearAnalysis = useCallback(() => {
    setAnalysis(null);
    setAnalysisError("");
    try {
      window.sessionStorage.removeItem(STORAGE_KEY_ANALYSIS);
    } catch {
      // Ignore sessionStorage errors
    }
  }, []);

  const runAnalysis = useCallback(
    async (rawUrl) => {
      if (loading) {
        return;
      }

      const validation = validateGitHubRepoUrl(rawUrl);
      if (!validation.valid) {
        setAnalysisError(validation.message);
        return;
      }

      if (activeAbortRef.current) {
        activeAbortRef.current.abort();
      }

      const controller = new AbortController();
      activeAbortRef.current = controller;

      setLoading(true);
      setAnalysisError("");
      // Clear stale analysis so failed runs never leave misleading data
      setAnalysis(null);

      try {
        window.sessionStorage.setItem(STORAGE_KEY_URL, rawUrl.trim());
        window.sessionStorage.removeItem(STORAGE_KEY_ANALYSIS);
      } catch {
        // Ignore storage errors
      }

      try {
        const resultData = await analyzeRepositoryRequest(rawUrl, {
          signal: controller.signal,
        });

        setAnalysis(resultData);
        try {
          window.sessionStorage.setItem(
            STORAGE_KEY_ANALYSIS,
            JSON.stringify(resultData)
          );
        } catch {
          // Ignore storage quota errors
        }
      } catch (err) {
        if (err.name === "AbortError") {
          setAnalysisError("Analysis request was cancelled.");
        } else {
          setAnalysisError(err.message || "Unable to analyze repository.");
        }
      } finally {
        if (activeAbortRef.current === controller) {
          activeAbortRef.current = null;
        }
        setLoading(false);
      }
    },
    [loading]
  );

  const cancelAnalysis = useCallback(() => {
    if (activeAbortRef.current) {
      activeAbortRef.current.abort();
    }
  }, []);

  const { route, isNotFound } = matchRoute(pathname);
  const currentPath = route ? route.path : pathname;

  useEffect(() => {
    document.title = route
      ? `${route.title} | CodePulse`
      : "Page Not Found | CodePulse";
  }, [route]);

  const renderPage = () => {
    if (isNotFound) {
      return <NotFoundPage pathname={pathname} onNavigate={navigate} />;
    }

    switch (route.id) {
      case "dashboard":
        return (
          <DashboardPage
            repositoryUrl={repositoryUrl}
            onRepositoryUrlChange={setRepositoryUrl}
            onAnalyze={runAnalysis}
            onCancel={cancelAnalysis}
            onClear={clearAnalysis}
            loading={loading}
            error={analysisError}
            analysis={analysis}
            onNavigate={navigate}
          />
        );
      case "overview":
        return <OverviewPage analysis={analysis} onNavigate={navigate} />;
      case "health":
        return <HealthPage analysis={analysis} onNavigate={navigate} />;
      case "source-metrics":
        return <SourceMetricsPage analysis={analysis} onNavigate={navigate} />;
      case "comment-metrics":
        return <CommentMetricsPage analysis={analysis} onNavigate={navigate} />;
      case "activity":
        return <ActivityPage analysis={analysis} onNavigate={navigate} />;
      case "anomalies":
        return <AnomaliesPage analysis={analysis} onNavigate={navigate} />;
      case "about":
        return <AboutPage onNavigate={navigate} />;
      default:
        return <NotFoundPage pathname={pathname} onNavigate={navigate} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f5f7fb] text-slate-900">
      <Sidebar
        currentPath={currentPath}
        onNavigate={navigate}
        analysis={analysis}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-7xl">
          <Header
            title={route ? route.title : "Page Not Found"}
            subtitle={
              route
                ? route.subtitle
                : "The requested CodePulse view could not be found."
            }
            section={route ? route.section : undefined}
            backendStatus={backendStatus}
            backendError={backendError}
            onRetryHealth={verifyBackend}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
            analyzedRepoName={analysis?.metadata?.fullName || ""}
            onReanalyze={
              analysis && repositoryUrl
                ? () => runAnalysis(repositoryUrl)
                : null
            }
            loading={loading}
          />

          <div key={isNotFound ? "not-found" : currentPath} className="cp-page-enter">
            {renderPage()}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
