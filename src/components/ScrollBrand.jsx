import { Link } from 'react-router-dom';

export default function ScrollBrand({
  onClick,
  isHome,
  logoRef,
  slotRef,
}) {
  return (
    <>
      <div ref={slotRef} className="scroll-brand__slot" aria-hidden={isHome}>
        {!isHome && (
          <Link
            to="/"
            onClick={onClick}
            className="site-brand scroll-brand__floating"
            aria-label="Millennium Control System home"
          >
            <span className="site-brand__mark">
              <img src="/MCS - LOGO.png" alt="" />
            </span>
            <span className="site-brand__copy">
              <strong>Millennium Control</strong>
              <small>Automation systems</small>
            </span>
          </Link>
        )}
      </div>

      {isHome && (
        <img
          ref={logoRef}
          className="scroll-brand__hero-logo"
          src="/MCS - LOGO.png"
          alt="Millennium Control System"
        />
      )}
    </>
  );
}
