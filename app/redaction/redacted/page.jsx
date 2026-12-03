"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/utils/supabase/client";
import { FaFilePdf, FaEye, FaTrash } from "react-icons/fa";

export default function RedactedFilesPage() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);

  useEffect(() => {
    const raw = localStorage.getItem('vdr_session');
    if (!raw) return;
    const parsed = JSON.parse(raw);
    setSession(parsed);

    const fetchFiles = async () => {
      setLoading(true);
      try {
        const folderPath = `users/${parsed.id}`;
        const { data, error } = await supabase
          .storage
          .from('redacted-files')
          .list(folderPath, {
            limit: 100,
            offset: 0,
            sortBy: { column: 'created_at', order: 'desc' }
          });

        if (error) throw error;
        // The .list API might return an empty `.emptyFolderPlaceholder` file, we filter it out.
        setFiles(data?.filter(f => f.name !== '.emptyFolderPlaceholder') || []);
      } catch (err) {
        console.error("Error fetching redacted files:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFiles();
  }, []);

  const handleView = async (file) => {
    try {
      const path = `users/${session.id}/${file.name}`;
      const ext = file.name.split('.').pop().toLowerCase();
      
      if (ext !== 'pdf') {
        const { data: rd } = await supabase
          .from('redacted_documents')
          .select('document_id')
          .eq('redacted_path', path)
          .maybeSingle();
          
        if (rd?.document_id) {
          window.open(`/redaction/view?id=${rd.document_id}`, "_blank");
          return;
        }
      }

      const { data, error } = await supabase.storage.from('redacted-files').createSignedUrl(path, 3600);
      if (error) throw error;
      window.open(data.signedUrl, '_blank');
    } catch (err) {
      alert("Failed to open document: " + err.message);
    }
  };

  const handleDelete = async (file) => {
    if (!confirm(`Are you sure you want to delete ${file.name}?`)) return;
    try {
      const path = `users/${session.id}/${file.name}`;
      const { error } = await supabase.storage.from('redacted-files').remove([path]);
      if (error) throw error;
      setFiles(files.filter(f => f.name !== file.name));
    } catch (err) {
      alert("Delete failed: " + err.message);
    }
  };

  const formatBytes = (bytes) => {
      if (!bytes || bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="flex w-full h-full bg-[#FAFBFD] p-3.5 sm:p-6 flex-col overflow-y-auto">
      <h1 className="text-lg sm:text-2xl font-bold text-slate-800 mb-3.5 sm:mb-6">Redacted Files</h1>
      
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-4 border-slate-200 border-t-[var(--brand)] rounded-full animate-spin" />
        </div>
      ) : files.length === 0 ? (
        <div className="text-center text-slate-500 py-10 px-4 text-xs sm:text-sm bg-white rounded-xl border border-slate-200 shadow-sm">
          No redacted files found in the bucket.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
          {files.map((file, idx) => (
            <div key={idx} className="bg-white p-3 sm:p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col hover:border-[var(--brand)] hover:shadow-md transition-all group">
              <div className="flex items-start justify-between mb-2.5 sm:mb-3">
                <div className="flex items-center gap-2.5 sm:gap-3 overflow-hidden">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center flex-shrink-0">
                    <FaFilePdf className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="overflow-hidden flex-1">
                    <h3 className="text-[13px] sm:text-sm font-semibold text-slate-800 truncate" title={file.name}>{file.name}</h3>
                    <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                      {formatBytes(file.metadata?.size || 0)} • {new Date(file.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-auto pt-2.5 sm:pt-3 border-t border-slate-100 flex justify-end gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleView(file)}
                  className="px-2.5 py-1.5 sm:px-3 text-[11px] sm:text-xs font-bold text-slate-600 bg-slate-100 hover:bg-[var(--brand-soft)] hover:text-[var(--brand)] rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <FaEye /> View Document
                </button>
                <button 
                  onClick={() => handleDelete(file)}
                  className="px-2.5 py-1.5 sm:px-3 text-[11px] sm:text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <FaTrash /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
