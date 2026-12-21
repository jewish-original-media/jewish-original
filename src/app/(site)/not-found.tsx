import { Button } from "@/components/site/button";

export default function NotFound() {
  return (
    <div className="j">
      <div className="j-pattern j-story-head">
        <h1 className="j-h1">This page wandered off</h1>
        <p className="j-italic j-lead">
          We’ve been wandering for a while ourselves. Today’s story is a good
          place to start again.
        </p>
        <Button href="/history">Today’s story</Button>
      </div>
    </div>
  );
}
