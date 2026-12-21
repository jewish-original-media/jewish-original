"use client";

export default function SiteError({ retry }: { retry: () => void }) {
  return (
    <div className="j">
      <div className="j-pattern j-story-head">
        <h1 className="j-h1">Something went wrong</h1>
        <p className="j-italic j-lead">
          It’s us, not you. Give it a moment and try again.
        </p>
        <button className="j-btn" onClick={() => retry()} type="button">
          Try again
        </button>
      </div>
    </div>
  );
}
