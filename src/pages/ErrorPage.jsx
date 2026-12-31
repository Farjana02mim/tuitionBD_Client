import { useRouteError, isRouteErrorResponse, Link } from "react-router-dom";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";

export const ErrorPage = () => {
  const error = useRouteError();
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  console.error(error);

  const title = isNotFound ? "Page Not Found" : "Something went wrong";
  const message = isNotFound
    ? "The page you're looking for doesn't exist or has been moved."
    : "Please try reloading the page. If it keeps happening, contact support.";

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200/40 px-4 py-16">
      <div className="card bg-base-100 border border-base-200 p-8 sm:p-12 rounded-3xl max-w-lg w-full shadow-xl space-y-6 text-center">
        <div className="mx-auto w-20 h-20 rounded-3xl bg-error/10 text-error flex items-center justify-center">
          <AlertTriangle className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          {isRouteErrorResponse(error) && (
            <div className="badge badge-error badge-outline text-xs font-bold">
              Status: {error.status}
            </div>
          )}
          <h1 className="text-2xl sm:text-3xl font-black">{title}</h1>
          <p className="text-sm text-base-content/60">{message}</p>

          {import.meta.env.DEV && error?.message && (
            <pre className="text-left text-xs text-error bg-base-200 rounded-xl p-3 whitespace-pre-wrap break-words">
              {error.message}
            </pre>
          )}
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4 border-t border-base-200">
          <Link to="/" className="btn btn-primary btn-sm rounded-xl gap-2 text-xs">
            <Home className="w-4 h-4" /> Back to Home
          </Link>
          {!isNotFound && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn btn-outline btn-sm rounded-xl gap-2 text-xs"
            >
              <RefreshCw className="w-4 h-4" /> Reload
            </button>
          )}
        </div>
      </div>
    </div>
  );
};