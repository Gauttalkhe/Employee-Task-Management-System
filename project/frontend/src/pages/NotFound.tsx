import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
    <h1 className="font-display text-6xl font-bold text-primary-700">404</h1>
    <p className="text-slate-500 mt-3">The page you're looking for doesn't exist.</p>
    <Link to="/dashboard" className="btn-primary mt-6">
      Back to Dashboard
    </Link>
  </div>
);

export default NotFound;
