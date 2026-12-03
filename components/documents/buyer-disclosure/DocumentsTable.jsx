"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { exportIndexToExcel, exportIndexToPDF } from '@/utils/exportIndexService';

function Modal({ children, onClose, maxWidth = 'max-w-md' }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div onClick={onClose} className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" />
            <div className={`relative bg-white rounded-2xl shadow-2xl w-full ${maxWidth} p-6 z-10 animate-in fade-in zoom-in-95 duration-150`}>
                {children}
            </div>
        </div>
    );
}

export default function DocumentsTable({
    items = [],
    activeStage,
    stages = [],
    onViewItem,
    onRefreshStages,
    showToast = () => { }
}) {
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');

    // Modals & Menu State
    const fileInputRef = React.useRef(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isAddFolderOpen, setIsAddFolderOpen] = useState(false);
    const [folderName, setFolderName] = useState('');
    const [isRenameOpen, setIsRenameOpen] = useState(false);
    const [renameValue, setRenameValue] = useState('');
    const [isMoveOpen, setIsMoveOpen] = useState(false);
    const [targetStageId, setTargetStageId] = useState('');
    const [isMoveItemModalOpen, setIsMoveItemModalOpen] = useState(false);
    const [targetMoveFolderId, setTargetMoveFolderId] = useState(null);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [isExportIndexOpen, setIsExportIndexOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isMobileOverflowOpen, setIsMobileOverflowOpen] = useState(false);
    const [isMobileTypeOpen, setIsMobileTypeOpen] = useState(false);
    const [activeMobileItemMenuId, setActiveMobileItemMenuId] = useState(null);

    React.useEffect(() => {
        const closeMenus = () => {
            setIsMobileOverflowOpen(false);
            setIsMobileTypeOpen(false);
            setActiveMobileItemMenuId(null);
        };
        window.addEventListener('click', closeMenus);
        return () => window.removeEventListener('click', closeMenus);
    }, []);

    // Drill-down State for Folders inside Stage
    const [currentFolder, setCurrentFolder] = useState(null);
    const [folderBreadcrumbs, setFolderBreadcrumbs] = useState([]);

    // Reset folder navigation when stage changes
    React.useEffect(() => {
        setCurrentFolder(null);
        setFolderBreadcrumbs([]);
        setSelectedIds(new Set());
    }, [activeStage?.id, activeStage?.stageNumber]);

    const activeList = currentFolder ? (currentFolder.children || []) : (items || []);

    const handleOpenFolder = (folderItem) => {
        setCurrentFolder(folderItem);
        setFolderBreadcrumbs(prev => [...prev, folderItem]);
        setSelectedIds(new Set());
    };

    const handleNavigateBreadcrumb = (index) => {
        if (index === -1) {
            setCurrentFolder(null);
            setFolderBreadcrumbs([]);
        } else {
            const target = folderBreadcrumbs[index];
            setCurrentFolder(target);
            setFolderBreadcrumbs(prev => prev.slice(0, index + 1));
        }
        setSelectedIds(new Set());
    };

    const handleOpenFile = (fileItem) => {
        const docId = fileItem.docId || fileItem.originalDocumentId || fileItem.id;
        if (docId) {
            if (fileItem.isRedacted) {
                window.open(`/redaction/view?id=${docId}`, '_blank');
            } else {
                window.open(`/view/${docId}`, '_blank');
            }
        } else {
            showToast(`Viewing "${fileItem.name}"...`, 'info');
        }
    };

    // Filter Items by Search & Type
    const filteredItems = activeList.filter(item => {
        const matchesSearch = !searchQuery.trim() || (item.name || '').toLowerCase().includes(searchQuery.toLowerCase().trim());
        const ext = (item.name || '').split('.').pop()?.toLowerCase() || '';
        const itemType = (item.type || '').toLowerCase();

        const matchesType = typeFilter === 'all' ||
            (typeFilter === 'folder' && item.isFolder) ||
            (typeFilter === 'pdf' && (itemType === 'pdf' || ext === 'pdf')) ||
            (typeFilter === 'excel' && (itemType.includes('xls') || ['xlsx', 'xls', 'csv'].includes(ext))) ||
            (typeFilter === 'doc' && (itemType.includes('doc') || ['docx', 'doc', 'rtf'].includes(ext)));

        return matchesSearch && matchesType;
    });

    const isAllSelected = filteredItems.length > 0 && filteredItems.every(i => selectedIds.has(i.id));

    const toggleSelectAll = () => {
        if (isAllSelected) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filteredItems.map(i => i.id)));
        }
    };

    const toggleSelect = (id) => {
        const next = new Set(selectedIds);
        if (next.has(id)) {
            next.delete(id);
        } else {
            next.add(id);
        }
        setSelectedIds(next);
    };

    // Helper to get session safely
    const getSession = () => {
        if (typeof window !== 'undefined') {
            const raw = localStorage.getItem('vdr_session');
            if (raw) {
                try { return JSON.parse(raw); } catch (e) { }
            }
        }
        return {};
    };

    // 1. ADD FOLDER
    const handleAddFolder = async (e) => {
        e?.preventDefault();
        if (!folderName.trim() || !activeStage?.id) return;
        setIsSubmitting(true);
        try {
            const res = await fetch('/api/documents/buyer-disclosure', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'add_folder',
                    name: folderName.trim(),
                    stageId: activeStage.id,
                    session: getSession()
                })
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.error || 'Failed to create folder');
            showToast(`Folder "${folderName.trim()}" created!`);
            setFolderName('');
            setIsAddFolderOpen(false);
            if (onRefreshStages) await onRefreshStages();
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    // 2. RENAME
    const handleRename = async (e) => {
        e?.preventDefault();
        if (!renameValue.trim() || selectedIds.size !== 1) return;
        const selectedId = [...selectedIds][0];
        setIsSubmitting(true);
        try {
            const res = await fetch('/api/documents/buyer-disclosure', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'rename_item',
                    itemId: selectedId,
                    newName: renameValue.trim(),
                    session: getSession()
                })
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.error || 'Failed to rename item');
            showToast(`Renamed to "${renameValue.trim()}"!`);
            setIsRenameOpen(false);
            if (onRefreshStages) await onRefreshStages();
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    // 3. MOVE TO ANOTHER STAGE
    const handleMoveStage = async () => {
        if (!targetStageId || selectedIds.size === 0) return;
        setIsSubmitting(true);
        try {
            const res = await fetch('/api/documents/buyer-disclosure', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'move_stage',
                    itemIds: [...selectedIds],
                    targetStageId,
                    session: getSession()
                })
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.error || 'Failed to move items');
            showToast(data.message || 'Moved items successfully!');
            setIsMoveOpen(false);
            setSelectedIds(new Set());
            if (onRefreshStages) await onRefreshStages();
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    // 4. DELETE
    const handleDelete = async () => {
        if (selectedIds.size === 0) return;
        setIsSubmitting(true);
        try {
            const res = await fetch('/api/documents/buyer-disclosure', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'delete_item',
                    itemIds: [...selectedIds],
                    session: getSession()
                })
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.error || 'Failed to delete items');
            showToast(data.message || 'Items deleted from stage');
            setIsDeleteOpen(false);
            setSelectedIds(new Set());
            if (onRefreshStages) await onRefreshStages();
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    // 5. DOWNLOAD ORIGINAL FILE DIRECTLY
    const handleDownloadOriginal = async (specificItem = null) => {
        let filesToDownload = [];
        if (specificItem && !specificItem.isFolder) {
            filesToDownload = [specificItem];
        } else {
            filesToDownload = filteredItems.filter(i => selectedIds.has(i.id) && !i.isFolder);
            if (filesToDownload.length === 0) {
                const anyNonFolder = filteredItems.find(i => !i.isFolder);
                if (anyNonFolder) {
                    filesToDownload = [anyNonFolder];
                } else {
                    showToast('No downloadable files found in this stage', 'warning');
                    return;
                }
            }
        }

        for (const item of filesToDownload) {
            try {
                showToast(`Downloading "${item.name}"...`);
                const res = await fetch('/api/documents/buyer-disclosure', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action: 'download_file',
                        itemId: item.id,
                        session: getSession()
                    })
                });

                if (!res.ok) throw new Error('Download failed');

                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = item.name;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
                showToast(`Downloaded "${item.name}"!`);
            } catch (err) {
                console.error('Download error:', err);
                showToast(`Failed to download ${item.name}`, 'error');
            }
        }
    };

    // 6. TOGGLE REDACT VERSION (V1 <-> V2)
    const handleToggleRedact = async (item) => {
        if (item.isFolder) return;
        try {
            const res = await fetch('/api/documents/buyer-disclosure', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'toggle_redact',
                    itemId: item.id,
                    session: getSession()
                })
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.error || 'Failed to toggle redaction');
            showToast(data.message || (data.isRedacted ? 'Redacted to V2!' : 'Restored to original (V1)'));
            if (onRefreshStages) await onRefreshStages();
        } catch (err) {
            console.error('Toggle redact error:', err);
            showToast(err.message, 'error');
        }
    };

    // 7. FILE UPLOAD (Upload files into active stage or current folder)
    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0 || !activeStage?.id) return;
        setIsUploading(true);
        showToast(`Uploading ${files.length} file(s)...`);

        const session = getSession();
        const targetFolderDbId = currentFolder?.folderId || currentFolder?.originalFolderId || null;

        for (const file of files) {
            try {
                const formData = new FormData();
                formData.append('file', file);
                formData.append('company_id', session.company_id || '');
                formData.append('workspace_id', session.workspace_id || session.active_workspace_id || '');
                formData.append('uploaded_by', session.id || '');
                if (targetFolderDbId) {
                    formData.append('folder_id', targetFolderDbId);
                }

                // Upload to storage & documents table
                const uploadRes = await fetch('/api/documents/upload', {
                    method: 'POST',
                    body: formData
                });
                const uploadData = await uploadRes.json();
                if (!uploadRes.ok || !uploadData.success) {
                    throw new Error(uploadData.error || `Upload failed for ${file.name}`);
                }

                const docId = uploadData.document?.id || uploadData.id || uploadData.document_id || null;

                // Link to buyer disclosure stage & parent folder
                await fetch('/api/documents/buyer-disclosure', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action: 'add_uploaded_item',
                        stageId: activeStage.id,
                        parentId: currentFolder?.id || null,
                        document: {
                            id: docId,
                            name: file.name,
                            size: file.size,
                            type: (file.name.split('.').pop() || 'file').toLowerCase()
                        },
                        session
                    })
                });
            } catch (err) {
                console.error('File upload error:', err);
                showToast(err.message, 'error');
            }
        }

        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
        showToast('Upload completed successfully!');
        if (onRefreshStages) await onRefreshStages();
    };

    // 8. EXPORT INDEX (Download directly in Excel .xlsx)
    const handleExportExcel = () => {
        try {
            const allItems = [];
            const collect = (list, parentId = null) => {
                (list || []).forEach((it, idx) => {
                    allItems.push({
                        id: it.id,
                        name: it.name,
                        type: it.isFolder ? 'folder' : (it.type || 'file'),
                        parentId: parentId,
                        index: (idx + 1).toString()
                    });
                    if (it.children && it.children.length > 0) {
                        collect(it.children, it.id);
                    }
                });
            };
            collect(items || []);

            exportIndexToExcel(
                allItems,
                new Set(),
                `VDR Buyer Disclosure - ${activeStage?.name || 'Index'}`
            );
            showToast('Document Index exported in Excel (.xlsx)');
        } catch (err) {
            showToast('Excel export failed: ' + err.message, 'error');
        }
    };

    // Available folders in this stage for moving files/folders into another folder
    const availableFolders = React.useMemo(() => {
        const result = [];
        const traverse = (list, prefix = '') => {
            (list || []).forEach(it => {
                if (it.isFolder && !selectedIds.has(it.id)) {
                    result.push({
                        id: it.id,
                        folderId: it.folderId || it.originalFolderId || it.id,
                        name: prefix ? `${prefix} / ${it.name}` : it.name
                    });
                    if (it.children && it.children.length > 0) {
                        traverse(it.children, prefix ? `${prefix} / ${it.name}` : it.name);
                    }
                }
            });
        };
        traverse(items || []);
        return result;
    }, [items, selectedIds]);

    // Move files/folders into another folder inside the stage
    const handleMoveItemsToFolder = async () => {
        if (selectedIds.size === 0) return;
        setIsSubmitting(true);
        try {
            const res = await fetch('/api/documents/buyer-disclosure', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'move_to_folder',
                    itemIds: [...selectedIds],
                    targetFolderId: targetMoveFolderId,
                    session: getSession()
                })
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.error || 'Failed to move items');
            showToast(data.message || 'Items moved successfully!');
            setIsMoveItemModalOpen(false);
            setSelectedIds(new Set());
            if (onRefreshStages) await onRefreshStages();
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Single selected item for rename
    const singleSelectedItem = selectedIds.size === 1 ? activeList.find(i => i.id === [...selectedIds][0]) : null;

    // Available target stages for move (exclude active stage)
    const otherStages = stages.filter(s => s.id !== activeStage?.id && s.stageNumber !== activeStage?.stageNumber);

    return (
        <div className="space-y-2.5 sm:space-y-3">
            {/* ── MOBILE ACTION BAR (Upload, Add Folder, 3-dot Overflow) ── */}
            <div className="md:hidden flex items-center gap-2">
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-bold shadow-2xs transition-colors"
                >
                    {isUploading ? (
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="17 8 12 3 7 8" />
                            <line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                    )}
                    <span>{isUploading ? 'Uploading...' : 'Upload'}</span>
                </button>

                <button
                    type="button"
                    onClick={() => { setFolderName(''); setIsAddFolderOpen(true); }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold shadow-2xs"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                    </svg>
                    <span>Add Folder</span>
                </button>

                <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                        type="button"
                        onClick={() => setIsMobileOverflowOpen((prev) => !prev)}
                        aria-label="More disclosure actions"
                        className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center shadow-2xs"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="12" cy="5" r="2" />
                            <circle cx="12" cy="12" r="2" />
                            <circle cx="12" cy="19" r="2" />
                        </svg>
                    </button>

                    {isMobileOverflowOpen && (
                        <div className="absolute right-0 top-full mt-1.5 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl py-1.5 z-50">
                            <button
                                type="button"
                                onClick={() => { setIsMobileOverflowOpen(false); handleExportExcel(); }}
                                className="w-full text-left px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                                <span>Export Index</span>
                            </button>

                            <Link
                                href={`/documents/buyer-disclosure/access-control?stageId=${activeStage?.id || ''}&stage=${activeStage?.stageNumber || ''}`}
                                onClick={() => setIsMobileOverflowOpen(false)}
                                className="w-full text-left px-3.5 py-2.5 text-xs font-bold text-brand hover:bg-brand-soft flex items-center gap-2.5"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                                <span>Buyer Access Control</span>
                            </Link>

                            <button
                                type="button"
                                disabled={selectedIds.size === 0}
                                onClick={() => {
                                    setIsMobileOverflowOpen(false);
                                    setTargetStageId(otherStages[0]?.id || '');
                                    setIsMoveOpen(true);
                                }}
                                className={`w-full text-left px-3.5 py-2.5 text-xs font-bold flex items-center gap-2.5 ${selectedIds.size === 0 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-700 hover:bg-slate-50'}`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><polyline points="5 9 2 12 5 15" /><polyline points="9 5 12 2 15 5" /><line x1="2" y1="12" x2="22" y2="12" /><line x1="12" y1="2" x2="12" y2="22" /></svg>
                                <span>Move to another stage</span>
                            </button>

                            <button
                                type="button"
                                disabled={selectedIds.size === 0}
                                onClick={() => {
                                    setIsMobileOverflowOpen(false);
                                    setTargetMoveFolderId(null);
                                    setIsMoveItemModalOpen(true);
                                }}
                                className={`w-full text-left px-3.5 py-2.5 text-xs font-bold flex items-center gap-2.5 ${selectedIds.size === 0 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-700 hover:bg-slate-50'}`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
                                <span>Move Items</span>
                            </button>

                            <button
                                type="button"
                                disabled={selectedIds.size === 0}
                                onClick={() => { setIsMobileOverflowOpen(false); setIsDeleteOpen(true); }}
                                className={`w-full text-left px-3.5 py-2.5 text-xs font-bold flex items-center gap-2.5 border-t border-slate-100 mt-1 pt-2 ${selectedIds.size === 0 ? 'text-slate-300 cursor-not-allowed' : 'text-rose-600 hover:bg-rose-50'}`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>
                                <span>Delete</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* ── MOBILE SEARCH & FILTER BAR ── */}
            <div className="md:hidden flex items-center gap-2">
                <div className="relative flex-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Search documents..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bidding-compact-input w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand"
                    />
                </div>
                <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                        type="button"
                        onClick={() => setIsMobileTypeOpen((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 shadow-2xs"
                    >
                        <span>
                            {typeFilter === 'all' ? 'All'
                                : typeFilter === 'folder' ? 'Folders'
                                : typeFilter === 'pdf' ? 'PDF'
                                : typeFilter === 'doc' ? 'Word'
                                : 'Excel'}
                        </span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-slate-400">
                            <polyline points="6 9 12 15 18 9" />
                        </svg>
                    </button>

                    {isMobileTypeOpen && (
                        <div className="absolute right-0 top-full mt-1 w-32 bg-white border border-slate-200 rounded-xl shadow-xl py-1 z-50">
                            {[
                                { value: 'all', label: 'All' },
                                { value: 'folder', label: 'Folders' },
                                { value: 'pdf', label: 'PDF' },
                                { value: 'doc', label: 'Word' },
                                { value: 'excel', label: 'Excel' },
                            ].map((opt) => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => {
                                        setTypeFilter(opt.value);
                                        setIsMobileTypeOpen(false);
                                    }}
                                    className={`w-full text-left px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
                                        typeFilter === opt.value
                                            ? 'bg-brand-soft text-brand'
                                            : 'text-slate-700 hover:bg-slate-50'
                                    }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* ── 1. WHITE SEARCH BAR (Desktop) ── */}
            <div className="hidden md:flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-2xs">
                <div className="relative flex-1">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Search documents..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 text-[12px] bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0e7490] transition-colors"
                    />
                </div>

                <div className="flex items-center gap-3">
                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="text-[12px] font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 cursor-pointer focus:outline-none hover:bg-slate-100 transition-colors"
                    >
                        <option value="all">All types</option>
                        <option value="folder">Folders</option>
                        <option value="pdf">PDF</option>
                        <option value="doc">Word / Documents</option>
                        <option value="excel">Excel</option>
                    </select>

                    <Link
                        href={`/documents/buyer-disclosure/access-control?stageId=${activeStage?.id || ''}&stage=${activeStage?.stageNumber || ''}`}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-bold text-white bg-[#0e7490] hover:bg-[#0c627a] rounded-lg transition-colors whitespace-nowrap shadow-xs cursor-pointer"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        buyer access control
                    </Link>
                </div>
            </div>

            {/* ── 2. ACTION TOOLBAR (Desktop) ── */}
            <div className="hidden md:flex items-center justify-between bg-white px-5 py-2.5 rounded-xl border border-slate-200 shadow-2xs overflow-x-auto gap-4">
                <div className="flex items-center gap-3.5 sm:gap-5 flex-nowrap">
                    {/* Upload */}
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="flex items-center gap-2 px-3 py-1.5 text-[12px] font-bold text-slate-700 hover:bg-teal-50 hover:text-[#0e7490] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        title="Upload files to this stage or folder"
                    >
                        {isUploading ? (
                            <div className="w-3.5 h-3.5 border-2 border-[#0e7490] border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="17 8 12 3 7 8" />
                                <line x1="12" y1="3" x2="12" y2="15" />
                            </svg>
                        )}
                        {isUploading ? 'Uploading...' : 'Upload'}
                    </button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        multiple
                        className="hidden"
                    />

                    {/* Add Folder */}
                    <button
                        type="button"
                        onClick={() => { setFolderName(''); setIsAddFolderOpen(true); }}
                        className="flex items-center gap-2 px-3 py-1.5 text-[12px] font-bold text-slate-700 hover:bg-teal-50 hover:text-[#0e7490] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                        </svg>
                        Add Folder
                    </button>

                    {/* Export Index (Download in Excel) */}
                    <button
                        type="button"
                        onClick={handleExportExcel}
                        className="flex items-center gap-2 px-3 py-1.5 text-[12px] font-bold text-slate-700 hover:bg-teal-50 hover:text-[#0e7490] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        title="Export document index in Excel (.xlsx)"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="16" y1="13" x2="8" y2="13" />
                            <line x1="16" y1="17" x2="8" y2="17" />
                        </svg>
                        Export Index
                    </button>

                    {/* Move to another stage */}
                    <button
                        type="button"
                        disabled={selectedIds.size === 0}
                        onClick={() => {
                            const firstTarget = otherStages[0]?.id || '';
                            setTargetStageId(firstTarget);
                            setIsMoveOpen(true);
                        }}
                        className={`flex items-center gap-2 px-3 py-1.5 text-[12px] font-bold rounded-lg transition-colors whitespace-nowrap ${selectedIds.size === 0
                            ? 'text-slate-400 cursor-not-allowed opacity-50'
                            : 'text-[#0e7490] hover:bg-teal-50 cursor-pointer'
                            }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <polyline points="5 9 2 12 5 15" />
                            <polyline points="9 5 12 2 15 5" />
                            <line x1="2" y1="12" x2="22" y2="12" />
                            <line x1="12" y1="2" x2="12" y2="22" />
                        </svg>
                        Move to another stage
                    </button>

                    {/* Move Items (can move files/folders into another folder) */}
                    <button
                        type="button"
                        disabled={selectedIds.size === 0}
                        onClick={() => {
                            setTargetMoveFolderId(null);
                            setIsMoveItemModalOpen(true);
                        }}
                        className={`flex items-center gap-2 px-3 py-1.5 text-[12px] font-bold rounded-lg transition-colors whitespace-nowrap ${selectedIds.size === 0
                            ? 'text-slate-400 cursor-not-allowed opacity-50'
                            : 'text-[#0e7490] hover:bg-teal-50 cursor-pointer'
                            }`}
                        title="Move selected files/folders into another folder"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                            <line x1="12" y1="11" x2="12" y2="17" />
                            <line x1="9" y1="14" x2="15" y2="14" />
                        </svg>
                        Move Items
                    </button>

                    {/* Delete */}
                    <button
                        type="button"
                        disabled={selectedIds.size === 0}
                        onClick={() => setIsDeleteOpen(true)}
                        className={`flex items-center gap-2 px-3 py-1.5 text-[12px] font-bold rounded-lg transition-colors whitespace-nowrap ${selectedIds.size === 0
                            ? 'text-slate-400 cursor-not-allowed opacity-50'
                            : 'text-rose-600 hover:bg-rose-50 cursor-pointer'
                            }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14H6L5 6" />
                            <path d="M10 11v6M14 11v6" />
                            <path d="M9 6V4h6v2" />
                        </svg>
                        Delete
                    </button>
                </div>
            </div>

            {/* ── DIRECTORY OF FILES/FOLDERS (Breadcrumb Navigation) ── */}
            <div className="flex items-center justify-between bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-2xs">
                <div className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-600 flex-wrap">
                    <button
                        type="button"
                        onClick={() => handleNavigateBreadcrumb(-1)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${folderBreadcrumbs.length === 0
                            ? 'font-bold text-slate-900 bg-slate-100'
                            : 'text-slate-600 hover:text-[#0e7490] hover:bg-slate-50 font-bold'
                            }`}
                        title="Go to Stage Root"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                            <polyline points="9 22 9 12 15 12 15 22" />
                        </svg>
                        {activeStage?.name || 'Stage 1'}
                    </button>

                    {folderBreadcrumbs.map((crumb, idx) => {
                        const isLast = idx === folderBreadcrumbs.length - 1;
                        return (
                            <React.Fragment key={crumb.id || idx}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-slate-400">
                                    <polyline points="9 18 15 12 9 6" />
                                </svg>
                                <button
                                    type="button"
                                    onClick={() => handleNavigateBreadcrumb(idx)}
                                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${isLast
                                        ? 'font-bold text-slate-900 bg-slate-100'
                                        : 'text-slate-600 hover:text-[#0e7490] hover:bg-slate-50'
                                        }`}
                                    title={`Go to ${crumb.name}`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="#fcd34d">
                                        <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
                                    </svg>
                                    {crumb.name}
                                </button>
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>



            {/* ── MOBILE CARD LIST ── */}
            <div className="md:hidden space-y-2 pb-4">
                <div className="flex items-center justify-between px-3 py-2 bg-white rounded-xl border border-slate-200 shadow-2xs">
                    <div className="flex items-center gap-2.5">
                        <input
                            type="checkbox"
                            checked={isAllSelected}
                            onChange={toggleSelectAll}
                            className="w-4 h-4 rounded border-slate-300 accent-[var(--brand)]"
                        />
                        <span className="text-xs font-bold text-slate-600">Name</span>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-400">
                        {selectedIds.size > 0 ? `${selectedIds.size} selected` : `${filteredItems.length} items`}
                    </span>
                </div>

                {filteredItems.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-200 py-10 px-4 text-center">
                        <p className="text-xs font-bold text-slate-600">
                            {searchQuery ? 'No documents match your search' : 'No documents in this stage'}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1">
                            Move documents from Files or create folders to get started
                        </p>
                    </div>
                ) : (
                    filteredItems.map((item) => {
                        const isSelected = selectedIds.has(item.id);
                        const isRedacted = Boolean(item.isRedacted);
                        const redactedVer = isRedacted ? 'V2' : (item.redactedVersion || 'V1');

                        return (
                            <div
                                key={`m-${item.id}`}
                                className={`rounded-xl border px-3 py-2.5 flex items-center gap-2.5 transition-colors shadow-2xs ${
                                    isSelected ? 'bg-brand-soft border-brand' : 'bg-white border-slate-200'
                                }`}
                                onClick={() => {
                                    if (item.isFolder) handleOpenFolder(item);
                                    else handleOpenFile(item);
                                }}
                            >
                                <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onClick={(e) => e.stopPropagation()}
                                    onChange={() => toggleSelect(item.id)}
                                    className="w-4 h-4 rounded border-slate-300 accent-[var(--brand)] shrink-0"
                                />

                                {item.isFolder ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="#fcd34d" className="shrink-0">
                                        <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
                                    </svg>
                                ) : (
                                    <div className="w-7 h-7 bg-slate-100 border border-slate-200 rounded-lg text-[9px] font-black text-slate-600 flex items-center justify-center shrink-0">
                                        {(item.type || 'FILE').toUpperCase().slice(0, 3)}
                                    </div>
                                )}

                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                        <span className="text-[13px] font-bold text-slate-800 truncate">{item.name}</span>
                                        {!item.isFolder && (
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); handleToggleRedact(item); }}
                                                className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-bold border shrink-0 ${
                                                    isRedacted
                                                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                                                        : 'bg-slate-100 text-slate-600 border-slate-200'
                                                }`}
                                            >
                                                {redactedVer}
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-[11px] text-slate-400 font-medium truncate mt-0.5">
                                        {item.version || 'V1'} · {item.size || '--'} · {item.createdAt || 'Oct 29, 2026'}
                                    </p>
                                </div>

                                <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
                                    <button
                                        type="button"
                                        onClick={() => setActiveMobileItemMenuId(activeMobileItemMenuId === item.id ? null : item.id)}
                                        aria-label="Disclosure item actions"
                                        className={`p-1.5 rounded-lg transition-colors ${activeMobileItemMenuId === item.id ? 'bg-brand-soft text-brand' : 'text-slate-500 hover:bg-slate-100'}`}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                            <circle cx="12" cy="5" r="2" />
                                            <circle cx="12" cy="12" r="2" />
                                            <circle cx="12" cy="19" r="2" />
                                        </svg>
                                    </button>

                                    {activeMobileItemMenuId === item.id && (
                                        <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl py-1.5 z-50">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setActiveMobileItemMenuId(null);
                                                    if (item.isFolder) handleOpenFolder(item);
                                                    else handleOpenFile(item);
                                                }}
                                                className="w-full text-left px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                            >
                                                {item.isFolder ? 'Open Folder' : 'View'}
                                            </button>
                                            {!item.isFolder && (
                                                <button
                                                    type="button"
                                                    onClick={() => { setActiveMobileItemMenuId(null); handleToggleRedact(item); }}
                                                    className="w-full text-left px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                                >
                                                    {isRedacted ? 'Mark as V1 (Original)' : 'Mark as V2 (Redacted)'}
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setActiveMobileItemMenuId(null);
                                                    setSelectedIds(new Set([item.id]));
                                                    setTargetStageId(otherStages[0]?.id || '');
                                                    setIsMoveOpen(true);
                                                }}
                                                className="w-full text-left px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                            >
                                                Move to another stage
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setActiveMobileItemMenuId(null);
                                                    setSelectedIds(new Set([item.id]));
                                                    setTargetMoveFolderId(null);
                                                    setIsMoveItemModalOpen(true);
                                                }}
                                                className="w-full text-left px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                            >
                                                Move To Folder
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setActiveMobileItemMenuId(null);
                                                    setSelectedIds(new Set([item.id]));
                                                    setIsDeleteOpen(true);
                                                }}
                                                className="w-full text-left px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 border-t border-slate-100 mt-1 pt-2"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* ── 3. DOCUMENTS TABLE (Desktop) ── */}
            <div className="hidden md:block bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50/80 border-b border-slate-200">
                            <tr>
                                <th className="py-3.5 px-5 w-10">
                                    <input
                                        type="checkbox"
                                        checked={isAllSelected}
                                        onChange={toggleSelectAll}
                                        className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer"
                                    />
                                </th>
                                <th className="py-3.5 px-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Name</th>
                                <th className="py-3.5 px-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Version</th>
                                <th className="py-3.5 px-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Created at</th>
                                <th className="py-3.5 px-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Size</th>
                                <th className="py-3.5 px-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Redacted Version</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {filteredItems.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-14 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#fcd34d" className="opacity-80">
                                                <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
                                            </svg>
                                            <p className="text-[13px] font-bold text-slate-600">
                                                {searchQuery ? 'No documents match your search' : 'No documents in this stage'}
                                            </p>
                                            <p className="text-[12px] text-slate-400">
                                                Move documents from Files or create folders to get started
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredItems.map((item) => {
                                    const isSelected = selectedIds.has(item.id);
                                    const isRedacted = Boolean(item.isRedacted);
                                    const redactedVer = isRedacted ? 'V2' : (item.redactedVersion || 'V1');

                                    return (
                                        <tr
                                            key={item.id}
                                            className={`group transition-colors ${isSelected ? 'bg-teal-50/60' : 'hover:bg-slate-50/70'
                                                }`}
                                        >
                                            {/* Checkbox */}
                                            <td className="py-3.5 px-5">
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={() => toggleSelect(item.id)}
                                                    className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer"
                                                />
                                            </td>

                                            {/* Name */}
                                            <td className="py-3.5 px-4">
                                                <div className="flex items-center gap-3">
                                                    {item.isFolder ? (
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="#fcd34d" className="shrink-0">
                                                            <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
                                                        </svg>
                                                    ) : (
                                                        <div className="w-6 h-6 bg-slate-100 border border-slate-200 rounded text-[9px] font-black text-slate-600 flex items-center justify-center shrink-0">
                                                            {(item.type || 'FILE').toUpperCase().slice(0, 3)}
                                                        </div>
                                                    )}

                                                    <span
                                                        className="text-[13px] font-semibold text-slate-800 hover:text-[#0e7490] hover:underline cursor-pointer transition-colors"
                                                        onClick={() => {
                                                            if (item.isFolder) {
                                                                handleOpenFolder(item);
                                                            } else {
                                                                handleOpenFile(item);
                                                            }
                                                        }}
                                                        title={item.isFolder ? 'Click to open folder' : 'Click to view file'}
                                                    >
                                                        {item.name}
                                                    </span>


                                                </div>
                                            </td>

                                            {/* Version */}
                                            <td className="py-3.5 px-4 text-[12px] font-semibold text-slate-500">
                                                {item.version || 'V1'}
                                            </td>

                                            {/* Created At */}
                                            <td className="py-3.5 px-4 text-[12px] font-semibold text-slate-500 whitespace-nowrap">
                                                {item.createdAt || 'Oct 29, 2026'}
                                            </td>

                                            {/* Size */}
                                            <td className="py-3.5 px-4 text-[12px] font-semibold text-slate-500">
                                                {item.size || '--'}
                                            </td>

                                            {/* Redacted Version Column (Value: V1 for new files, changes to V2 when redacted) */}
                                            <td className="py-3.5 px-4 whitespace-nowrap">
                                                {item.isFolder ? (
                                                    <span className="text-[12px] font-semibold text-slate-400">--</span>
                                                ) : isRedacted ? (
                                                    <span
                                                        onClick={() => handleToggleRedact(item)}
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200 cursor-pointer hover:bg-purple-100 transition-colors shadow-2xs"
                                                        title="Redacted (Click to toggle)"
                                                    >
                                                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                                                        {redactedVer}
                                                    </span>
                                                ) : (
                                                    <span
                                                        onClick={() => handleToggleRedact(item)}
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200 cursor-pointer hover:bg-slate-200 transition-colors shadow-2xs"
                                                        title="New / Original file (Click to redact to V2)"
                                                    >
                                                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                                                        {redactedVer}
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── MODALS ── */}

            {/* 1. Add Folder Modal */}
            {isAddFolderOpen && (
                <Modal onClose={() => setIsAddFolderOpen(false)}>
                    <form onSubmit={handleAddFolder}>
                        <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#0e7490] flex items-center justify-center font-bold mb-3">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">Create New Folder</h3>
                        <p className="text-xs text-slate-500 mb-4">
                            Folder will be created under {activeStage?.name || 'this stage'}.
                        </p>
                        <input
                            type="text"
                            placeholder="Folder Name (e.g., HR, Financials)"
                            value={folderName}
                            onChange={(e) => setFolderName(e.target.value)}
                            autoFocus
                            className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0e7490] focus:bg-white mb-5"
                        />
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setIsAddFolderOpen(false)}
                                disabled={isSubmitting}
                                className="flex-1 py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold rounded-xl text-xs transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting || !folderName.trim()}
                                className="flex-1 py-2.5 bg-[#0e7490] hover:bg-[#0c627a] text-white font-bold rounded-xl text-xs transition-colors shadow-sm disabled:opacity-50"
                            >
                                {isSubmitting ? 'Creating...' : 'Create Folder'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* 2. Rename Modal */}
            {isRenameOpen && (
                <Modal onClose={() => setIsRenameOpen(false)}>
                    <form onSubmit={handleRename}>
                        <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#0e7490] flex items-center justify-center font-bold mb-3">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M12 20h9" />
                                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">Rename Item</h3>
                        <p className="text-xs text-slate-500 mb-4">Enter a new name for the selected item.</p>
                        <input
                            type="text"
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            autoFocus
                            className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0e7490] focus:bg-white mb-5"
                        />
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setIsRenameOpen(false)}
                                disabled={isSubmitting}
                                className="flex-1 py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold rounded-xl text-xs transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting || !renameValue.trim()}
                                className="flex-1 py-2.5 bg-[#0e7490] hover:bg-[#0c627a] text-white font-bold rounded-xl text-xs transition-colors shadow-sm disabled:opacity-50"
                            >
                                {isSubmitting ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* 3. Move to Another Stage Modal */}
            {isMoveOpen && (
                <Modal onClose={() => setIsMoveOpen(false)}>
                    <div>
                        <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#0e7490] flex items-center justify-center font-bold mb-3">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <polyline points="5 9 2 12 5 15" />
                                <polyline points="9 5 12 2 15 5" />
                                <line x1="2" y1="12" x2="22" y2="12" />
                                <line x1="12" y1="2" x2="12" y2="22" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">Move to Another Stage</h3>
                        <p className="text-xs text-slate-500 mb-4">
                            Select destination stage for {selectedIds.size} selected item(s).
                        </p>

                        <div className="space-y-2 mb-5">
                            {otherStages.map((stg) => (
                                <label
                                    key={stg.id}
                                    onClick={() => setTargetStageId(stg.id)}
                                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${targetStageId === stg.id
                                        ? 'border-[#0e7490] bg-teal-50/40 text-slate-900 font-bold'
                                        : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="radio"
                                            name="moveStageRadio"
                                            checked={targetStageId === stg.id}
                                            onChange={() => setTargetStageId(stg.id)}
                                            className="accent-[#0e7490]"
                                        />
                                        <div>
                                            <p className="text-xs font-bold text-slate-800">{stg.name}</p>
                                            <p className="text-[11px] text-slate-400">
                                                {stg.itemCount ?? (stg.items ? stg.items.length : 0)} items • {stg.buyerAccess === 'can_view' ? 'Buyer can view' : 'Hidden from buyer'}
                                            </p>
                                        </div>
                                    </div>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${stg.buyerAccess === 'can_view'
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-slate-100 text-slate-500'
                                        }`}>
                                        {stg.buyerAccess === 'can_view' ? 'Visible' : 'Hidden'}
                                    </span>
                                </label>
                            ))}
                        </div>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setIsMoveOpen(false)}
                                disabled={isSubmitting}
                                className="flex-1 py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold rounded-xl text-xs transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleMoveStage}
                                disabled={isSubmitting || !targetStageId}
                                className="flex-1 py-2.5 bg-[#0e7490] hover:bg-[#0c627a] text-white font-bold rounded-xl text-xs transition-colors shadow-sm disabled:opacity-50"
                            >
                                {isSubmitting ? 'Moving...' : 'Confirm Move'}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* 3b. Move Items into Folder Modal */}
            {isMoveItemModalOpen && (
                <Modal onClose={() => setIsMoveItemModalOpen(false)}>
                    <div>
                        <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#0e7490] flex items-center justify-center font-bold mb-3">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                                <line x1="12" y1="11" x2="12" y2="17" />
                                <line x1="9" y1="14" x2="15" y2="14" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">Move {selectedIds.size} item(s) to folder</h3>
                        <p className="text-xs text-slate-500 mb-4">
                            Select a destination folder in {activeStage?.name || 'this stage'}:
                        </p>

                        <div className="space-y-1.5 max-h-60 overflow-y-auto mb-5 pr-1">
                            <button
                                type="button"
                                onClick={() => setTargetMoveFolderId(null)}
                                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[12px] font-bold transition-all cursor-pointer ${targetMoveFolderId === null
                                        ? 'bg-[#0e7490] text-white shadow-2xs'
                                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                                    }`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                                    <polyline points="9 22 9 12 15 12 15 22" />
                                </svg>
                                <span>{activeStage?.name || 'Stage Root'} (Top Level)</span>
                            </button>

                            {availableFolders.map(folder => (
                                <button
                                    key={folder.id}
                                    type="button"
                                    onClick={() => setTargetMoveFolderId(folder.id)}
                                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[12px] font-bold transition-all cursor-pointer ${targetMoveFolderId === folder.id
                                            ? 'bg-[#0e7490] text-white shadow-2xs'
                                            : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                                        }`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="#fcd34d">
                                        <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
                                    </svg>
                                    <span className="truncate">{folder.name}</span>
                                </button>
                            ))}

                            {availableFolders.length === 0 && (
                                <p className="text-[11px] text-slate-400 italic px-2 py-1">
                                    No other folders available in this stage. Create a folder using &quot;Add Folder&quot; first.
                                </p>
                            )}
                        </div>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setIsMoveItemModalOpen(false)}
                                disabled={isSubmitting}
                                className="flex-1 py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold rounded-xl text-xs transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleMoveItemsToFolder}
                                disabled={isSubmitting}
                                className="flex-1 py-2.5 bg-[#0e7490] hover:bg-[#0c627a] text-white font-bold rounded-xl text-xs transition-colors shadow-sm disabled:opacity-50"
                            >
                                {isSubmitting ? 'Moving...' : 'Move Here'}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* 4. Delete Confirmation Modal */}
            {isDeleteOpen && (
                <Modal onClose={() => setIsDeleteOpen(false)}>
                    <div>
                        <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold mb-3">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14H6L5 6" />
                                <path d="M10 11v6M14 11v6" />
                                <path d="M9 6V4h6v2" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">Delete Selected Items?</h3>
                        <p className="text-xs text-slate-500 mb-5">
                            Are you sure you want to remove {selectedIds.size} item(s) from {activeStage?.name || 'this stage'}?
                        </p>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setIsDeleteOpen(false)}
                                disabled={isSubmitting}
                                className="flex-1 py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold rounded-xl text-xs transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={isSubmitting}
                                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition-colors shadow-sm disabled:opacity-50"
                            >
                                {isSubmitting ? 'Deleting...' : 'Delete Items'}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}