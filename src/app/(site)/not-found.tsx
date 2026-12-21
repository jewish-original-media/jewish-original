import { Button } from "@/components/site/button";

export default function NotFound() {
  return (
    <div className="j">
      <div className="j-pattern j-story-head">
        <h1 className="j-h1">This page isn’t here</h1>
        <p className="j-italic j-lead">
          It may have moved. Today’s story is a good place to start.
        </p>
        <Button href="/history">Today’s story</Button>
      </div>
    </div>
  );
}
