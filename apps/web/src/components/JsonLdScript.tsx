import React from 'react';

export function JsonLdScript({
  data,
  id,
}: {
  data: Record<string, unknown>;
  id?: string;
}): React.ReactElement {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}
