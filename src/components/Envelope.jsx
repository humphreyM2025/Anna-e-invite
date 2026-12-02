import { invitation } from "../content.js";

export default function Envelope({ opening, onOpen }) {
  return (
    <section
      className={`envelope-stage${opening ? " is-opening" : ""}`}
      aria-label="A sealed birthday invitation"
    >
      <div className="envelope-stage__glow" aria-hidden="true" />

      <div className="envelope-stage__inner">
        <p className="envelope-eyebrow">An invitation to celebrate</p>

        <button
          type="button"
          className="envelope"
          onClick={onOpen}
          aria-label="Open the birthday invitation"
        >
          <span className="envelope__body" aria-hidden="true">
            <span className="envelope__card">
              <span className="envelope__card-rule" />
              <span className="envelope__card-script">Happy Birthday</span>
              <span className="envelope__card-name">{invitation.name}</span>
              <span className="envelope__card-rule" />
            </span>

            <span className="envelope__front" />
            <span className="envelope__flap" />
            <span className="envelope__seal">
              <span className="envelope__seal-star">✦</span>
            </span>
          </span>
        </button>

        <p className="envelope-hint">
          <span className="envelope-hint__line" aria-hidden="true" />
          Tap to open
          <span className="envelope-hint__line" aria-hidden="true" />
        </p>
      </div>
    </section>
  );
}
