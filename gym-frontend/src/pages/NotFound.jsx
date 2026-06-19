import { Link } from "react-router-dom";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200/30">
      <div className="text-center space-y-4">
        <h1 className="text-8xl font-bold text-primary/20">404</h1>
        <h2 className="text-2xl font-bold">Page not found</h2>
        <p className="text-base-content/50 max-w-sm">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn btn-primary">
          <Home size={18} />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
