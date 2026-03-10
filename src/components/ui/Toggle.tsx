import React from 'react';
import './Toggle.css';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}

/**
 * Toggle Switch Component
 * 
 * Boolean toggle for is_free and similar fields.
 */
export const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  label,
  disabled = false,
}) => {
  const handleClick = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };

  return (
    <div className={`toggle ${disabled ? 'toggle--disabled' : ''}`} onClick={handleClick}>
      <div className={`toggle__track ${checked ? 'toggle__track--active' : ''}`}>
        <div className="toggle__thumb" />
      </div>
      {label && <span className="toggle__label">{label}</span>}
    </div>
  );
};
