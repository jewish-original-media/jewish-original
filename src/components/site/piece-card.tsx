import Link from "next/link";

import { WRITING_AUTHOR, type WritingPiece } from "@/content/writing/pieces";

export function PieceCard({ piece }: { piece: WritingPiece }) {
  return (
    <Link className="j-card" href={`/writing/${piece.slug}`}>
      <span className="j-italic">“{piece.quote}”</span>
      <span>
        <strong style={{ fontWeight: 500 }}>{WRITING_AUTHOR}</strong>
        <br />
        {piece.occasion}
      </span>
    </Link>
  );
}
