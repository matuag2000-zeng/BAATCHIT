import { Navigate } from "react-router-dom";
import { useUser } from "../context/user.context.jsx";

const UserAuth = ({ children }) => {
  const { user, initializing } = useUser();

  if (initializing) {
    return (
      <div className="grid min-h-screen place-items-center bg-[var(--bg)] text-[var(--text)]">
        <div className="rounded-3xl border border-white/10 bg-white/5 px-6 py-4 text-sm text-slate-300">
          Loading your secure session...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default UserAuth;
