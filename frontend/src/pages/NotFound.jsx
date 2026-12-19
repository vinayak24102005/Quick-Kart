import { Link } from "react-router-dom";
import { SearchX } from "lucide-react";

const NotFound = () => (
  <main className="min-h-screen bg-sky-50 flex items-center justify-center px-4">
    <div className="w-full max-w-md bg-white border border-sky-100 shadow-xl rounded-2xl p-8 text-center">
      <SearchX className="mx-auto text-sky-500" size={48} aria-hidden="true" />
      <p className="mt-4 text-sm font-semibold text-sky-600">404</p>
      <h1 className="mt-1 text-2xl font-bold text-gray-900">Page not found</h1>
      <p className="mt-2 text-sm text-gray-500">
        The page you’re looking for doesn’t exist or may have moved.
      </p>
      <Link
        to="/"
        className="inline-block mt-6 bg-sky-500 hover:bg-sky-600 text-white font-medium px-5 py-2.5 rounded-lg transition"
      >
        Return home
      </Link>
    </div>
  </main>
);

export default NotFound;
