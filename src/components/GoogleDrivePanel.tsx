import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  ExternalLink,
  FileBox,
  FolderOpen,
  Image as ImageIcon,
  LogOut,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  deleteDriveFile,
  downloadDriveFileAsBlob,
  getCurrentGoogleUser,
  getGoogleDriveAccessToken,
  initGoogleDriveAuth,
  listDriveFiles,
  renameDriveFile,
  signInWithGoogleDrive,
  signOutGoogleDrive,
  uploadBlobToGoogleDrive,
  type DriveFileItem,
} from '../services/googleDrive.ts';
import { GoogleSignInButton } from './GoogleSignInButton.tsx';

interface GoogleDrivePanelProps {
  title?: string;
  subtitle?: string;
  imagesOnly?: boolean;
  onSelectFileBlob?: (blob: Blob, file: DriveFileItem) => void | Promise<void>;
  selectLabel?: string;
  allowUploadCustomBlob?: {
    label: string;
    fileName: string;
    mimeType: string;
    getBlob: () => Promise<Blob>;
  };
}

export function GoogleDrivePanel({
  title = 'Google Drive Workspace',
  subtitle = 'Browse your Drive photos, .GLB 3D models, and custom keychain exports.',
  imagesOnly = false,
  onSelectFileBlob,
  selectLabel = 'Use File',
  allowUploadCustomBlob,
}: GoogleDrivePanelProps) {
  const [googleUser, setGoogleUser] = useState<User | null>(() => getCurrentGoogleUser());
  const [needsAuth, setNeedsAuth] = useState<boolean>(() => !getGoogleDriveAccessToken());
  const [loggingIn, setLoggingIn] = useState(false);

  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Explicit user confirmation modal state for destructive / mutating Drive actions
  const [pendingAction, setPendingAction] = useState<
    | { type: 'delete'; file: DriveFileItem }
    | { type: 'rename'; file: DriveFileItem; nextName: string }
    | null
  >(null);

  const fetchFiles = useCallback(async () => {
    if (!getGoogleDriveAccessToken()) {
      setNeedsAuth(true);
      return;
    }
    setLoadingFiles(true);
    setError(null);
    try {
      const items = await listDriveFiles({ query: searchQuery, imagesOnly });
      setFiles(items);
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setNeedsAuth(true);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to load Drive files.');
      }
    } finally {
      setLoadingFiles(false);
    }
  }, [searchQuery, imagesOnly]);

  useEffect(() => {
    const unsub = initGoogleDriveAuth(
      (user) => {
        setGoogleUser(user);
        setNeedsAuth(false);
        fetchFiles();
      },
      () => {
        setGoogleUser(getCurrentGoogleUser());
        setNeedsAuth(true);
      }
    );
    if (getGoogleDriveAccessToken()) {
      setNeedsAuth(false);
      fetchFiles();
    }
    return () => unsub();
  }, [fetchFiles]);

  const handleGoogleLogin = async () => {
    setLoggingIn(true);
    setError(null);
    try {
      const res = await signInWithGoogleDrive();
      setGoogleUser(res.user);
      setNeedsAuth(false);
      await fetchFiles();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleDisconnect = async () => {
    await signOutGoogleDrive();
    setGoogleUser(null);
    setFiles([]);
    setNeedsAuth(true);
  };

  const handleSelectFile = async (file: DriveFileItem) => {
    if (!onSelectFileBlob) return;
    setBusyId(file.id);
    setError(null);
    try {
      const blob = await downloadDriveFileAsBlob(file.id);
      await onSelectFileBlob(blob, file);
      setStatusMsg(`Imported "${file.name}" from Google Drive`);
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setNeedsAuth(true);
      } else {
        setError(err instanceof Error ? err.message : 'Failed to import file.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDirectUpload = async (file: File) => {
    setBusyId('upload');
    setError(null);
    try {
      const uploaded = await uploadBlobToGoogleDrive(
        file,
        file.name,
        file.type || 'application/octet-stream'
      );
      setStatusMsg(`Uploaded "${uploaded.name}" to Google Drive`);
      await fetchFiles();
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setNeedsAuth(true);
      } else {
        setError(err instanceof Error ? err.message : 'Upload failed.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveCustomBlob = async () => {
    if (!allowUploadCustomBlob) return;
    setBusyId('save-custom');
    setError(null);
    try {
      const blob = await allowUploadCustomBlob.getBlob();
      const uploaded = await uploadBlobToGoogleDrive(
        blob,
        allowUploadCustomBlob.fileName,
        allowUploadCustomBlob.mimeType
      );
      setStatusMsg(`Saved "${uploaded.name}" to your Google Drive`);
      await fetchFiles();
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setNeedsAuth(true);
      } else {
        setError(err instanceof Error ? err.message : 'Could not save to Google Drive.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const confirmPendingAction = async () => {
    if (!pendingAction) return;
    setBusyId(pendingAction.file.id);
    setError(null);
    try {
      if (pendingAction.type === 'delete') {
        await deleteDriveFile(pendingAction.file.id);
        setStatusMsg(`Deleted "${pendingAction.file.name}" from Google Drive`);
      } else if (pendingAction.type === 'rename' && pendingAction.nextName.trim()) {
        await renameDriveFile(pendingAction.file.id, pendingAction.nextName.trim());
        setStatusMsg(`Renamed file to "${pendingAction.nextName.trim()}"`);
      }
      setPendingAction(null);
      await fetchFiles();
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setNeedsAuth(true);
      } else {
        setError(err instanceof Error ? err.message : 'Operation failed.');
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#141416] p-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <FolderOpen className="h-4 w-4 text-[#D4AF37]" />
            <h3 className="font-display text-2xl font-semibold text-[#F5F3EE]">{title}</h3>
          </div>
          <p className="mt-1 text-xs text-[#9E9A90]">{subtitle}</p>
        </div>

        {!needsAuth && googleUser && (
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#C7C2B8]">{googleUser.email}</span>
            <button
              type="button"
              onClick={handleDisconnect}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-[#A39E93] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Disconnect
            </button>
          </div>
        )}
      </div>

      {needsAuth ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <p className="mb-4 max-w-md text-xs leading-relaxed text-[#A39E93]">
            Connect your Google account to browse Drive photos for custom photo keychains, export 3D{' '}
            <code className="text-[#E5C56B]">.glb</code> keychain models to Drive, or manage stored
            studio assets.
          </p>
          <GoogleSignInButton
            onClick={handleGoogleLogin}
            disabled={loggingIn}
            label={loggingIn ? 'Connecting to Google...' : 'Sign in with Google'}
          />
          {error && <p className="mt-3 text-xs text-red-400">{error}</p>}
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <div className="relative w-full sm:min-w-[200px] sm:flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8D8980]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchFiles()}
                placeholder="Search Google Drive files..."
                className="w-full rounded-lg border border-white/10 bg-[#0A0A0B] py-2 pr-3 pl-9 text-xs text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={fetchFiles}
              disabled={loadingFiles}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0A0A0B] px-3 py-2 text-xs text-[#F5F3EE] hover:border-[#D4AF37]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingFiles ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#D4AF37]/50 bg-[#0A0A0B] px-3 py-2 text-xs font-medium text-[#E5C56B] hover:bg-[#D4AF37] hover:text-[#0A0A0B]">
              <Upload className="h-3.5 w-3.5" />
              <span>{busyId === 'upload' ? 'Uploading...' : 'Upload to Drive'}</span>
              <input
                type="file"
                onChange={(e) => e.target.files?.[0] && handleDirectUpload(e.target.files[0])}
                className="hidden"
              />
            </label>

            {allowUploadCustomBlob && (
              <button
                type="button"
                onClick={handleSaveCustomBlob}
                disabled={busyId === 'save-custom'}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#D4AF37] px-3.5 py-2 text-xs font-semibold text-[#0A0A0B] hover:bg-[#E5C56B] disabled:opacity-50 sm:w-auto"
              >
                <FileBox className="h-3.5 w-3.5" />
                {busyId === 'save-custom' ? 'Saving...' : allowUploadCustomBlob.label}
              </button>
            )}
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}
          {statusMsg && <p className="text-xs text-emerald-400">{statusMsg}</p>}

          {/* File List */}
          {loadingFiles ? (
            <div className="py-8 text-center text-xs text-[#9E9A90]">Loading Google Drive files...</div>
          ) : files.length === 0 ? (
            <div className="rounded-xl border border-white/5 bg-[#0A0A0B] p-6 text-center text-xs text-[#8D8980]">
              No matching files found in your Google Drive.
            </div>
          ) : (
            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {files.map((file) => {
                const isImage = file.mimeType.startsWith('image/');
                return (
                  <div
                    key={file.id}
                    className="flex flex-col gap-2.5 rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      {file.thumbnailLink && isImage ? (
                        <img
                          src={file.thumbnailLink}
                          alt={file.name}
                          referrerPolicy="no-referrer"
                          className="h-9 w-9 shrink-0 rounded object-cover"
                        />
                      ) : isImage ? (
                        <ImageIcon className="h-5 w-5 shrink-0 text-[#D4AF37]" />
                      ) : (
                        <FileBox className="h-5 w-5 shrink-0 text-[#9E9A90]" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#F5F3EE]">{file.name}</p>
                        <p className="truncate text-[11px] text-[#78746B]">{file.mimeType}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 shrink-0">
                      {onSelectFileBlob && (
                        <button
                          type="button"
                          disabled={busyId === file.id}
                          onClick={() => handleSelectFile(file)}
                          className="rounded-md bg-[#D4AF37] px-3 py-1.5 text-[11px] font-semibold text-[#0A0A0B] hover:bg-[#E5C56B]"
                        >
                          {busyId === file.id ? '...' : selectLabel}
                        </button>
                      )}
                      {file.webViewLink && (
                        <a
                          href={file.webViewLink}
                          target="_blank"
                          rel="noreferrer"
                          title="Open in Google Drive"
                          className="rounded-md p-1.5 text-[#9E9A90] hover:text-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        title="Rename file in Google Drive"
                        onClick={() =>
                          setPendingAction({ type: 'rename', file, nextName: file.name })
                        }
                        className="rounded-md p-1.5 text-[#9E9A90] hover:text-[#E5C56B]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Delete file from Google Drive"
                        onClick={() => setPendingAction({ type: 'delete', file })}
                        className="rounded-md p-1.5 text-[#9E9A90] hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Mandatory Explicit Confirmation Modal for Destructive / Mutating Drive Operations */}
      {pendingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#D4AF37]/40 bg-[#141416] p-6 shadow-2xl">
            <div className="flex items-center gap-2.5 text-[#E5C56B]">
              <AlertTriangle className="h-5 w-5" />
              <h4 className="font-display text-2xl font-semibold text-[#F5F3EE]">
                {pendingAction.type === 'delete'
                  ? 'Delete File from Google Drive?'
                  : 'Rename File in Google Drive?'}
              </h4>
            </div>

            {pendingAction.type === 'delete' ? (
              <p className="mt-3 text-xs leading-relaxed text-[#B5B0A6]">
                Are you sure you want to permanently delete{' '}
                <span className="font-semibold text-[#F5F3EE]">
                  &ldquo;{pendingAction.file.name}&rdquo;
                </span>{' '}
                from your Google Drive? This action modifies your Google Drive data and cannot be
                undone.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                <p className="text-xs text-[#B5B0A6]">
                  Enter the new filename for{' '}
                  <span className="font-semibold text-[#F5F3EE]">{pendingAction.file.name}</span>:
                </p>
                <input
                  value={pendingAction.nextName}
                  onChange={(e) =>
                    setPendingAction({ ...pendingAction, nextName: e.target.value })
                  }
                  className="w-full rounded-lg border border-white/15 bg-[#0A0A0B] px-3 py-2 text-xs text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#C7C2B8] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === pendingAction.file.id}
                onClick={confirmPendingAction}
                className={`rounded-lg px-4 py-2 text-xs font-semibold ${
                  pendingAction.type === 'delete'
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : 'bg-[#D4AF37] text-[#0A0A0B] hover:bg-[#E5C56B]'
                }`}
              >
                {busyId === pendingAction.file.id
                  ? 'Working...'
                  : pendingAction.type === 'delete'
                    ? 'Confirm Delete'
                    : 'Confirm Rename'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
