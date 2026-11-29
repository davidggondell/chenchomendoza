import React from "react";
import { Link } from "@mui/material";

interface LinkedTextProps {
  text: string;
  variant?: "light" | "dark";
}

const TOKEN_REGEX = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+)/gi;

const stripTrailingPunctuation = (rawUrl: string): { url: string; trailing: string } => {
  let url = rawUrl;
  let trailing = "";

  while (url.length > 0 && /[.,;:!?)]$/.test(url)) {
    // Keep closing parenthesis if there is a matching opening parenthesis inside the URL
    if (url.endsWith(")")) {
      const opens = (url.match(/\(/g) || []).length;
      const closes = (url.match(/\)/g) || []).length;
      if (closes <= opens) break;
    }
    trailing = url.slice(-1) + trailing;
    url = url.slice(0, -1);
  }

  return { url, trailing };
};

export const LinkedText: React.FC<LinkedTextProps> = ({ text, variant = "light" }) => {
  if (!text) return null;

  const linkSx = {
    color: variant === "dark" ? "#e5a93c" : "#8c5e0f",
    textDecorationColor:
      variant === "dark" ? "rgba(229, 169, 60, 0.55)" : "rgba(140, 94, 15, 0.45)",
    overflowWrap: "anywhere" as const,
    wordBreak: "break-word" as const,
    "&:hover": {
      color: variant === "dark" ? "#f5c56b" : "#c68b24",
      textDecorationColor: variant === "dark" ? "#f5c56b" : "#c68b24",
    },
  };

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  TOKEN_REGEX.lastIndex = 0;

  while ((match = TOKEN_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const mdLabel = match[1];
    const mdUrl = match[2];
    const bareUrl = match[3];

    if (mdLabel && mdUrl) {
      nodes.push(
        <Link
          key={`md-${match.index}`}
          href={mdUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          sx={linkSx}
        >
          {mdLabel}
        </Link>
      );
    } else if (bareUrl) {
      const { url, trailing } = stripTrailingPunctuation(bareUrl);
      const href = url.startsWith("http") ? url : `https://${url}`;

      nodes.push(
        <Link
          key={`url-${match.index}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          sx={linkSx}
        >
          {url}
        </Link>
      );

      if (trailing) {
        nodes.push(trailing);
      }
    }

    lastIndex = TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return <>{nodes}</>;
};

export default LinkedText;
