import React, { useState, useEffect } from 'react';
import { Button, Input, Select, Toggle, ImageUpload, MultiFileUpload } from '../../components/ui';
import { industryService } from '../../services/industryService';
import { assetsService } from '../../services/assetsService';
import type { CreateWebTemplateInput, Industry } from '../../types';
import './TemplateForm.css';

export interface TemplateFormData extends CreateWebTemplateInput {
  imageFile?: File | null;
  imageRemoved?: boolean;
  // CSS/JS are tracked in DB
  newCssFiles?: File[];
  newJsFiles?: File[];
  removedCssPaths?: string[];
  removedJsPaths?: string[];
  // Images/Fonts/Videos are uploaded but NOT tracked in DB
  newImageFiles?: File[];
  newFontFiles?: File[];
  newVideoFiles?: File[];
}

interface TemplateFormProps {
  initialData?: CreateWebTemplateInput;
  initialImageUrl?: string | null;
  onSubmit: (data: TemplateFormData) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

/**
 * Template Form Component
 */
export const TemplateForm: React.FC<TemplateFormProps> = ({
  initialData,
  initialImageUrl,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) => {
  const [name, setName] = useState(initialData?.name || '');
  const [industry, setIndustry] = useState(initialData?.industry || '');
  const [isFree, setIsFree] = useState(initialData?.is_free ?? true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageRemoved, setImageRemoved] = useState(false);
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // CSS/JS tracked in DB
  const [newCssFiles, setNewCssFiles] = useState<File[]>([]);
  const [removedCssPaths, setRemovedCssPaths] = useState<string[]>([]);
  const [newJsFiles, setNewJsFiles] = useState<File[]>([]);
  const [removedJsPaths, setRemovedJsPaths] = useState<string[]>([]);
  
  // Images/Fonts/Videos NOT tracked in DB - just upload
  const [newImageFiles, setNewImageFiles] = useState<File[]>([]);
  const [newFontFiles, setNewFontFiles] = useState<File[]>([]);
  const [newVideoFiles, setNewVideoFiles] = useState<File[]>([]);

  useEffect(() => {
    loadIndustries();
  }, []);

  const loadIndustries = async () => {
    const response = await industryService.getAll();
    if (!response.error) {
      setIndustries(response.data);
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Template name is required';
    if (!industry) newErrors.industry = 'Industry is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    onSubmit({
      name: name.trim(),
      industry,
      is_free: isFree,
      image: initialData?.image,
      css_files: initialData?.css_files,
      js_files: initialData?.js_files,
      imageFile,
      imageRemoved,
      newCssFiles,
      newJsFiles,
      removedCssPaths,
      removedJsPaths,
      newImageFiles,
      newFontFiles,
      newVideoFiles,
    });
  };

  // Existing CSS/JS files from DB
  const existingCssFiles = (initialData?.css_files || []).map((path) => ({
    path,
    name: path.split('/').pop() || path,
    url: assetsService.getPublicUrl(path),
  }));

  const existingJsFiles = (initialData?.js_files || []).map((path) => ({
    path,
    name: path.split('/').pop() || path,
    url: assetsService.getPublicUrl(path),
  }));

  return (
    <form onSubmit={handleSubmit} className="template-form">
      <div className="template-form__fields">
        <Input
          label="Template Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter template name"
          error={errors.name}
        />
        
        <Select
          label="Industry"
          value={industry}
          onChange={setIndustry}
          options={industries.map((ind) => ({
            value: ind.id,
            label: ind.label,
          }))}
          placeholder="Select an industry"
          error={errors.industry}
        />
        
        <ImageUpload
          label="Template Thumbnail"
          value={initialData?.image}
          previewUrl={imageRemoved ? undefined : initialImageUrl}
          onChange={setImageFile}
          onRemove={() => {
            setImageRemoved(true);
            setImageFile(null);
          }}
        />
        
        <div className="template-form__section-title">Code Assets (tracked in database)</div>
        <div className="template-form__assets">
          <MultiFileUpload
            label="CSS Files"
            accept=".css"
            fileType="css"
            existingFiles={existingCssFiles}
            onFilesChange={(files, removed) => {
              setNewCssFiles(files);
              setRemovedCssPaths(removed);
            }}
          />
          
          <MultiFileUpload
            label="JS Files"
            accept=".js"
            fileType="js"
            existingFiles={existingJsFiles}
            onFilesChange={(files, removed) => {
              setNewJsFiles(files);
              setRemovedJsPaths(removed);
            }}
          />
        </div>
        
        <div className="template-form__section-title">Media Assets (folder upload, not tracked)</div>
        <div className="template-form__assets">
          <MultiFileUpload
            label="Images"
            accept=".png,.jpg,.jpeg,.gif,.webp,.svg"
            fileType="images"
            allowFolder
            onFilesChange={(files) => setNewImageFiles(files)}
          />
          
          <MultiFileUpload
            label="Fonts"
            accept=".woff,.woff2,.ttf,.otf,.eot"
            fileType="fonts"
            allowFolder
            onFilesChange={(files) => setNewFontFiles(files)}
          />
        </div>
        
        <MultiFileUpload
          label="Videos"
          accept=".mp4,.webm,.ogg"
          fileType="videos"
          allowFolder
          onFilesChange={(files) => setNewVideoFiles(files)}
        />
        
        <div className="template-form__toggle">
          <Toggle
            checked={isFree}
            onChange={setIsFree}
            label="Free Template"
          />
          <span className="template-form__toggle-hint">
            {isFree ? 'Available to all users' : 'Premium users only'}
          </span>
        </div>
      </div>
      
      <div className="template-form__actions">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" isLoading={isSubmitting}>
          {initialData ? 'Save Changes' : 'Create Template'}
        </Button>
      </div>
    </form>
  );
};
