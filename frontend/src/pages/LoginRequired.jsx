import { Link, useLocation } from "react-router-dom";
import { LockKeyhole } from "lucide-react";

const LoginRequired = () => {
  const location = useLocation();
  const from = location.state?.from;
  const authState = from ? { from } : undefined;

  return (
    <main className="min-h-screen bg-sky-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white border border-sky-100 shadow-xl rounded-2xl p-8 text-center">
        <LockKeyhole className="mx-auto text-sky-500" size={48} aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Sign in to continue</h1>
        <p className="mt-2 text-sm text-gray-500">
          Please log in or create an account to use this feature.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
          <Link
            to="/login"
            state={authState}
            className="bg-sky-500 hover:bg-sky-600 text-white font-medium px-5 py-2.5 rounded-lg transition"
          >
            Log in
          </Link>
          <Link
            to="/register"
            state={authState}
            className="border border-sky-200 text-sky-700 hover:bg-sky-50 font-medium px-5 py-2.5 rounded-lg transition"
          >
            Create an account
          </Link>
        </div>
        <Link to="/" className="inline-block mt-5 text-sm text-gray-500 hover:text-sky-600">
          Continue browsing
        </Link>
      </div>
    </main>
  );
};

export default LoginRequired;
