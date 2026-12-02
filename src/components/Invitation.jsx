import { decorations, invitation, portraits } from "../content.js";

const HAPPY = ["H", "A", "P", "P", "Y"];
const BIRTHDAY = "Birthday".split("");

function updateParallax(event) {
  if (event.pointerType === "touch") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const rect = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;

  event.currentTarget.style.setProperty("--pointer-x", x.toFixed(3));
  event.currentTarget.style.setProperty("--pointer-y", y.toFixed(3));
}

function resetParallax(event) {
  event.currentTarget.style.setProperty("--pointer-x", "0");
  event.currentTarget.style.setProperty("--pointer-y", "0");
}

export default function Invitation({ revealed }) {
  return (
    <article
      className={`invite${revealed ? " invite--revealed" : ""}`}
      aria-label={`Birthday invitation for ${invitation.name}`}
      aria-hidden={!revealed}
      onPointerMove={updateParallax}
      onPointerLeave={resetParallax}
    >
      <div className="invite__backdrop" aria-hidden="true">
        <div className="invite__backdrop-motion">
          <img
            className="invite__backdrop-image"
            src={portraits.background.src}
            srcSet={portraits.background.srcSet}
            sizes="(max-width: 640px) 100vw, 640px"
            alt=""
            loading="eager"
            decoding="async"
          />
        </div>
        <div className="invite__backdrop-wash" />
        <div className="invite__glow" />
      </div>

      <div className="invite__portrait" aria-hidden="true">
        <div className="invite__portrait-motion">
          <div className="invite__portrait-art">
            <img
              className="invite__portrait-image"
              src={portraits.main.src}
              srcSet={portraits.main.srcSet}
              sizes="(max-width: 640px) 80vw, 480px"
              alt=""
              loading="eager"
              decoding="async"
              fetchpriority="high"
            />
            <img className="invite__crown" src={decorations.crown} alt="" />
          </div>
        </div>
      </div>

      <header className="invite__blessing">
        <span className="invite__blessing-rule" aria-hidden="true" />
        <p>{invitation.message}</p>
      </header>

      <div className="invite__date">
        <span className="invite__date-star" aria-hidden="true">
          ✦
        </span>
        <p className="invite__date-value">{invitation.date}</p>
      </div>

      <div className="invite__headline">
        <h1 className="invite__happy" aria-label="Happy">
          {HAPPY.map((letter, index) => (
            <span
              key={`${letter}-${index}`}
              className="invite__happy-letter"
              style={{ "--letter-index": index }}
              aria-hidden="true"
            >
              {letter}
            </span>
          ))}
        </h1>
        <p className="invite__birthday" aria-label="Birthday">
          {BIRTHDAY.map((letter, index) => (
            <span
              key={`${letter}-${index}`}
              className="invite__birthday-letter"
              style={{ "--birthday-index": index }}
              aria-hidden="true"
            >
              {letter}
            </span>
          ))}
        </p>
      </div>

      <div className="invite__signature">
        <p className="invite__name">{invitation.name}</p>
        <span className="invite__name-rule" aria-hidden="true" />
      </div>

      <footer className="invite__details">
        <p className="invite__detail-line">
          <span className="invite__detail-label">Venue</span>
          <span>{invitation.venue}</span>
        </p>
        <p className="invite__rsvp">
          <span className="invite__rsvp-label">RSVP:</span>{" "}
          <span>{invitation.rsvp}</span>
        </p>
      </footer>

      <div className="invite__frame" aria-hidden="true" />
      <div className="invite__grain" aria-hidden="true" />
    </article>
  );
}
