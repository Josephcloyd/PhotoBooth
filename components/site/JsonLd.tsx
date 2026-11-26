interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Structured data. Content is our own static config, and `<` is escaped so
 * nothing can break out of the script tag.
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
