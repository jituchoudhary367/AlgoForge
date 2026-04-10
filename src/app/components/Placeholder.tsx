import { useLocation } from "react-router";

export function Placeholder() {
  const location = useLocation();
  const pageName = location.pathname.slice(1).charAt(0).toUpperCase() + location.pathname.slice(2);

  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <h1 className="text-white mb-2" style={{ fontFamily: 'DM Sans', fontWeight: 600, fontSize: '24px' }}>
          {pageName}
        </h1>
        <p style={{ color: '#A0A0A0', fontSize: '14px', fontFamily: 'DM Sans' }}>
          This page is under construction
        </p>
      </div>
    </div>
  );
}
