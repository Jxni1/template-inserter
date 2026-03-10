import React, { useRef, useState } from 'react';
import { Button } from './Button';
import './MultiFileUpload.css';

interface ExistingFile {
  path: string;
  name: string;
  url: string;
}

type FileTypeCategory = 'css' | 'js' | 'images' | 'fonts' | 'videos';

interface MultiFileUploadProps {
  label?: string;
  accept: string;
  existingFiles?: ExistingFile[];
  onFilesChange: (newFiles: File[], removedPaths: string[]) => void;
  error?: string;
  fileType: FileTypeCategory;
  allowFolder?: boolean;
}

const ICONS: Record<FileTypeCategory, string> = {
  css: '🎨',
  js: '⚡',
  images: '🖼️',
  fonts: '🔤',
  videos: '🎬',
};

const LABELS: Record<FileTypeCategory, string> = {
  css: 'CSS',
  js: 'JavaScript',
  images: 'Image',
  fonts: 'Font',
  videos: 'Video',
};

/**
 * Multi-File Upload Component
 * 
 * Handles uploading multiple files or folders with existing file management.
 */
export const MultiFileUpload: React.FC<MultiFileUploadProps> = ({
  label,
  accept,
  existingFiles = [],
  onFilesChange,
  error,
  fileType,
  allowFolder = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [removedPaths, setRemovedPaths] = useState<string[]>([]);

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFolderClick = () => {
    folderInputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    // Filter to only include files matching accept pattern if folder upload
    const filteredFiles = files.filter((file) => {
      if (!accept) return true;
      const extensions = accept.split(',').map(ext => ext.trim().toLowerCase());
      const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
      return extensions.some(ext => ext === fileExt || ext === '*');
    });
    
    const updatedFiles = [...newFiles, ...filteredFiles];
    setNewFiles(updatedFiles);
    onFilesChange(updatedFiles, removedPaths);
    
    // Reset input
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleRemoveNew = (index: number) => {
    const updatedFiles = newFiles.filter((_, i) => i !== index);
    setNewFiles(updatedFiles);
    onFilesChange(updatedFiles, removedPaths);
  };

  const handleRemoveExisting = (path: string) => {
    const updatedRemoved = [...removedPaths, path];
    setRemovedPaths(updatedRemoved);
    onFilesChange(newFiles, updatedRemoved);
  };

  const activeExisting = existingFiles.filter(
    (file) => !removedPaths.includes(file.path)
  );

  const totalCount = activeExisting.length + newFiles.length;
  const icon = ICONS[fileType];
  const typeLabel = LABELS[fileType];

  return (
    <div className={`multi-upload ${error ? 'multi-upload--error' : ''}`}>
      {label && (
        <div className="multi-upload__header">
          <label className="multi-upload__label">{label}</label>
          <span className="multi-upload__count">{totalCount} files</span>
        </div>
      )}

      <div className="multi-upload__buttons">
        <div className="multi-upload__dropzone" onClick={handleFileClick}>
          <span className="multi-upload__icon">{icon}</span>
          <span className="multi-upload__text">Add {typeLabel} Files</span>
          <span className="multi-upload__hint">
            {accept.replace(/\./g, '').toUpperCase()}
          </span>
        </div>
        
        {allowFolder && (
          <div className="multi-upload__dropzone multi-upload__dropzone--folder" onClick={handleFolderClick}>
            <span className="multi-upload__icon">📁</span>
            <span className="multi-upload__text">Add Folder</span>
            <span className="multi-upload__hint">Upload entire folder</span>
          </div>
        )}
      </div>

      {/* File input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple
        onChange={handleChange}
        className="multi-upload__input"
      />
      
      {/* Folder input */}
      {allowFolder && (
        <input
          ref={folderInputRef}
          type="file"
          // @ts-expect-error webkitdirectory is not in React types
          webkitdirectory=""
          directory=""
          multiple
          onChange={handleChange}
          className="multi-upload__input"
        />
      )}

      {(activeExisting.length > 0 || newFiles.length > 0) && (
        <div className="multi-upload__list">
          {activeExisting.map((file) => (
            <div key={file.path} className="multi-upload__item multi-upload__item--existing">
              <span className="multi-upload__item-icon">📄</span>
              <span className="multi-upload__item-name" title={file.name}>
                {file.name}
              </span>
              <span className="multi-upload__item-badge">Saved</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveExisting(file.path);
                }}
              >
                ✕
              </Button>
            </div>
          ))}
          
          {newFiles.map((file, index) => (
            <div key={`new-${index}-${file.name}`} className="multi-upload__item multi-upload__item--new">
              <span className="multi-upload__item-icon">📄</span>
              <span className="multi-upload__item-name" title={file.name}>
                {file.name}
              </span>
              <span className="multi-upload__item-badge multi-upload__item-badge--new">New</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveNew(index);
                }}
              >
                ✕
              </Button>
            </div>
          ))}
        </div>
      )}

      {error && <span className="multi-upload__error">{error}</span>}
    </div>
  );
};
