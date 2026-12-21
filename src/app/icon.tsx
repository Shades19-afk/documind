import { ImageResponse } from "next/og";
export const size = { width: 64, height: 64 };
export default function Icon() {
  return new ImageResponse(
    <svg width="64" height="64" viewBox="0 0 36 36" aria-hidden="true">
      <path
        fill="#bd4826"
        d="M2 3l10 4v25L2 28zm13 5 9-5v24l-9 5zm12 0 7-4v24l-7 4z"
      />
    </svg>,
    size,
  );
}
