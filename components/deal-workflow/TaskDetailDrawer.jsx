"use client";

import React, { useState } from 'react';
import { useDealWorkflow, normalizeRole, normalizeStage } from './DealWorkflowContext';
import {
  FileText,
  Paperclip,
  Clock,
  CheckCircle2,
  User,
  ListTodo,
  Trash2,
  Send,
  MessageSquare,
  Lock,
  Globe,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  FileCheck2,
  AlertTriangle,
  Eye,
  ArrowRight,
  Edit3,
  RotateCcw,
  X,
  Folder,
  FolderUp,
  Upload,
  HelpCircle,
  ExternalLink,
  ArrowLeft,
  Building2,
  Users,
  Calendar,
  Flag,
  ChevronsRight,
} from 'lucide-react';
import EditTaskModal from './EditTaskModal';

export default function TaskDetailDrawer() {
  const {
    currentUser,
    selectedTask,
    setSelectedTask,
    claimTask,
    submitForReview,
    approveAndComplete,
    sendBack,
    attachFilesToTask,
    removeFileFromTask,
    moveToDocumentsSection,
    informTaskQuery,
    toggleSubtask,
    addComment,
    deleteTask,
    canUserClaimTask,
    canUserSubmitForReview,
    canUserApproveTask,
    isTaskCreator,
    isTaskAssignee,
    isStageLockedForUser,
    isSubAdminToInternalPrepTask,
    setSigningModalTask,
    setCertificateModalTask,
    setDueDiligenceReviewTask,
  } = useDealWorkflow();

  const [commentText, setCommentText] = useState('');
  const [commentScope, setCommentScope] = useState('INTERNAL');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showRequestChangesModal, setShowRequestChangesModal] = useState(false);
  const [requestChangesComment, setRequestChangesComment] = useState('');
  const [isSubmittingChanges, setIsSubmittingChanges] = useState(false);
  const [isAttachingFiles, setIsAttachingFiles] = useState(false);
  const [isMovingToDocs, setIsMovingToDocs] = useState(false);
  const [moveSuccessMessage, setMoveSuccessMessage] = useState(null);
  const [mobileDetailTab, setMobileDetailTab] = useState('DETAILS');

  if (!selectedTask) return null;

  const isCreator = isTaskCreator ? isTaskCreator(selectedTask, currentUser) : false;
  const isAssignee = isTaskAssignee ? isTaskAssignee(selectedTask, currentUser) : (selectedTask.assigned_to_user === currentUser.name);
  const isStageLocked = isStageLockedForUser ? isStageLockedForUser(selectedTask, currentUser) : false;
  const isSubAdminToInternalPrep = isSubAdminToInternalPrepTask ? isSubAdminToInternalPrepTask(selectedTask) : false;

  const isBuyer = currentUser.side === 'buyer' || selectedTask.creator_side === 'buyer' || selectedTask.target_side === 'buyer';
  const leadRoleName = isBuyer ? 'Guest Lead' : 'Sub Admin';
  const executorRoleName = isBuyer ? 'External User' : 'Internal User';

  const userNormRole = normalizeRole(currentUser?.role);
  const isLeadReviewer = isSubAdminToInternalPrep && (userNormRole === 'sub_admin' || userNormRole === 'guest_lead');
  const canApprove = (!isAssignee || isLeadReviewer) && (canUserApproveTask ? canUserApproveTask(selectedTask, currentUser) : (isCreator || isLeadReviewer));

  const isCreatorSide = currentUser.side === selectedTask.creator_side;
  const isTargetSide = currentUser.side === selectedTask.target_side;

  const subtasksList = selectedTask.subtasks || [];
  const isAdmin = userNormRole === 'super_admin' || userNormRole === 'guest_admin' || userNormRole === 'admin' || userNormRole === 'advisor';
  const isInternalUser = userNormRole === 'internal_user' || userNormRole === 'external_user';

  // Sub Admin to Internal User Flow Rule:
  // In Preparation stage, Internal Users can only view files that THEY uploaded.
  // Other files uploaded by Sub Admin or other Internal Users are visible by name only!
  const isFileUploadedByCurrentUser = (file) => {
    if (!file) return false;
    const myName = (currentUser?.name || '').trim().toLowerCase();
    const myEmail = (currentUser?.email || '').trim().toLowerCase();
    const myId = (currentUser?.id || '').trim().toLowerCase();
    const uploader = (file.uploadedBy || file.uploaded_by || '').trim().toLowerCase();
    const uploaderId = (file.uploadedByUserId || file.uploaded_by_user_id || '').trim().toLowerCase();

    if (uploaderId && myId && uploaderId === myId) return true;
    if (uploader && (uploader === myName || uploader === myEmail)) return true;
    return false;
  };

  const canUserViewTaskFile = (file) => {
    if (!file) return false;
    if (isAdmin || isCreator) return true;
    if (isSubAdminToInternalPrep && isInternalUser) {
      return isFileUploadedByCurrentUser(file);
    }
    return true;
  };

  // If user is creator, they see all subtasks created.
  // For assigned members (like Pranav or Lakshmi), ONLY tasks/subtasks assigned to them are shown!
  const myName = (currentUser?.name || '').trim().toLowerCase();
  const myEmail = (currentUser?.email || '').trim().toLowerCase();
  const myId = (currentUser?.id || '').trim().toLowerCase();

  const isLeadRole = userNormRole === 'sub_admin' || userNormRole === 'guest_lead' || userNormRole === 'admin' || userNormRole === 'super_admin' || userNormRole === 'advisor' || userNormRole === 'guest_admin';
  const displayedSubtasks = (isCreator || isLeadRole)
    ? subtasksList
    : subtasksList.filter((s) => {
      const member = (s.assignedMember || s.assigned_to_user || '').trim().toLowerCase();
      return member && (member === myName || member === myEmail || (myId !== 'session_user' && member === myId));
    });

  const totalSubtasks = displayedSubtasks.length;
  const completedSubtasks = displayedSubtasks.filter((s) => s.status === 'DONE').length;

  const statusSteps = [
    { key: 'TO_DO', label: 'To Do' },
    { key: 'IN_PROGRESS', label: 'In Progress' },
    { key: 'REVIEW', label: 'Review' },
    { key: 'DONE', label: 'Done' },
  ];
  const currentStepIndex = statusSteps.findIndex((s) => s.key === selectedTask.status);

  const isPrepStage = (selectedTask.deal_stage || '').trim().toLowerCase().includes('prep');

  // Collect all attachments from task and subtasks
  const allAttachments = [];
  if (selectedTask.linked_document) {
    allAttachments.push({
      name: selectedTask.linked_document,
      type: 'Linked Document',
      source: 'Main Task',
      signed: Boolean(selectedTask.digital_signature),
    });
  }
  (selectedTask.attachments || []).forEach((att) => {
    allAttachments.push({
      name: att.name || att,
      size: att.size || null,
      type: 'Deliverable File',
      source: att.uploadedBy ? `Uploaded by ${att.uploadedBy}` : 'Task Deliverable',
    });
  });
  displayedSubtasks.forEach((st) => {
    (st.attachments || []).forEach((att) => {
      allAttachments.push({
        name: att.name || att,
        size: att.size || null,
        type: 'Subtask Attachment',
        source: st.title,
      });
    });
  });

  const handleFilesSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setIsAttachingFiles(true);
    try {
      await attachFilesToTask(selectedTask.task_id, files);
    } catch (err) {
      console.error('Error attaching files:', err);
    } finally {
      setIsAttachingFiles(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleRemoveAttachment = async (fileName, idx) => {
    if (!removeFileFromTask) return;
    await removeFileFromTask(selectedTask.task_id, fileName, idx);
  };

  const handleViewFile = (file) => {
    if (!file) return;
    if (!canUserViewTaskFile(file)) {
      alert("Only the file name is visible. In preparation stage, you cannot view files uploaded by other users. You can only view files that you have uploaded.");
      return;
    }
    const fileName = file.name || file;

    // 1. If file already has a blobUrl in active memory
    if (file.blobUrl) {
      window.open(file.blobUrl, '_blank');
      return;
    }

    // 2. If file has a base64 dataUrl
    if (file.dataUrl && typeof window !== 'undefined') {
      try {
        const parts = file.dataUrl.split(';base64,');
        const contentType = parts[0].split(':')[1] || 'application/pdf';
        const raw = window.atob(parts[1]);
        const rawLength = raw.length;
        const uInt8Array = new Uint8Array(rawLength);
        for (let i = 0; i < rawLength; ++i) {
          uInt8Array[i] = raw.charCodeAt(i);
        }
        const blob = new Blob([uInt8Array], { type: contentType });
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, '_blank');
        return;
      } catch (err) {
        console.warn('Error converting dataUrl to blob, falling back to endpoint:', err);
      }
    }

    // 3. If file has a direct view URL
    if (file.url && file.url.startsWith('http')) {
      window.open(file.url, '_blank');
      return;
    }

    // 4. Default to secure inline browser view endpoint
    const taskId = selectedTask?.task_id || '';
    const fileId = file.id || '';
    const endpoint = `/api/deal-tasks/view-attachment?taskId=${encodeURIComponent(taskId)}&fileName=${encodeURIComponent(fileName)}&fileId=${encodeURIComponent(fileId)}&userRole=${encodeURIComponent(currentUser?.role || '')}&userName=${encodeURIComponent(currentUser?.name || '')}`;
    window.open(endpoint, '_blank');
  };

  const handleMoveToDocuments = async () => {
    if (isMovingToDocs) return;
    setIsMovingToDocs(true);
    setMoveSuccessMessage(null);
    try {
      const res = await moveToDocumentsSection(selectedTask.task_id);
      if (res && res.success) {
        setMoveSuccessMessage(
          `Files successfully moved directly to Documents section under folder "${res.targetFolderName || selectedTask.folder_name || 'Preparation Documents'}"! Task marked as Done.`
        );
      }
    } catch (e) {
      console.error('Error moving to documents:', e);
    } finally {
      setIsMovingToDocs(false);
    }
  };

  const isSigningEligible =
    selectedTask.linked_document &&
    selectedTask.status === 'IN_PROGRESS' &&
    !isCreator &&
    (selectedTask.assigned_to_user === currentUser.name || currentUser.role.includes('Admin')) &&
    isTargetSide &&
    !selectedTask.digital_signature;

  const canClaim = canUserClaimTask ? canUserClaimTask(selectedTask, currentUser) : false;
  const canSubmit = canUserSubmitForReview ? canUserSubmitForReview(selectedTask, currentUser) : false;

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || isSubmittingComment) return;
    setIsSubmittingComment(true);
    try {
      await addComment(selectedTask.task_id, commentText, commentScope);
      setCommentText('');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeleteTask = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteTask(selectedTask.task_id);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleConfirmRequestChanges = async (e) => {
    e.preventDefault();
    const comment = requestChangesComment.trim();
    if (!comment || isSubmittingChanges) return;

    setIsSubmittingChanges(true);
    try {
      if (informTaskQuery) {
        await informTaskQuery(selectedTask.task_id, comment);
      } else {
        await sendBack(selectedTask.task_id, comment);
      }
      setShowRequestChangesModal(false);
      setRequestChangesComment('');
    } catch (err) {
      console.error('Error informing query:', err);
    } finally {
      setIsSubmittingChanges(false);
    }
  };

  // Comments filtered by bilateral visibility
  const commentsList = (selectedTask.comments || []).filter((c) => {
    if (c.scope === 'EXTERNAL') return true;
    return c.company === currentUser.company;
  });

  const statusLabel =
    selectedTask.status === 'TO_DO'
      ? 'To Do'
      : selectedTask.status === 'IN_PROGRESS'
      ? 'In Progress'
      : selectedTask.status === 'REVIEW'
      ? 'Review'
      : 'Done';

  const statusBadgeClass =
    selectedTask.status === 'TO_DO'
      ? 'bg-teal-100/80 text-[#006666]'
      : selectedTask.status === 'IN_PROGRESS'
      ? 'bg-sky-100 text-sky-800'
      : selectedTask.status === 'REVIEW'
      ? 'bg-amber-100 text-amber-800'
      : 'bg-emerald-100 text-emerald-800';

  const priorityBadgeClass =
    selectedTask.priority === 'High'
      ? 'bg-rose-50 text-rose-700 border border-rose-200/80'
      : selectedTask.priority === 'Medium'
      ? 'bg-amber-50 text-amber-800 border border-amber-200/80'
      : 'bg-sky-50 text-sky-700 border border-sky-200/80';

  const assigneeDisplay =
    !isCreator && displayedSubtasks.length > 0
      ? currentUser.name
      : selectedTask.assigned_to_user || 'Unassigned';

  const assigneeInitials = (assigneeDisplay || 'U')
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const checklistTotal = displayedSubtasks.length > 0 ? displayedSubtasks.length : 1;
  const checklistDone =
    displayedSubtasks.length > 0
      ? displayedSubtasks.filter((s) => s.status === 'DONE').length
      : selectedTask.status === 'DONE'
      ? 1
      : 0;
  const checklistPercent = Math.round((checklistDone / checklistTotal) * 100);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      {/* Click outside to close */}
      <div
        className="absolute inset-0"
        onClick={() => setSelectedTask(null)}
      />

      {/* =================================================================== */}
      {/* MOBILE VIEW ONLY (< md): Full-screen Task Details matching Image 2  */}
      {/* =================================================================== */}
      <div className="md:hidden fixed inset-0 z-20 flex flex-col bg-[#F8FAFC] animate-in slide-in-from-right duration-200">
        {/* Top App Bar */}
        <div className="px-4 py-3 bg-white border-b border-slate-200/80 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSelectedTask(null)}
              className="p-1.5 -ml-1.5 rounded-xl text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Back to tasks"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-base font-bold text-slate-900 truncate">Task Details</h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isCreator && (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                title="Delete Task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 pt-3 pb-24 space-y-3">
          {/* Delete Confirmation Banner (if open) */}
          {showDeleteConfirm && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900">
              <p className="font-bold">Permanently delete this task?</p>
              <div className="flex items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={handleDeleteTask}
                  disabled={isDeleting}
                  className="px-3 py-1 bg-rose-600 text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-3 py-1 bg-white border border-rose-200 text-slate-700 font-semibold text-xs rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Top Task Summary Card */}
          <div className="bg-gradient-to-br from-teal-50/90 via-white to-teal-50/40 border border-teal-100 rounded-2xl p-3.5 shadow-2xs space-y-2">
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-xl bg-teal-100/70 text-[#006666] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-900 leading-snug break-words">
                    {selectedTask.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                    {selectedTask.task_id} &nbsp;|&nbsp; {selectedTask.deal_stage}
                  </p>
                </div>
              </div>

              <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${statusBadgeClass}`}>
                {statusLabel}
              </span>
            </div>

            <div className="flex items-center gap-2 pl-[50px]">
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${priorityBadgeClass}`}>
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    selectedTask.priority === 'High'
                      ? 'bg-rose-500'
                      : selectedTask.priority === 'Medium'
                      ? 'bg-amber-500'
                      : 'bg-sky-500'
                  }`}
                />
                <span>{selectedTask.priority} Priority</span>
              </span>
            </div>
          </div>

          {/* 4 Tabs: Details | Files | Comments | Activity */}
          <div className="grid grid-cols-4 border-b border-slate-200 bg-transparent">
            {[
              { id: 'DETAILS', label: 'Details', Icon: FileText },
              { id: 'FILES', label: `Files (${allAttachments.length})`, Icon: Paperclip },
              { id: 'COMMENTS', label: `Comments (${commentsList.length})`, Icon: MessageSquare },
              { id: 'ACTIVITY', label: 'Activity', Icon: Clock },
            ].map((tab) => {
              const isTabActive = mobileDetailTab === tab.id;
              const TabIcon = tab.Icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMobileDetailTab(tab.id)}
                  className={`relative pb-2.5 pt-1 flex items-center justify-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    isTabActive ? 'text-[#006666]' : 'text-slate-500'
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                  {isTabActive && (
                    <span className="absolute bottom-0 left-1 right-1 h-[2px] bg-[#006666] rounded-t-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* TAB 1: DETAILS */}
          {mobileDetailTab === 'DETAILS' && (
            <div className="space-y-3">
              {/* Task Information Card */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs">
                <h4 className="text-xs font-bold text-slate-900 mb-2">Task Information</h4>
                <div className="divide-y divide-slate-100 text-xs">
                  <div className="grid grid-cols-12 py-2.5 gap-2">
                    <span className="col-span-5 text-slate-500 font-medium flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Description</span>
                    </span>
                    <span className="col-span-7 text-slate-800 leading-relaxed break-words">
                      {selectedTask.description || 'No description provided.'}
                    </span>
                  </div>

                  <div className="grid grid-cols-12 py-2.5 gap-2 items-center">
                    <span className="col-span-5 text-slate-500 font-medium flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Assigned To</span>
                    </span>
                    <span className="col-span-7 text-slate-900 font-semibold flex items-center gap-1.5 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                        {assigneeInitials}
                      </span>
                      <span className="truncate">{assigneeDisplay}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-12 py-2.5 gap-2 items-center">
                    <span className="col-span-5 text-slate-500 font-medium flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Department</span>
                    </span>
                    <span className="col-span-7 text-slate-900 font-semibold truncate">
                      {selectedTask.department || selectedTask.workstream || '—'}
                    </span>
                  </div>

                  <div className="grid grid-cols-12 py-2.5 gap-2 items-center">
                    <span className="col-span-5 text-slate-500 font-medium flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Group</span>
                    </span>
                    <span className="col-span-7 text-slate-900 font-semibold truncate">
                      {selectedTask.assigned_to_group || '—'}
                    </span>
                  </div>

                  {(selectedTask.folder_name || selectedTask.assigned_folder) && (
                    <div className="grid grid-cols-12 py-2.5 gap-2 items-center">
                      <span className="col-span-5 text-teal-800 font-semibold flex items-center gap-1.5">
                        <Folder className="w-3.5 h-3.5 text-[#006666] shrink-0" />
                        <span>Folder</span>
                      </span>
                      <span className="col-span-7 text-slate-900 font-semibold truncate">
                        {selectedTask.folder_name || selectedTask.assigned_folder}
                        {(selectedTask.subfolder_name || selectedTask.assigned_subfolder) &&
                          ` / ${selectedTask.subfolder_name || selectedTask.assigned_subfolder}`}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-12 py-2.5 gap-2 items-center">
                    <span className="col-span-5 text-slate-500 font-medium flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Due Date</span>
                    </span>
                    <span className="col-span-7 text-slate-900 font-semibold">
                      {selectedTask.due_date || 'Not set'}
                    </span>
                  </div>

                  <div className="grid grid-cols-12 py-2.5 gap-2 items-center">
                    <span className="col-span-5 text-slate-500 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Status</span>
                    </span>
                    <span className="col-span-7">
                      <span className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${statusBadgeClass}`}>
                        {statusLabel}
                      </span>
                    </span>
                  </div>

                  <div className="grid grid-cols-12 py-2.5 gap-2 items-center">
                    <span className="col-span-5 text-slate-500 font-medium flex items-center gap-1.5">
                      <Flag className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Priority</span>
                    </span>
                    <span className="col-span-7">
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${priorityBadgeClass}`}>
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            selectedTask.priority === 'High'
                              ? 'bg-rose-500'
                              : selectedTask.priority === 'Medium'
                              ? 'bg-amber-500'
                              : 'bg-sky-500'
                          }`}
                        />
                        <span>{selectedTask.priority}</span>
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Checklist Card */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <h4 className="font-bold text-slate-900">
                    Checklist ({checklistDone}/{checklistTotal})
                  </h4>
                  <span className="font-bold text-slate-700">{checklistPercent}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#006666] rounded-full transition-all duration-300"
                    style={{ width: `${checklistPercent}%` }}
                  />
                </div>
                <div className="divide-y divide-slate-100">
                  {displayedSubtasks.length > 0 ? (
                    displayedSubtasks.map((st) => {
                      const isItemDone = st.status === 'DONE';
                      const canToggleItem = selectedTask.status === 'IN_PROGRESS' && isAssignee && !isCreator;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          disabled={!canToggleItem}
                          onClick={() => canToggleItem && toggleSubtask && toggleSubtask(selectedTask.task_id, st.id)}
                          className="w-full py-2.5 flex items-center gap-2.5 text-left disabled:cursor-default cursor-pointer"
                        >
                          <span
                            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                              isItemDone
                                ? 'bg-[#006666] border-[#006666] text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {isItemDone && <CheckCircle2 className="w-3 h-3" />}
                          </span>
                          <span className={`text-xs ${isItemDone ? 'line-through text-slate-400' : 'text-slate-800 font-medium'}`}>
                            {st.title}
                          </span>
                        </button>
                      );
                    })
                  ) : (
                    <div className="py-2.5 flex items-center gap-2.5">
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          selectedTask.status === 'DONE'
                            ? 'bg-[#006666] border-[#006666] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {selectedTask.status === 'DONE' && <CheckCircle2 className="w-3 h-3" />}
                      </span>
                      <span className={`text-xs ${selectedTask.status === 'DONE' ? 'line-through text-slate-400' : 'text-slate-800 font-medium'}`}>
                        {selectedTask.title}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FILES */}
          {mobileDetailTab === 'FILES' && (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs space-y-3">
              {isSubAdminToInternalPrep && !isCreator && (
                <div>
                  <input
                    type="file"
                    multiple
                    id="mobile-drawer-file-uploader"
                    className="hidden"
                    onChange={handleFilesSelected}
                  />
                  <label
                    htmlFor="mobile-drawer-file-uploader"
                    className="border-2 border-dashed border-teal-300 bg-teal-50/40 rounded-xl p-3 flex flex-col items-center justify-center gap-1 cursor-pointer text-center"
                  >
                    <Upload className="w-4 h-4 text-[#006666]" />
                    <span className="text-xs font-semibold text-slate-800">
                      {isAttachingFiles ? 'Attaching file(s)...' : 'Tap to Upload Deliverable Files'}
                    </span>
                  </label>
                </div>
              )}

              {allAttachments.length > 0 ? (
                <div className="space-y-2">
                  {allAttachments.map((doc, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-[#006666] shrink-0" />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 truncate">{doc.name}</p>
                          <p className="text-[10px] text-slate-400">{doc.type} · {doc.source}</p>
                        </div>
                      </div>
                      {canUserViewTaskFile(doc) && (
                        <button
                          type="button"
                          onClick={() => handleViewFile(doc)}
                          className="text-[11px] text-[#006666] bg-teal-50 font-semibold px-2.5 py-1 rounded-lg border border-teal-200 shrink-0 cursor-pointer"
                        >
                          View
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 text-center py-6">No files attached yet.</p>
              )}
            </div>
          )}

          {/* TAB 3: COMMENTS */}
          {mobileDetailTab === 'COMMENTS' && (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs space-y-3">
              {commentsList.length > 0 ? (
                <div className="space-y-2">
                  {commentsList.map((c, idx) => (
                    <div key={c.id || idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{c.author || c.user_name || 'Team Member'}</span>
                        <span className="text-[10px] text-slate-400">{c.created_at || c.timestamp || ''}</span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">{c.text || c.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 text-center py-4">No comments yet.</p>
              )}

              <form onSubmit={handlePostComment} className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#006666]"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim() || isSubmittingComment}
                  className="px-3 py-2 rounded-xl bg-[#006666] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: ACTIVITY */}
          {mobileDetailTab === 'ACTIVITY' && (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs space-y-2">
              {Array.isArray(selectedTask.audit_logs) && selectedTask.audit_logs.length > 0 ? (
                selectedTask.audit_logs.map((log, idx) => (
                  <div key={idx} className="py-2 border-b last:border-b-0 border-slate-100 text-xs flex items-start gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#006666] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-slate-800 font-medium">{log.action || log.message || String(log)}</p>
                      {log.timestamp && <p className="text-[10px] text-slate-400">{log.timestamp}</p>}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 text-center py-6">Current status: {statusLabel}</p>
              )}
            </div>
          )}
        </div>

        {/* Bottom Sticky Action Bar (Edit Task + Primary Status Action) */}
        <div className="fixed bottom-0 left-0 right-0 px-4 py-3 bg-white border-t border-slate-200 flex items-center gap-2.5 z-30">
          {(isCreator || (isAssignee && (userNormRole === 'sub_admin' || userNormRole === 'guest_lead'))) && (
            <button
              type="button"
              onClick={() => setIsEditModalOpen(true)}
              className="flex-1 py-2.5 px-3 rounded-full border border-teal-300 text-[#006666] bg-white hover:bg-teal-50 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Task</span>
            </button>
          )}

          {selectedTask.status === 'TO_DO' && (
            isStageLocked ? (
              <span className="flex-1 py-2.5 px-3 rounded-full bg-slate-100 text-slate-500 text-xs font-semibold text-center">
                Stage Locked
              </span>
            ) : canClaim ? (
              <button
                type="button"
                onClick={() => claimTask(selectedTask.task_id)}
                className="flex-[1.4] py-2.5 px-4 rounded-full bg-[#006666] hover:bg-[#005252] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <ChevronsRight className="w-4 h-4" />
                <span>Mark as In Progress</span>
              </button>
            ) : (
              <span className="flex-1 py-2.5 px-3 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold text-center truncate">
                {isCreator ? 'Tracking Mode' : `Assigned to ${assigneeDisplay}`}
              </span>
            )
          )}

          {selectedTask.status === 'IN_PROGRESS' && (
            isSigningEligible ? (
              <button
                type="button"
                onClick={() => setSigningModalTask(selectedTask)}
                className="flex-[1.4] py-2.5 px-4 rounded-full bg-[#006666] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <FileCheck2 className="w-4 h-4" />
                <span>Review &amp; Sign</span>
              </button>
            ) : canSubmit ? (
              <button
                type="button"
                onClick={() => {
                  if (isSubAdminToInternalPrep && (!selectedTask.attachments || selectedTask.attachments.length === 0)) {
                    alert(`Please attach your deliverable files for ${leadRoleName} review before submitting.`);
                    return;
                  }
                  if (normalizeStage(selectedTask.deal_stage || selectedTask.dealStage) === 'Due Diligence') {
                    setDueDiligenceReviewTask(selectedTask);
                    return;
                  }
                  submitForReview(selectedTask.task_id);
                }}
                className="flex-[1.4] py-2.5 px-4 rounded-full bg-[#006666] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <ChevronsRight className="w-4 h-4" />
                <span>Submit Review</span>
              </button>
            ) : (
              <span className="flex-1 py-2.5 px-3 rounded-full bg-blue-50 text-blue-800 text-xs font-semibold text-center truncate">
                In Progress
              </span>
            )
          )}

          {selectedTask.status === 'REVIEW' && (
            canApprove ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setRequestChangesComment('');
                    setShowRequestChangesModal(true);
                  }}
                  className="py-2.5 px-3 rounded-full border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold cursor-pointer"
                >
                  Query
                </button>
                <button
                  type="button"
                  onClick={isSubAdminToInternalPrep ? handleMoveToDocuments : () => approveAndComplete(selectedTask.task_id)}
                  disabled={isMovingToDocs}
                  className="flex-[1.3] py-2.5 px-4 rounded-full bg-[#006666] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSubAdminToInternalPrep ? (isMovingToDocs ? 'Moving...' : 'Move to Docs') : 'Mark as Done'}</span>
                </button>
              </>
            ) : (
              <span className="flex-1 py-2.5 px-3 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold text-center truncate">
                Pending Review &amp; Sign-off
              </span>
            )
          )}

          {selectedTask.status === 'DONE' && (
            <span className="flex-1 py-2.5 px-3 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold text-center">
              Marked as Done ✓
            </span>
          )}
        </div>
      </div>

      {/* =================================================================== */}
      {/* DESKTOP / WEB VIEW (>= md): Unchanged Slide-over Drawer             */}
      {/* =================================================================== */}
      <div className="hidden md:flex absolute inset-y-0 right-0 max-w-full pl-6 sm:pl-10">
        <div className="w-screen max-w-[540px] sm:max-w-xl bg-white shadow-2xl border-l border-slate-200 flex flex-col z-10 animate-in slide-in-from-right duration-300">

          {/* ========================================================================= */}
          {/* HEADER */}
          {/* ========================================================================= */}
          <div className="px-6 pt-5 pb-4 border-b border-slate-200/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-semibold text-slate-500">
                  {selectedTask.task_id}
                </span>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded uppercase tracking-wide ${selectedTask.priority === 'High'
                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                  : selectedTask.priority === 'Medium'
                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                  }`}>
                  {selectedTask.priority}
                </span>
              </div>

              <div className="flex items-center gap-2">
                  {/* Edit Task Button - allows task creator or lead assignee to edit task / divide subtasks */ }
                {(isCreator || (isAssignee && (userNormRole === 'sub_admin' || userNormRole === 'guest_lead'))) && (
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(true)}
                    title="Edit Task & Manage Subtasks"
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-[#006666] hover:bg-teal-50 hover:border-teal-200 transition-colors cursor-pointer flex items-center justify-center"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}

                {/* Delete Task Button - only for creator */}
                {isCreator && (
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    title="Delete Task"
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}

                <button
                  onClick={() => setSelectedTask(null)}
                  className="px-3.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Delete Confirmation Modal / Banner */}
            {showDeleteConfirm && (
              <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 animate-in fade-in duration-150">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-bold">Permanently delete this task?</p>
                    <p className="text-[11px] text-rose-700 mt-0.5">
                      This will remove the task, all subtasks, audit logs, and notes from the database.
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={handleDeleteTask}
                        disabled={isDeleting}
                        className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-md shadow-xs cursor-pointer"
                      >
                        {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(false)}
                        className="px-3 py-1 bg-white border border-rose-200 text-slate-700 font-semibold text-xs rounded-md hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Move to Documents Success Notification */}
            {moveSuccessMessage && (
              <div className="mt-3 p-3.5 rounded-xl bg-teal-50 border border-teal-300 text-teal-950 flex items-start justify-between gap-3 animate-in fade-in slide-in-from-top-1 duration-200">
                <div className="flex items-start gap-2.5 text-xs">
                  <div className="w-6 h-6 rounded-lg bg-teal-100 text-[#006666] flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-bold text-[#006666] text-xs sm:text-sm">Files Moved to Documents Section!</p>
                    <p className="text-[11px] text-teal-800 mt-0.5 leading-relaxed">{moveSuccessMessage}</p>
                    <a
                      href="/documents"
                      className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-md bg-[#006666] hover:bg-[#005252] text-white text-[11px] font-semibold transition-all shadow-2xs"
                    >
                      <Folder className="w-3 h-3 text-white" />
                      <span>Open Documents Section</span>
                      <ArrowRight className="w-3 h-3 text-white" />
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMoveSuccessMessage(null)}
                  className="text-teal-600 hover:text-teal-900 p-1 rounded-lg hover:bg-teal-100/50 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <h2 className="text-xl font-bold text-slate-900 mt-2 tracking-tight leading-snug">
              {selectedTask.title}
            </h2>

            {/* 4-Stage Workflow Stepper Bar */}
            <div className="grid grid-cols-4 gap-2 mt-4">
              {statusSteps.map((step, idx) => {
                const isCurrent = step.key === selectedTask.status;
                const isPassed = idx < currentStepIndex;

                let btnStyle = 'bg-slate-100/80 text-slate-400';
                if (isCurrent) {
                  btnStyle = 'bg-[#006666] text-white font-bold shadow-xs';
                } else if (isPassed || selectedTask.status === 'DONE') {
                  btnStyle = 'bg-emerald-100/70 text-emerald-800 font-semibold border border-emerald-200/60';
                }

                return (
                  <div
                    key={step.key}
                    className={`py-1.5 px-2 rounded-lg text-xs text-center transition-all ${btnStyle}`}
                  >
                    {step.label}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ========================================================================= */}
          {/* BODY CONTENT */}
          {/* ========================================================================= */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-xs text-slate-700">

            {/* --------------------------------------------------------------------- */}
            {/* STAGE 1: TO DO (JUST A LIST OF ASSIGNED TASKS / SUBTASKS) */}
            {/* --------------------------------------------------------------------- */}
            {selectedTask.status === 'TO_DO' && (
              <div className="bg-[#f0fdfa]/70 border border-teal-100 rounded-xl p-4 shadow-2xs">
                {/* Task Creator Notice Banner */}
                {isCreator && (
                  <div className="mb-3 p-3 rounded-lg bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-indigo-950">Task Creator Mode (Cannot Claim)</p>
                      <p className="text-[11px] text-indigo-700 mt-0.5">
                        You created this task. Task creators cannot claim their own task. It is awaiting claim by the assigned member or group.
                      </p>
                    </div>
                  </div>
                )}

                {/* Assigned Folder Upload Target Banner */}
                {(selectedTask.folder_name || selectedTask.assigned_folder) && (
                  <div className="mb-3 p-3 rounded-lg bg-teal-50 border border-teal-200 text-xs text-teal-950 flex items-start gap-2.5">
                    <Folder className="w-4 h-4 text-[#006666] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold text-[#006666]">
                        Assigned Documents Folder: <span className="text-slate-900">{selectedTask.folder_name || selectedTask.assigned_folder}</span>
                        {(selectedTask.subfolder_name || selectedTask.assigned_subfolder) && (
                          <span className="text-teal-700 font-semibold"> / {selectedTask.subfolder_name || selectedTask.assigned_subfolder}</span>
                        )}
                      </p>
                      <p className="text-[11px] text-teal-800">
                        Assigned team members should upload requested documents into this folder under Documents.
                      </p>

                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <ListTodo className="w-4 h-4 text-[#006666]" />
                    <span>Assigned Tasks & Subtasks</span>
                  </h4>
                  <span className="text-[11px] font-semibold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {displayedSubtasks.length > 0 ? `${displayedSubtasks.length} item${displayedSubtasks.length > 1 ? 's' : ''}` : '1 item'}
                  </span>
                </div>

                {displayedSubtasks.length > 0 ? (
                  <div className="space-y-2">
                    {displayedSubtasks.map((st) => (
                      <div
                        key={st.id}
                        className="p-3 rounded-lg bg-white/90 border border-teal-100/80 shadow-2xs space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-xs text-slate-900 leading-snug">
                            {st.title}
                          </span>
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                            To Do
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 pt-0.5 border-t border-slate-100">
                          {st.assignedGroup && (
                            <span className="font-medium text-slate-600 bg-slate-50 px-1.5 py-0.2 rounded border border-slate-200">
                              {st.assignedGroup}
                            </span>
                          )}
                          {st.dueDate && <span>Due {st.dueDate}</span>}
                          <span>·</span>
                          <span className="flex items-center gap-1 font-medium text-slate-700">
                            <User className="w-3 h-3 text-slate-400" />
                            Assigned to: <strong className="text-slate-900">{st.assignedMember || st.assigned_to_user || 'Unassigned'}</strong>
                          </span>
                        </div>
                        {st.attachments && st.attachments.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {st.attachments.map((att, aIdx) => (
                              <span
                                key={aIdx}
                                className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-200"
                              >
                                <Paperclip className="w-2.5 h-2.5 text-[#006666]" />
                                <span className="truncate max-w-[200px] text-teal-800">{att.name || att}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-white/90 border border-teal-100/80 shadow-2xs space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-xs text-slate-900 leading-snug">
                        {selectedTask.title}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                        To Do
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 pt-0.5 border-t border-slate-100">
                      <span>Due {selectedTask.due_date}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1 font-medium text-slate-700">
                        <User className="w-3 h-3 text-slate-400" />
                        Assigned to: <strong className="text-slate-900">{selectedTask.assigned_to_user || selectedTask.assigned_to_group || 'Unassigned (Claimable)'}</strong>
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* --------------------------------------------------------------------- */}
            {/* STAGE 2: IN PROGRESS (CHECKLIST UI EXACTLY AS IN IMAGE) */}
            {/* --------------------------------------------------------------------- */}
            {selectedTask.status === 'IN_PROGRESS' && (
              <div className="bg-[#f0fdfa]/70 border border-teal-100 rounded-xl p-4 shadow-2xs">
                {/* Role Awareness Banner for In Progress */}
                {isCreator ? (
                  <div className="mb-3 p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2">
                    <Clock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-blue-950">In Progress — Progress Monitoring Mode</p>
                      <p className="text-[11px] text-blue-700 mt-0.5">
                        This task is being worked on by <strong>{selectedTask.assigned_to_user || 'Assignee'}</strong>. You can view the progress, but only the assigned member can submit for review.
                      </p>
                    </div>
                  </div>
                ) : isAssignee ? (
                  <div className="mb-3 p-3 rounded-lg bg-teal-50 border border-teal-200 text-xs text-teal-900 flex items-start gap-2">
                    <Clock className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-teal-950">Task In Progress — Assigned to You</p>
                      <p className="text-[11px] text-teal-700 mt-0.5">
                        {isSubAdminToInternalPrep
                            ? `Attach your deliverable files below and complete your checklist items, then click "Submit Review" in the bottom bar to forward to ${leadRoleName} for sign-off.`
                            : 'Complete your deliverables and checklist items below, then click "Submit Review" in the bottom bar to forward to creator for sign-off.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="mb-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-2">
                    <Clock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-900">Task In Progress</p>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Being worked on by <strong>{selectedTask.assigned_to_user || 'Assignee'}</strong>.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="text-sm font-bold text-slate-900">
                    Subtasks
                  </h4>
                  <span className="text-[11px] font-medium text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {displayedSubtasks.length > 0 ? `${completedSubtasks}/${totalSubtasks} completed` : 'In Progress'}
                  </span>
                </div>

                {displayedSubtasks.length > 0 ? (
                  <div className="space-y-2">
                    {displayedSubtasks.map((st) => {
                      const isDone = st.status === 'DONE';
                      const isMine = st.assignedMember === currentUser.name || st.assigned_to_user === currentUser.name;
                      return (
                        <div
                          key={st.id}
                          onClick={() => {
                            if (!isCreator) toggleSubtask(selectedTask.task_id, st.id);
                          }}
                          className={`flex items-start justify-between gap-2 p-2.5 rounded-lg bg-white/80 border border-teal-100/70 transition-colors ${isCreator ? 'cursor-default' : 'hover:bg-white hover:border-teal-200 cursor-pointer'
                            }`}
                        >
                          <div className="flex items-start gap-2.5 min-w-0 flex-1">
                            {isCreator ? (
                              isDone ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                              ) : (
                                <Clock className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                              )
                            ) : (
                              <input
                                type="checkbox"
                                checked={isDone}
                                onChange={() => { }}
                                className="w-4 h-4 mt-0.5 rounded text-[#006666] border-slate-300 accent-[#006666] cursor-pointer"
                              />
                            )}
                            <div className="min-w-0">
                              <div className={`font-medium text-xs leading-snug ${isDone ? (isCreator ? 'text-slate-600 font-semibold' : 'line-through text-slate-400') : 'text-slate-800'}`}>
                                {st.title}
                              </div>
                              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                                {st.assignedGroup && (
                                  <span className="font-medium text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200">
                                    {st.assignedGroup}
                                  </span>
                                )}
                                {st.dueDate && <span>Due {st.dueDate}</span>}
                                <span>·</span>
                                <span className={`font-medium ${isMine ? 'text-[#006666] font-semibold' : 'text-slate-600'}`}>
                                  {st.assignedMember || st.assigned_to_user || 'Unassigned'}
                                </span>
                              </div>
                              {st.attachments && st.attachments.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 mt-1.5">
                                  {st.attachments.map((att, aIdx) => (
                                    <span
                                      key={aIdx}
                                      className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-200"
                                    >
                                      <Paperclip className="w-2.5 h-2.5 text-[#006666]" />
                                      <span className="truncate max-w-[200px] text-teal-800 font-medium">{att.name || att}</span>
                                    </span>
                                  ))}
                                </div>
                              )}
                              {(st.risk_description || st.riskDescription || st.risk_factor || st.riskFactor) && (
                                <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                  <ShieldAlert className="w-3 h-3 text-amber-600 shrink-0" />
                                  <span className="font-bold uppercase">[{st.risk_level || st.riskLevel || 'Risk'}]:</span>
                                  <span className="truncate max-w-[280px]">{st.risk_description || st.riskDescription || st.risk_factor || st.riskFactor}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <span className={`text-[11px] font-medium shrink-0 ${isDone ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                            {isDone ? 'Completed' : 'In Progress'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg bg-white/80 border border-teal-100/70 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        {selectedTask.title}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Due {selectedTask.due_date} · Assigned to {selectedTask.assigned_to_user || 'You'}
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      In Progress
                    </span>
                  </div>
                )}

                {/* ------------------------------------------------------------- */}
                {/* ATTACH PREPARATION FILES SECTION (INTERNAL USER DELIVERABLES) */}
                {/* Strictly for Sub Admin assigning task to Internal User in Preparation stage */}
                {/* ------------------------------------------------------------- */}
                {isSubAdminToInternalPrep && (
                  <div className="mt-3.5 pt-3 border-t border-teal-100">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Paperclip className="w-3.5 h-3.5 text-[#006666]" />
                        <span>Attach Files for {leadRoleName} Review</span>
                      </h5>
                      <span className="text-[10px] font-semibold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                        {(selectedTask.attachments || []).length} attached
                      </span>
                    </div>

                    {/* Target Folder Reminder */}
                    {(selectedTask.folder_name || selectedTask.assigned_folder) && (
                      <div className="mb-2.5 text-[11px] text-teal-900 bg-white/90 p-2 rounded-lg border border-teal-200/80 flex items-center gap-1.5">
                        <Folder className="w-3.5 h-3.5 text-[#006666] shrink-0" />
                        <span>
                          Target Documents Folder: <strong className="text-slate-900">{selectedTask.folder_name || selectedTask.assigned_folder}</strong>
                          {(selectedTask.subfolder_name || selectedTask.assigned_subfolder) && (
                            <span className="text-[#006666] font-semibold"> / {selectedTask.subfolder_name || selectedTask.assigned_subfolder}</span>
                          )}
                        </span>
                      </div>
                    )}

                    {/* Upload Area for Assignee */}
                    {!isCreator && (
                      <div className="mb-2.5">
                        <input
                          type="file"
                          multiple
                          id="drawer-file-uploader"
                          className="hidden"
                          onChange={handleFilesSelected}
                        />
                        <label
                          htmlFor="drawer-file-uploader"
                          className="border-2 border-dashed border-teal-300 hover:border-[#006666] bg-white hover:bg-teal-50/50 rounded-xl p-3.5 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all text-center group"
                        >
                          <div className="w-8 h-8 rounded-full bg-teal-100 text-[#006666] flex items-center justify-center group-hover:scale-105 transition-transform">
                            <Upload className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-semibold text-slate-800 group-hover:text-[#006666]">
                            {isAttachingFiles ? 'Attaching file(s)...' : 'Click to Upload Deliverable Files'}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            Attach the files you need to submit for Sub Admin review (PDF, Excel, Word, etc.)
                          </span>
                        </label>
                      </div>
                    )}

                    {/* List of Attached Files */}
                    {Array.isArray(selectedTask.attachments) && selectedTask.attachments.length > 0 ? (
                      <div className="space-y-1.5">
                        {selectedTask.attachments.map((file, fIdx) => (
                          <div
                            key={file.id || fIdx}
                            className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200 shadow-2xs hover:border-teal-300 transition-colors"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-6 h-6 rounded bg-teal-50 text-[#006666] flex items-center justify-center shrink-0">
                                <FileText className="w-3.5 h-3.5" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-slate-900 truncate max-w-[220px]">
                                  {file.name}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  {file.size} {file.uploadedBy ? `· by ${file.uploadedBy}` : ''}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {canUserViewTaskFile(file) ? (
                                <button
                                  type="button"
                                  onClick={() => handleViewFile(file)}
                                  className="px-2.5 py-1 rounded-md text-xs font-semibold text-[#006666] bg-teal-50 hover:bg-teal-100 border border-teal-200 transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                                  title="View file in browser"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>View</span>
                                </button>
                              ) : null}
                              {!isCreator && canUserViewTaskFile(file) && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveAttachment(file.name, fIdx)}
                                  className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                  title="Remove file"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500 italic bg-white/70 p-2 rounded border border-dashed border-slate-200 text-center">
                        No files attached yet. Attach your files above before submitting for review.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* --------------------------------------------------------------------- */}
            {/* STAGE 3 & 4: REVIEW & DONE (SHOW ONLY 1 TASK) */}
            {/* --------------------------------------------------------------------- */}
            {(selectedTask.status === 'REVIEW' || selectedTask.status === 'DONE') && (
              <div className="bg-[#f0fdfa]/70 border border-teal-100 rounded-xl p-4 shadow-2xs">
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="text-sm font-bold text-slate-900">
                    {selectedTask.status === 'REVIEW' ? 'Task Under Review' : 'Completed Task'}
                  </h4>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${selectedTask.status === 'DONE'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                    }`}>
                    {selectedTask.status === 'DONE' ? 'Done' : 'Review'}
                  </span>
                </div>

                {(() => {
                  const singleItem = displayedSubtasks.length > 0 ? displayedSubtasks[0] : (subtasksList.length > 0 ? subtasksList[0] : null);
                  const itemTitle = singleItem ? singleItem.title : selectedTask.title;
                  const itemAssignee = singleItem ? (singleItem.assignedMember || singleItem.assigned_to_user || 'Assigned') : (selectedTask.assigned_to_user || 'Assigned');
                  const itemDueDate = singleItem?.dueDate || selectedTask.due_date;
                  const isDone = selectedTask.status === 'DONE' || singleItem?.status === 'DONE';

                  return (
                    <div className="p-3 rounded-lg bg-white/90 border border-teal-100/80 shadow-2xs space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0 flex-1">
                          <CheckCircle2 className={`w-4 h-4 mt-0.5 shrink-0 ${isDone ? 'text-emerald-600' : 'text-amber-500'}`} />
                          <span className="font-semibold text-xs text-slate-900 leading-snug">
                            {itemTitle}
                          </span>
                        </div>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded shrink-0 ${selectedTask.status === 'DONE'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                          }`}>
                          {selectedTask.status === 'DONE' ? 'Done' : 'Under Review'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 pt-0.5 border-t border-slate-100">
                        {itemDueDate && <span>Due {itemDueDate}</span>}
                        <span>·</span>
                        <span className="flex items-center gap-1 font-medium text-slate-700">
                          <User className="w-3 h-3 text-slate-400" />
                          Assigned to: <strong className="text-slate-900">{itemAssignee}</strong>
                        </span>
                      </div>
                      {singleItem?.attachments && singleItem.attachments.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {singleItem.attachments.map((att, aIdx) => (
                            <span
                              key={aIdx}
                              className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-200"
                            >
                              <Paperclip className="w-2.5 h-2.5 text-[#006666]" />
                              <span className="truncate max-w-[200px] text-teal-800">{att.name || att}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Due Diligence Risk Factor Assessment Callout */}
            {(selectedTask.problem_description || selectedTask.risk_description || selectedTask.document_reference) && (
              <div
                className={`p-4 rounded-xl border text-xs shadow-2xs space-y-2.5 ${
                  (selectedTask.severity || selectedTask.risk_level || '').toLowerCase() === 'critical'
                    ? 'bg-rose-50/80 border-rose-200 text-rose-950'
                    : (selectedTask.severity || selectedTask.risk_level || '').toLowerCase() === 'high'
                      ? 'bg-orange-50/80 border-orange-200 text-orange-950'
                      : (selectedTask.severity || selectedTask.risk_level || '').toLowerCase() === 'low'
                        ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                        : 'bg-amber-50/80 border-amber-200 text-amber-950'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldAlert
                      className={`w-4 h-4 ${
                        (selectedTask.severity || selectedTask.risk_level || '').toLowerCase() === 'critical'
                          ? 'text-rose-600'
                          : (selectedTask.severity || selectedTask.risk_level || '').toLowerCase() === 'high'
                            ? 'text-orange-600'
                            : (selectedTask.severity || selectedTask.risk_level || '').toLowerCase() === 'low'
                              ? 'text-emerald-600'
                              : 'text-amber-600'
                      }`}
                    />
                    <h5 className="font-bold text-xs uppercase tracking-wide">
                      Due Diligence Finding
                    </h5>
                    {(selectedTask.folder_name || selectedTask.assigned_folder || selectedTask.folderName || selectedTask.category) && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/90 border border-slate-200 text-teal-800">
                        {selectedTask.folder_name || selectedTask.assigned_folder || selectedTask.folderName || selectedTask.category}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                      (selectedTask.severity || selectedTask.risk_level || '').toLowerCase() === 'critical'
                        ? 'bg-rose-100 text-rose-800 border-rose-300'
                        : (selectedTask.severity || selectedTask.risk_level || '').toLowerCase() === 'high'
                          ? 'bg-orange-100 text-orange-800 border-orange-300'
                          : (selectedTask.severity || selectedTask.risk_level || '').toLowerCase() === 'low'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-amber-100 text-amber-800 border-amber-300'
                    }`}
                  >
                    {selectedTask.severity || selectedTask.risk_level || 'Medium'} Severity
                  </span>
                </div>

                {(selectedTask.folder_name || selectedTask.assigned_folder || selectedTask.folderName || selectedTask.category) && (
                  <div>
                    <span className="text-[11px] font-semibold text-slate-700 block mb-1">
                      Main Folder:
                    </span>
                    <div className="p-2 rounded-lg bg-white/90 border border-slate-200/80 text-xs text-slate-800 font-semibold inline-flex items-center gap-1.5">
                      <Folder className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span>{selectedTask.folder_name || selectedTask.assigned_folder || selectedTask.folderName || selectedTask.category}</span>
                    </div>
                  </div>
                )}

                {(selectedTask.problem_description || selectedTask.risk_description) && (
                  <div>
                    <span className="text-[11px] font-semibold text-slate-700 block mb-1">
                      Problem Description:
                    </span>
                    <div className="p-2.5 rounded-lg bg-white/90 border border-slate-200/80 text-xs text-slate-800 leading-relaxed font-normal">
                      {selectedTask.problem_description || selectedTask.risk_description}
                    </div>
                  </div>
                )}

                {selectedTask.document_reference && (
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-700 bg-white/80 p-2 rounded-lg border border-slate-200/80">
                    <FileText className="w-3.5 h-3.5 text-[#006666] shrink-0" />
                    <span className="text-slate-500">Document Reference:</span>
                    <strong className="text-slate-900 font-mono text-[11px]">{selectedTask.document_reference}</strong>
                  </div>
                )}

                {Array.isArray(selectedTask.attachments) && selectedTask.attachments.length > 0 && (
                  <div>
                    <span className="text-[11px] font-semibold text-slate-700 block mb-1">
                      Attached Discrepant Documents ({selectedTask.attachments.length}):
                    </span>
                    <div className="space-y-1">
                      {selectedTask.attachments.map((file, idx) => (
                        <div
                          key={file.id || idx}
                          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/90 border border-slate-200 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <Paperclip className="w-3.5 h-3.5 text-[#006666] shrink-0" />
                            <span className="font-semibold text-slate-900 truncate">
                              {file.name || file}
                            </span>
                            {file.size && (
                              <span className="text-[10px] text-slate-400 font-mono">({file.size})</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Task details Section */}
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-1.5">
                Task details
              </h4>
              <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                {selectedTask.description || 'No description provided.'}
              </p>

              <div className="divide-y divide-slate-100 text-xs">
                <div className="grid grid-cols-3 py-2">
                  <span className="text-slate-500 font-medium">Visibility</span>
                  <span className="col-span-2 text-slate-800 font-semibold capitalize">
                    {selectedTask.visibility.toLowerCase()}
                  </span>
                </div>

                <div className="grid grid-cols-3 py-2">
                  <span className="text-slate-500 font-medium">Assigned group</span>
                  <span className="col-span-2 text-slate-800 font-semibold">
                    {selectedTask.assigned_to_group}
                  </span>
                </div>

                {(selectedTask.folder_name || selectedTask.assigned_folder) && (
                  <div className="grid grid-cols-3 py-2 bg-teal-50/50 px-2 rounded-lg my-1">
                    <span className="text-teal-800 font-semibold flex items-center gap-1">
                      <Folder className="w-3.5 h-3.5 text-[#006666]" />
                      <span>Assigned folder</span>
                    </span>
                    <span className="col-span-2 text-slate-900 font-bold flex items-center gap-1.5 truncate">
                      <span>{selectedTask.folder_name || selectedTask.assigned_folder}</span>
                      {(selectedTask.subfolder_name || selectedTask.assigned_subfolder) && (
                        <span className="text-[#006666] font-semibold">
                          / {selectedTask.subfolder_name || selectedTask.assigned_subfolder}
                        </span>
                      )}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-3 py-2">
                  <span className="text-slate-500 font-medium">Assignee</span>
                  <span className="col-span-2 text-slate-800 font-semibold">
                    {!isCreator && displayedSubtasks.length > 0
                      ? currentUser.name
                      : (selectedTask.assigned_to_user || <span className="text-slate-400">Unassigned (Claimable)</span>)}
                  </span>
                </div>

                <div className="grid grid-cols-3 py-2">
                  <span className="text-slate-500 font-medium">Department</span>
                  <span className="col-span-2 text-slate-800 font-semibold">
                    {selectedTask.department || selectedTask.workstream}
                  </span>
                </div>

                <div className="grid grid-cols-3 py-2">
                  <span className="text-slate-500 font-medium">Deal stage</span>
                  <span className="col-span-2 text-slate-800 font-semibold">
                    {selectedTask.deal_stage}
                  </span>
                </div>

                <div className="grid grid-cols-3 py-2">
                  <span className="text-slate-500 font-medium">Due date</span>
                  <span className="col-span-2 text-slate-800 font-semibold">
                    {selectedTask.due_date || <span className="text-slate-400 font-normal">Not set</span>}
                  </span>
                </div>

                <div className="grid grid-cols-3 py-2">
                  <span className="text-slate-500 font-medium">Requested by</span>
                  <span className="col-span-2 text-slate-800 font-semibold">
                    {isCreatorSide ? 'Own team' : selectedTask.creator_company}
                  </span>
                </div>
              </div>
            </div>

            {/* Attached Documents Section (if any) */}
            {allAttachments.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2">
                  Attached Documents ({allAttachments.length})
                </h4>
                <div className="space-y-2">
                  {allAttachments.map((doc, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-[#006666] shrink-0" />
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-800 truncate">
                            {doc.name}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {doc.type} · from {doc.source}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {doc.signed && (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            Signed
                          </span>
                        )}
                        {canUserViewTaskFile(doc) ? (
                          <button
                            type="button"
                            onClick={() => handleViewFile(doc)}
                            className="text-[11px] text-[#006666] hover:text-[#004d4d] bg-teal-50 hover:bg-teal-100 font-semibold px-2.5 py-1 rounded-md border border-teal-200 transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View</span>
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ========================================================================= */}
          {/* DRAWER FOOTER ACTIONS */}
          {/* ========================================================================= */}
          <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50/50 flex items-center justify-end gap-2.5">
            {/* If task is TO_DO */}
            {selectedTask.status === 'TO_DO' && (
              isStageLocked ? (
                <span className="text-xs text-slate-500 font-medium px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Stage Locked · Complete previous stage first</span>
                </span>
              ) : canClaim ? (
                <button
                  type="button"
                  onClick={() => claimTask(selectedTask.task_id)}
                  className="px-4 py-2 rounded-lg bg-[#006666] hover:bg-[#005555] text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Claim Task</span>
                </button>
              ) : isCreator ? (
                <span className="text-xs text-slate-700 font-medium px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 inline-flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-slate-500" />
                  <span>Created by You (Tracking Mode · Cannot Claim)</span>
                </span>
              ) : (
                <span className="text-xs text-slate-600 font-medium px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 inline-flex items-center gap-1.5">
                  <span>Assigned to {selectedTask.assigned_to_user || selectedTask.assigned_to_group}</span>
                </span>
              )
            )}

            {/* If task is IN_PROGRESS */}
            {selectedTask.status === 'IN_PROGRESS' && (
              isCreator ? (
                <span className="text-xs text-blue-800 font-medium px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>Progress Monitoring · {selectedTask.assigned_to_user || 'Assignee'} working</span>
                </span>
              ) : isSigningEligible ? (
                <button
                  type="button"
                  onClick={() => setSigningModalTask(selectedTask)}
                  className="px-4 py-2 rounded-lg bg-[#006666] hover:bg-[#005555] text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <FileCheck2 className="w-4 h-4" />
                  <span>Review & Sign Document</span>
                </button>
              ) : canSubmit ? (
                <button
                  type="button"
                  onClick={() => {
                    if (isSubAdminToInternalPrep && (!selectedTask.attachments || selectedTask.attachments.length === 0)) {
                      alert(`Please attach your deliverable files for ${leadRoleName} review before submitting.`);
                      return;
                    }
                    if (normalizeStage(selectedTask.deal_stage || selectedTask.dealStage) === 'Due Diligence') {
                      setDueDiligenceReviewTask(selectedTask);
                      return;
                    }
                    submitForReview(selectedTask.task_id);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#006666] hover:bg-[#005555] text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>Submit Review</span>
                </button>
              ) : selectedTask.subtasks && selectedTask.subtasks.length > 0 ? (
                (() => {
                  const totalSub = selectedTask.subtasks.length;
                  const doneSub = selectedTask.subtasks.filter((s) => s.status === 'DONE').length;
                  const mySubDone = displayedSubtasks.length > 0 && displayedSubtasks.every((s) => s.status === 'DONE');
                  return (
                    <span className={`text-xs font-semibold px-3 py-1.5 rounded-lg border inline-flex items-center gap-1.5 ${mySubDone
                        ? 'text-teal-800 bg-teal-50 border-teal-200'
                        : 'text-amber-800 bg-amber-50 border-amber-200'
                      }`}>
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {mySubDone
                          ? `Your deliverable completed ✓ (${doneSub}/${totalSub} Done · Waiting for remaining assignees)`
                          : `In Progress (${doneSub}/${totalSub} Subtasks Completed)`}
                      </span>
                    </span>
                  );
                })()
              ) : (
                <span className="text-xs text-blue-800 font-medium px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>Work in progress by {selectedTask.assigned_to_user || selectedTask.assigned_to_group}</span>
                </span>
              )
            )}

            {/* If task is in REVIEW */}
            {selectedTask.status === 'REVIEW' && (
              canApprove ? (
                <div className="flex items-center gap-2">
                  {/* Button 2: Inform Query (Always available for reviewer to raise query) */}
                  <button
                    type="button"
                    onClick={() => {
                      setRequestChangesComment('');
                      setShowRequestChangesModal(true);
                    }}
                    className="px-3.5 py-2 rounded-lg border border-amber-300 text-amber-900 bg-amber-50 hover:bg-amber-100 font-semibold text-xs shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                    title="Inform query to internal user to revise files"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
                    <span>Inform Query</span>
                  </button>

                  {/* Button 1: Move to Documents Section (In Preparation stage ONLY for Sub Admin -> Internal User) or Mark as Done (for everyone else) */}
                  {isSubAdminToInternalPrep ? (
                    <button
                      type="button"
                      onClick={handleMoveToDocuments}
                      disabled={isMovingToDocs}
                      className="px-4 py-2 rounded-lg bg-[#006666] hover:bg-[#005252] text-white font-semibold text-xs shadow-xs hover:shadow transition-all cursor-pointer flex items-center gap-1.5 shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
                      title="Directly upload reviewed files to the Documents section"
                    >
                      {isMovingToDocs ? (
                        <>
                          <Clock className="w-4 h-4 animate-spin text-white" />
                          <span>Moving to Documents...</span>
                        </>
                      ) : (
                        <>
                          <FolderUp className="w-4 h-4" />
                          <span>Move to Documents Section</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => approveAndComplete(selectedTask.task_id)}
                      className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                      title="Mark task as completed"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Mark as Done</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  <span>{isSubAdminToInternalPrep ? `Pending ${leadRoleName} Review & Sign-off` : 'Pending Review & Sign-off'}</span>
                </div>
              )
            )}

            {/* If task is DONE */}
            {selectedTask.status === 'DONE' && (
              <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Marked as Done ✓</span>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Edit Task Modal */}
      {isEditModalOpen && (
        <EditTaskModal
          task={selectedTask}
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
        />
      )}

      {/* Inform Query Modal */}
      {showRequestChangesModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-amber-50/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Inform Query</h3>
                  <p className="text-[11px] text-slate-500">
                    Query will be informed to {selectedTask.assigned_to_user || 'Assignee'} and task returned to In Progress
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!isSubmittingChanges) {
                    setShowRequestChangesModal(false);
                    setRequestChangesComment('');
                  }
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleConfirmRequestChanges} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Query Details / Reason Results Not OK <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={requestChangesComment}
                  onChange={(e) => setRequestChangesComment(e.target.value)}
                  placeholder="Specify what query or revisions are needed for the assignee to update (e.g. Schedule C is missing, please re-upload signed document)..."
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none resize-none transition-all placeholder:text-slate-400"
                  autoFocus
                  required
                />
                <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                  <MessageSquare className="w-3 h-3 text-slate-400" />
                  <span>The assignee will see this query in task communications and can upload updated files.</span>
                </p>
              </div>

              {/* Footer Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={isSubmittingChanges}
                  onClick={() => {
                    setShowRequestChangesModal(false);
                    setRequestChangesComment('');
                  }}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!requestChangesComment.trim() || isSubmittingChanges}
                  className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                >
                  {isSubmittingChanges ? (
                    <>
                      <Clock className="w-3.5 h-3.5 animate-spin" />
                      <span>Informing Query...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Inform Query & Move to In Progress</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
