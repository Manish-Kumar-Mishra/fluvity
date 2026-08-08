import { useState, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui';
import { ArrowLeft, Upload, Lock, FileText, AlertTriangle, RefreshCw } from 'lucide-react';
import { parseAndNormalizeOpenApi } from '@/domain/openapi';
import type { FluvityProject, SpecFormat } from '@/domain/openapi/types';
import type { ApiFlow } from '@/domain/flow/types';
import { useProjectStore } from '@/features/projects/store/useProjectStore';
import { useFlowsStore } from '@/features/flows/store/useFlowsStore';
import { parseFluvityProjectBundle } from '@/domain/project/exportImport';
import { validateImportFile, readFileContent, formatFileSize } from './utils/fileHelper';
import { mapImportError, type DisplayError } from './utils/mapImportError';
import './ImportPage.css';

export type ImportStatus = 'idle' | 'reading' | 'parsing' | 'ready' | 'error';

interface ImportMetadata {
  fileName: string;
  fileSize: number;
  format: SpecFormat;
  project: FluvityProject;
  bundleFlows?: ApiFlow[];
  bundleSettings?: Record<string, any>;
}

export function ImportPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addProject = useProjectStore((state) => state.addProject);
  const updateSettings = useProjectStore((state) => state.updateSettings);
  const importProjectFlows = useFlowsStore((state) => state.importProjectFlows);

  const [status, setStatus] = useState<ImportStatus>('idle');
  const [isDragging, setIsDragging] = useState(false);
  const [importResult, setImportResult] = useState<ImportMetadata | null>(null);
  const [displayError, setDisplayError] = useState<DisplayError | null>(null);

  const handleReset = useCallback(() => {
    setStatus('idle');
    setImportResult(null);
    setDisplayError(null);
    setIsDragging(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const processFile = useCallback(async (file: File) => {
    setDisplayError(null);
    try {
      validateImportFile(file);

      setStatus('reading');
      const content = await readFileContent(file);

      setStatus('parsing');
      await new Promise((r) => setTimeout(r, 40));

      const bundle = parseFluvityProjectBundle(content);

      if (bundle) {
        setImportResult({
          fileName: file.name,
          fileSize: file.size,
          format: bundle.project.specificationFormat || 'JSON',
          project: bundle.project,
          bundleFlows: bundle.flows || [],
          bundleSettings: bundle.settings,
        });
      } else {
        const normalizedProject = parseAndNormalizeOpenApi(content, file.name);

        setImportResult({
          fileName: file.name,
          fileSize: file.size,
          format: normalizedProject.specificationFormat,
          project: normalizedProject,
        });
      }

      setStatus('ready');
    } catch (err) {
      const mapped = mapImportError(err, file.name);
      setDisplayError(mapped);
      setStatus('error');
    }
  }, []);

  const handleDropzoneClick = () => {
    if (status === 'reading' || status === 'parsing') return;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (status === 'idle' || status === 'error') {
      setIsDragging(true);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (status === 'idle' || status === 'error') {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (status === 'reading' || status === 'parsing') return;

    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleCreateProject = () => {
    if (status !== 'ready' || !importResult) return;
    const createdId = addProject(importResult.project);
    if (importResult.bundleFlows && importResult.bundleFlows.length > 0) {
      importProjectFlows(createdId, importResult.bundleFlows);
    }
    if (importResult.bundleSettings) {
      updateSettings(createdId, importResult.bundleSettings);
    }
    navigate(`/project/${createdId}`);
  };

  return (
    <div className="importContainer">
      <Link to="/" className="importBack">
        <ArrowLeft size={14} />
        <span>Back to home</span>
      </Link>

      <div className="importEyebrow">New Project</div>
      <h1 className="importTitle">Import OpenAPI specification</h1>
      <p className="importDescription">
        Upload a JSON or YAML OpenAPI document. The file is processed locally in your browser.
      </p>

      {/* IDLE / READING / PARSING DROPZONE */}
      {(status === 'idle' || status === 'reading' || status === 'parsing') && (
        <div
          className={`importDropzone ${isDragging ? 'importDropzoneDragging' : ''}`}
          role="button"
          tabIndex={0}
          onClick={handleDropzoneClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleDropzoneClick();
          }}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          aria-label="Click or drag to upload an OpenAPI file"
        >
          {status === 'idle' ? (
            <>
              <div className="importDropzoneIconWrap">
                <Upload size={22} />
              </div>
              <div className="importDropzoneTitle">Drop your OpenAPI file here</div>
              <div className="importDropzoneHint">or choose a file from your computer</div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDropzoneClick();
                }}
              >
                Choose File
              </Button>
              <div className="importDropzoneCaption">JSON, YAML or YML</div>
            </>
          ) : (
            <div className="importLoadingWrap">
              <div className="importSpinner" />
              <div className="importDropzoneTitle">
                {status === 'reading' ? 'Reading specification...' : 'Analyzing OpenAPI specification...'}
              </div>
            </div>
          )}
        </div>
      )}

      {/* READY PREVIEW CARD */}
      {status === 'ready' && importResult && (
        <div className="importPreviewCard">
          <div className="importPreviewHeader">
            <div className="importFileBadge">
              <FileText size={16} style={{ color: 'var(--accent)' }} />
              <span>{importResult.fileName}</span>
              <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                ({formatFileSize(importResult.fileSize)})
              </span>
              <span className="importFormatTag">{importResult.format}</span>
            </div>
            <button type="button" className="importReplaceBtn" onClick={handleReset}>
              Replace file
            </button>
          </div>

          <div>
            <div className="importPreviewTitle">{importResult.project.name}</div>
            <div className="importMetaRow">
              <span className="importMetaTag">OpenAPI {importResult.project.openapiVersion}</span>
              <span className="importMetaTag">API v{importResult.project.apiVersion}</span>
            </div>
            {importResult.project.description && (
              <p className="importPreviewDesc">{importResult.project.description}</p>
            )}
          </div>

          <div className="importStatsGrid">
            <div className="importStatPill">
              <span className="importStatValue">{importResult.project.statistics.endpoints}</span>
              <span className="importStatLabel">Endpoints</span>
            </div>
            <div className="importStatPill">
              <span className="importStatValue">{importResult.project.statistics.schemas}</span>
              <span className="importStatLabel">Schemas</span>
            </div>
            <div className="importStatPill">
              <span className="importStatValue">{importResult.project.statistics.domains}</span>
              <span className="importStatLabel">Domains</span>
            </div>
            <div className="importStatPill">
              <span className="importStatValue">{importResult.project.statistics.authenticated}</span>
              <span className="importStatLabel">Authenticated</span>
            </div>
            <div className="importStatPill">
              <span className="importStatValue">{importResult.project.statistics.deprecated}</span>
              <span className="importStatLabel">Deprecated</span>
            </div>
          </div>

          <div className="importActionRow">
            <Button type="button" variant="primary" size="md" onClick={handleCreateProject}>
              Create Project
            </Button>
          </div>
        </div>
      )}

      {/* ERROR CARD */}
      {status === 'error' && displayError && (
        <div className="importErrorBox">
          <AlertTriangle size={28} style={{ color: '#DC2626' }} />
          <div className="importErrorTitle">{displayError.title}</div>
          <div className="importErrorMsg">{displayError.message}</div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleReset}
            style={{ marginTop: '8px' }}
          >
            <RefreshCw size={14} style={{ marginRight: '6px' }} />
            Try another file
          </Button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.yaml,.yml,.fluvity.json"
        className="importHiddenInput"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleFileChange}
      />

      <div className="importPrivacy">
        <span className="importPrivacyIcon">
          <Lock size={12} />
        </span>
        <span>Files are parsed locally and are not uploaded.</span>
      </div>
    </div>
  );
}
