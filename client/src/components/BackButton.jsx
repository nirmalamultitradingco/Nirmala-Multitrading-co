/**
 * @file BackButton.jsx
 * @description Reusable smart Back button rendered as a sleek borderless company-green arrow with refined hover animation.
 */
import { useLocation, useNavigate } from 'react-router-dom';

export default function BackButton({
  fallbackTo = '/',
  label = 'Back',
  variant = 'public',
  className = '',
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    if (location.key && location.key !== 'default' && window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(fallbackTo);
    }
  };

  const colorClass =
    variant === 'crm' || variant === 'dark'
      ? 'text-emerald-400 hover:text-gold'
      : 'text-forest hover:text-gold';

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={label}
      title={label || 'Go back'}
      className={`group relative inline-flex flex-col items-start justify-center bg-transparent border-0 p-1 ${colorClass} active:scale-90 transition-colors duration-300 cursor-pointer shrink-0 ${className}`}
    >
      <svg
        className="h-6 w-8 transition-all duration-300 ease-out group-hover:-translate-x-1.5 group-hover:drop-shadow-[0_2px_8px_rgba(212,175,55,0.45)]"
        fill="none"
        viewBox="0 0 32 24"
        stroke="currentColor"
        strokeWidth="2.4"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M28 12H5"
          className="transition-all duration-300 ease-out origin-left"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M11 6l-6 6 6 6"
        />
      </svg>
      <span
        aria-hidden="true"
        className="mt-0.5 block h-[2px] w-0 rounded-full bg-current opacity-80 transition-all duration-300 ease-out group-hover:w-full"
      />
    </button>
  );
}
