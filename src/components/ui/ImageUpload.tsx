import React, { useRef, useState } from 'react';
import { Button } from './Button';
import './ImageUpload.css';

interface ImageUploadProps {
  value?: string | null;
  onChange: (file: File | null) => void;
  onRemove?: () => void;
  previewUrl?: string | null;
  label?: string;
  error?: string;
}

/**
 * Image Upload Component
 * 
 * Handles image file selection with preview.
 */
export const ImageUpload: React.FC<ImageUploadProps> = ({
  value,
  onChange,
  onRemove,
  previewUrl,
  label,
  error,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(previewUrl || null);
  const [fileName, setFileName] = useState<string | null>(value || null);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      onChange(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClear = () => {
    setPreview(null);
    setFileName(null);
    onChange(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    // Signal parent to delete the existing image from bucket/DB
    if (previewUrl && onRemove) {
      onRemove();
    }
  };

  return (
    <div className={`image-upload ${error ? 'image-upload--error' : ''}`}>
      {label && <label className="image-upload__label">{label}</label>}
      
      <div className="image-upload__container">
        {preview ? (
          <div className="image-upload__preview">
            <img src={preview} alt="Preview" className="image-upload__image" />
            <div className="image-upload__overlay">
              <Button type="button" variant="secondary" size="sm" onClick={handleClick}>
                Change
              </Button>
              <Button type="button" variant="danger" size="sm" onClick={handleClear}>
                Remove
              </Button>
            </div>
          </div>
        ) : (
          <div className="image-upload__dropzone" onClick={handleClick}>
            <span className="image-upload__icon">🖼️</span>
            <span className="image-upload__text">Click to upload image</span>
            <span className="image-upload__hint">PNG, JPG, WebP up to 5MB</span>
          </div>
        )}
        
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleChange}
          className="image-upload__input"
        />
      </div>
      
      {fileName && !preview && (
        <span className="image-upload__filename">{fileName}</span>
      )}
      
      {error && <span className="image-upload__error">{error}</span>}
    </div>
  );
};
