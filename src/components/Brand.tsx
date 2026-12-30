interface BrandProps {
  onClick?: () => void;
}

export default function Brand({ onClick }: BrandProps) {
  const inner = (
    <>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path
            d="M12 2.5l2.6 6.2 6.7.5-5.1 4.3 1.6 6.5L12 16.5 6.2 20l1.6-6.5L2.7 9.2l6.7-.5z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span className="brand-text">
        DANCE<em>ID</em>
      </span>
    </>
  );

  if (onClick) {
    return (
      <button type="button" className="brand" onClick={onClick} aria-label="DANCE ID 首页">
        {inner}
      </button>
    );
  }
  return <div className="brand">{inner}</div>;
}
