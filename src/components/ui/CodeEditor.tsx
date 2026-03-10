import React from 'react';
import './CodeEditor.css';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  language?: 'html' | 'css';
  placeholder?: string;
  rows?: number;
  error?: string;
}

/**
 * Code Editor Component
 * 
 * Textarea styled for code editing with monospace font.
 * Used for HTML and CSS content editing.
 */
export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  label,
  language = 'html',
  placeholder,
  rows = 10,
  error,
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className={`code-editor ${error ? 'code-editor--error' : ''}`}>
      {label && (
        <div className="code-editor__header">
          <label className="code-editor__label">{label}</label>
          <span className="code-editor__language">{language.toUpperCase()}</span>
        </div>
      )}
      <textarea
        className="code-editor__textarea"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        rows={rows}
        spellCheck={false}
      />
      {error && <span className="code-editor__error">{error}</span>}
    </div>
  );
};
