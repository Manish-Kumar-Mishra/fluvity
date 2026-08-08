import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface SchemaExampleProps {
  json: string;
}

export function SchemaExample({ json }: SchemaExampleProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(json);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div>
      <div className="exampleBlockHeader">
        <span className="exampleBlockTitle">Example JSON</span>
        <button type="button" className="copyButton" onClick={handleCopy} aria-label="Copy JSON example">
          {copied ? (
            <>
              <Check size={13} style={{ color: 'var(--success)' }} />
              <span style={{ color: 'var(--success)' }}>Copied!</span>
            </>
          ) : (
            <>
              <Copy size={13} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <pre className="codeBlock">{json}</pre>
    </div>
  );
}
