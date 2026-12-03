"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaHistory, FaDownload, FaHistory as FaRestore } from 'react-icons/fa';

export default function DocumentVersionsPage() {
    const router = useRouter();
    const [session, setSession] = useState(null);
    const [versions, setVersions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [restoringId, setRestoringId] = useState(null);
    const [downloading, setDownloading] = useState({});

    // Group state
    const [groupedVersions, setGroupedVersions] = useState({});

    useEffect(() => {
        const raw = localStorage.getItem('vdr_session');
        if (!raw) {
            router.push('/login');
            return;
        }
        setSession(JSON.parse(raw));
    }, [router]);

    useEffect(() => {
        if (!session) return;
        fetchVersions();
    }, [session]);

    const fetchVersions = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/documents/versions/list', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to fetch versions');

            // Group by document
            const grouped = {};
            data.versions.forEach(v => {
                if (!grouped[v.document_id]) {
                    grouped[v.document_id] = {
                        name: v.name,
                        document_id: v.document_id,
                        versions: []
                    };
                }
                grouped[v.document_id].versions.push(v);
            });
            
            // Sort versions within groups by version_number descending
            Object.values(grouped).forEach(group => {
                group.versions.sort((a, b) => b.version_number - a.version_number);
            });

            setGroupedVersions(grouped);
            setVersions(data.versions);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleRestore = async (versionId) => {
        if (!window.confirm("Are you sure you want to restore this version? The current version will be archived.")) return;
        
        try {
            setRestoringId(versionId);
            const res = await fetch('/api/documents/versions/restore', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session, version_id: versionId })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to restore version');
            
            alert('Version restored successfully!');
            fetchVersions();
        } catch (err) {
            alert(err.message);
        } finally {
            setRestoringId(null);
        }
    };

    const handleDownload = async (version, type) => {
        try {
            setDownloading(prev => ({ ...prev, [version.id]: true }));
            const res = await fetch('/api/documents/download', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ docId: version.id, actionType: type, isHistoricalVersion: true, session })
            });

            if (!res.ok) throw new Error('Download failed');

            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            if (type === 'original') {
                a.download = version.name;
            } else {
                const cleanName = version.name.split('.')[0];
                const suffix = type === 'edit' ? 'Editor' : 'SecureView';
                a.download = `${cleanName}_${suffix}_V${version.version_number}.html`;
            }
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            alert("Error downloading file: " + err.message);
        } finally {
            setDownloading(prev => ({ ...prev, [version.id]: false }));
        }
    };

    const handleView = (version) => {
        handleDownload(version, 'view');
    };

    const formatBytes = (bytes) => {
        if (!bytes) return '--';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
        if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
        return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
    };

    if (loading) {
        return (
            <div className="p-8 flex items-center justify-center h-full">
                <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="p-3.5 sm:p-8 h-full overflow-y-auto bg-slate-50">
            <div className="mb-4 sm:mb-6 flex items-center gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-brand-soft flex items-center justify-center shrink-0">
                    <FaHistory className="text-lg sm:text-xl text-brand" />
                </div>
                <div className="min-w-0">
                    <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight truncate">Document Versions</h1>
                    <p className="text-xs sm:text-sm font-medium text-slate-500 truncate">View and restore historical document versions.</p>
                </div>
            </div>

            {error && <div className="p-4 mb-6 bg-red-50 text-red-700 rounded-xl border border-red-200 text-sm">{error}</div>}

            {Object.keys(groupedVersions).length === 0 ? (
                <div className="text-center p-12 bg-white rounded-2xl border border-slate-200">
                    <FaHistory className="text-4xl text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-700 mb-2">No historical versions</h3>
                    <p className="text-sm text-slate-500">Documents that are updated will appear here.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {Object.values(groupedVersions).map(group => (
                        <div key={group.document_id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="bg-slate-50/80 px-4 sm:px-5 py-3 border-b border-slate-200">
                                <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm sm:text-[15px] truncate">
                                    <svg className="w-4 h-4 text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                    <span className="truncate">{group.name}</span>
                                </h3>
                            </div>
                            {/* Mobile Version Cards */}
                            <div className="md:hidden divide-y divide-slate-100">
                                {group.versions.map((v) => (
                                    <div key={`m-${v.id}`} className="p-3.5 space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <span className="inline-flex items-center justify-center px-2 py-0.5 bg-brand-soft text-brand rounded text-[11px] font-bold shrink-0">
                                                    V{v.version_number}
                                                </span>
                                                <span className="text-xs font-bold text-slate-700 truncate">{v.uploaded_by_name}</span>
                                            </div>
                                            <span className="text-[11px] font-semibold text-slate-400 shrink-0">{formatBytes(v.file_size_bytes)}</span>
                                        </div>
                                        {v.upload_comment && (
                                            <p className="text-xs text-slate-600 font-medium">{v.upload_comment}</p>
                                        )}
                                        <div className="flex items-center justify-between gap-2 pt-1">
                                            <span className="text-[11px] text-slate-400">{new Date(v.created_at).toLocaleString()}</span>
                                            <div className="flex items-center gap-2 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => handleDownload(v, 'original')}
                                                    disabled={downloading[v.id]}
                                                    className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-brand disabled:opacity-50"
                                                    title="Original Download"
                                                >
                                                    <FaDownload className="text-xs" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRestore(v.id)}
                                                    disabled={restoringId === v.id}
                                                    className="flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                                >
                                                    <FaRestore className="text-[10px]" />
                                                    {restoringId === v.id ? 'Restoring...' : 'Restore'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {/* Desktop Table */}
                            <div className="hidden md:block overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-white border-b border-slate-100">
                                            <th className="py-3 px-5 font-bold text-[12px] text-slate-400 uppercase tracking-wider">Version</th>
                                            <th className="py-3 px-5 font-bold text-[12px] text-slate-400 uppercase tracking-wider">Comment</th>
                                            <th className="py-3 px-5 font-bold text-[12px] text-slate-400 uppercase tracking-wider">Uploaded By</th>
                                            <th className="py-3 px-5 font-bold text-[12px] text-slate-400 uppercase tracking-wider">Date</th>
                                            <th className="py-3 px-5 font-bold text-[12px] text-slate-400 uppercase tracking-wider">Size</th>
                                            <th className="py-3 px-5 font-bold text-[12px] text-slate-400 uppercase tracking-wider text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {group.versions.map(v => (
                                            <tr key={v.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="py-3 px-5">
                                                    <span className="inline-flex items-center justify-center px-2 py-1 bg-slate-100 text-slate-600 rounded text-[11px] font-bold">
                                                        V{v.version_number}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-5 text-[13px] text-slate-600 font-medium">
                                                    {v.upload_comment || '-'}
                                                </td>
                                                <td className="py-3 px-5 text-[13px] text-slate-700 font-medium">
                                                    {v.uploaded_by_name}
                                                </td>
                                                <td className="py-3 px-5 text-[13px] text-slate-500">
                                                    {new Date(v.created_at).toLocaleString()}
                                                </td>
                                                <td className="py-3 px-5 text-[13px] text-slate-500">
                                                    {formatBytes(v.file_size_bytes)}
                                                </td>
                                                <td className="py-3 px-5 text-right">
                                                    <div className="flex items-center justify-end gap-3">
                                                        <button 
                                                            onClick={() => handleDownload(v, 'original')} 
                                                            disabled={downloading[v.id]}
                                                            className="text-slate-400 hover:text-purple-600 transition-colors disabled:opacity-50" 
                                                            title="Original Download"
                                                        >
                                                            <FaDownload className="text-[15px]" />
                                                        </button>
                                                        <button 
                                                            onClick={() => handleRestore(v.id)}
                                                            disabled={restoringId === v.id}
                                                            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[12px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm ml-2 disabled:opacity-50"
                                                        >
                                                            <FaRestore className="text-[11px]" />
                                                            {restoringId === v.id ? 'Restoring...' : 'Restore'}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
