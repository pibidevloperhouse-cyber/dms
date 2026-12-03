"use client";

import React from "react";
import {
  Download,
  Upload,
  Eye,
  CheckCircle2,
  FileCheck2,
  XCircle,
  KeyRound,
  HelpCircle,
  MessageSquare,
  Milestone,
  AlertOctagon,
  Activity,
  ChevronRight,
  Trash2,
  Clock,
  FileText,
  ListTodo,
  CheckSquare,
  ShieldAlert,
  ShieldCheck,
  ArrowRight,
  Gavel,
} from "lucide-react";
import StatusBadge from "./StatusBadge";

export function getActionIcon(action = "") {
  const norm = action.toLowerCase();
  if (norm.includes("sign")) return <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />;
  if (norm.includes("bid") || norm.includes("gavel") || norm.includes("negotiation") || norm.includes("loi")) {
    return <Gavel className="w-3.5 h-3.5 text-teal-600" />;
  }
  if (norm.includes("task") || norm.includes("workflow") || norm.includes("subtask") || norm.includes("assign") || norm.includes("claim")) {
    return <ListTodo className="w-3.5 h-3.5 text-emerald-600" />;
  }
  if (norm.includes("redact")) return <ShieldAlert className="w-3.5 h-3.5 text-purple-600" />;
  if (norm.includes("download")) return <Download className="w-3.5 h-3.5 text-emerald-600" />;
  if (norm.includes("upload")) return <Upload className="w-3.5 h-3.5 text-blue-600" />;
  if (norm.includes("view")) return <Eye className="w-3.5 h-3.5 text-sky-600" />;
  if (norm.includes("delet") || norm.includes("trash")) return <Trash2 className="w-3.5 h-3.5 text-rose-600" />;
  if (norm.includes("approv")) return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />;
  if (norm.includes("login")) return <KeyRound className="w-3.5 h-3.5 text-indigo-600" />;
  if (norm.includes("denied") || norm.includes("fail")) return <XCircle className="w-3.5 h-3.5 text-rose-600" />;
  if (norm.includes("permission")) return <KeyRound className="w-3.5 h-3.5 text-amber-600" />;
  if (norm.includes("asked")) return <HelpCircle className="w-3.5 h-3.5 text-purple-600" />;
  if (norm.includes("message") || norm.includes("chat") || norm.includes("answered")) return <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />;
  if (norm.includes("stage") || norm.includes("gate")) return <Milestone className="w-3.5 h-3.5 text-[var(--brand)]" />;
  if (norm.includes("policy") || norm.includes("violation")) return <AlertOctagon className="w-3.5 h-3.5 text-rose-600" />;
  return <Activity className="w-3.5 h-3.5 text-slate-600" />;
}

export function formatAuditDate(dateString) {
  if (!dateString) return { date: "—", time: "", full: "—" };
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) {
      return { date: String(dateString), time: "", full: String(dateString) };
    }

    // Convert to Indian Standard Time (Asia/Kolkata, UTC + 5:30 = 19,800,000 ms)
    const istTime = new Date(d.getTime() + 19800000);

    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];
    const month = months[istTime.getUTCMonth()];
    const day = String(istTime.getUTCDate()).padStart(2, "0");
    const year = istTime.getUTCFullYear();

    let h = istTime.getUTCHours();
    const ampm = h >= 12 ? "PM" : "AM";
    const hour12 = String(h % 12 || 12).padStart(2, "0");
    const minutes = String(istTime.getUTCMinutes()).padStart(2, "0");
    const seconds = String(istTime.getUTCSeconds()).padStart(2, "0");

    const dateFormatted = `${month} ${day}, ${year}`;
    const timeFormatted = `${hour12}:${minutes}:${seconds} ${ampm}`;
    const fullFormatted = `${month} ${day}, ${year} at ${timeFormatted} (IST)`;

    return {
      date: dateFormatted,
      time: timeFormatted,
      full: fullFormatted,
    };
  } catch {
    return { date: String(dateString), time: "", full: String(dateString) };
  }
}

export default function AuditEventRow({
  event,
  onClick,
  layout = "table", // 'table' | 'feed'
  isCompact = false,
  moduleView = "all", // 'all' | 'Authentication' | 'Documents'
}) {
  const { date, time, full } = formatAuditDate(event.timestamp);

  if (layout === "feed") {
    return (
      <div
        onClick={() => onClick && onClick(event)}
        className={`group p-3.5 sm:p-4 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50/80 hover:border-slate-300 transition-all flex items-start gap-3 ${onClick ? "cursor-pointer" : ""}`}
      >
        <div className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
          {getActionIcon(event.action)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            {event.module === "Communication" && event.recipientName ? (
              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                <span className="text-[13px] sm:text-xs font-bold text-slate-900 truncate">
                  {event.senderName || event.user}
                </span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] sm:text-[9px] font-extrabold uppercase tracking-wider shrink-0 ${
                  (event.senderSide || event.side) === "buyer"
                    ? "bg-sky-50 text-sky-700 border border-sky-200"
                    : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                }`}>
                  {(event.senderSide || event.side) === "buyer" ? "Buyer" : "Seller"}
                </span>
                <span className="text-slate-400 text-xs font-bold">➔</span>
                <span className="text-[13px] sm:text-xs font-bold text-slate-800 truncate">
                  {event.recipientName}
                </span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] sm:text-[9px] font-extrabold uppercase tracking-wider shrink-0 ${
                  event.recipientSide === "buyer"
                    ? "bg-sky-50 text-sky-700 border border-sky-200"
                    : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                }`}>
                  {event.recipientSide === "buyer" ? "Buyer" : "Seller"}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                <span className="text-[13px] sm:text-xs font-bold text-slate-900 truncate">
                  {event.user}
                </span>
                {event.side === "buyer" ? (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200 shrink-0">
                    Buyer
                  </span>
                ) : (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                    Seller
                  </span>
                )}
              </div>
            )}
            <div className="shrink-0">
              <StatusBadge status={event.result} size="sm" showIcon={false} />
            </div>
          </div>
          <p className="text-[12.5px] sm:text-xs text-slate-600 font-medium line-clamp-2 sm:truncate mb-1.5 leading-snug">
            <span className={event.isRedacted || event.action?.includes("Redact") ? "text-purple-700 font-bold" : "text-slate-800 font-semibold"}>
              {event.action}
            </span>{" "}
            —{" "}
            <span className={event.failureReason ? "text-rose-600 font-semibold" : "text-slate-800 font-semibold"}>
              {event.failureReason ? `Failed: ${event.failureReason}` : event.resource}
            </span>
            {event.module === "Communication" && event.transmissionFlow && (
              <span className={`ml-2 px-1.5 py-0.5 rounded text-[10px] sm:text-[9px] font-extrabold uppercase tracking-wider ${
                event.isCrossParty
                  ? "bg-purple-100 text-purple-800 border border-purple-200"
                  : "bg-slate-100 text-slate-600 border border-slate-200"
              }`}>
                {event.transmissionFlow}
              </span>
            )}
            {event.module === "Documents" && (
              <span className={`ml-2 px-1.5 py-0.5 rounded text-[10px] sm:text-[9px] font-black uppercase tracking-wider ${
                event.isRedacted || event.action?.includes("Redact")
                  ? "bg-purple-100 text-purple-800 border border-purple-200"
                  : "bg-slate-100 text-slate-600 border border-slate-200"
              }`}>
                {event.isRedacted || event.action?.includes("Redact") ? "Redacted V2" : "Original V1"}
              </span>
            )}
          </p>
          <div suppressHydrationWarning className="flex items-center gap-2 text-[11px] text-slate-400 font-mono flex-wrap">
            <span>{date} {time} IST</span>
            {event.deal && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-sans font-semibold border border-slate-200/70">
                {event.deal}
              </span>
            )}
            {event.channelName && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-medium border border-indigo-200/70">
                #{event.channelName}
              </span>
            )}
            {event.durationText && event.durationText !== '—' && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-sky-50 text-sky-700 text-[10px] font-mono font-bold border border-sky-200/70">
                <Clock size={10} className="text-sky-600" />
                <span>{event.durationText}</span>
              </span>
            )}
            {event.module === "Tasks & Workflow" && (
              <div className="flex items-center gap-1.5 w-full mt-1 flex-wrap">
                {event.metadata?.assignedTo && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-semibold border border-emerald-200">
                    <span className="text-emerald-500 font-normal">To:</span> {event.metadata.assignedTo}
                  </span>
                )}
                {event.metadata?.assignedBy && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] text-slate-500 bg-slate-100">
                    By: {event.metadata.assignedBy}
                  </span>
                )}
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                  {event.metadata?.dealStage || "Preparation"}
                </span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                  event.metadata?.isCompleted || event.metadata?.status === 'DONE'
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}>
                  {event.metadata?.currentStatus || "Active"}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Full table row
  return (
    <tr
      onClick={() => onClick && onClick(event)}
      className={`border-b border-slate-100 transition-colors text-xs font-sans group ${onClick ? "hover:bg-[var(--brand-50)]/40 cursor-pointer" : "hover:bg-slate-50/50"}`}
    >
      {/* User / Parties (Sender & Recipient) */}
      <td className="px-4 py-3.5">
        {event.module === "Communication" && event.recipientName ? (
          <div className="flex flex-col gap-1.5 min-w-[210px]">
            {/* Sender */}
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-slate-100 to-slate-200 text-slate-700 font-bold text-[10px] flex items-center justify-center shrink-0 uppercase border border-slate-200">
                {(event.senderName || event.user) ? (event.senderName || event.user).split(" ").map((n) => n[0]).join("") : "?"}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-900 truncate text-xs">
                    {event.senderName || event.user}
                  </span>
                  {(event.senderSide || event.side) === "buyer" ? (
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase tracking-wider bg-sky-50 text-sky-700 border border-sky-200/80 shrink-0">
                      Buyer
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200/80 shrink-0">
                      Seller
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-slate-400 font-mono truncate">
                  {event.senderEmail || event.userEmail || event.userRole}
                </p>
              </div>
            </div>

            {/* Recipient */}
            <div className="flex items-center gap-1.5 pl-2 text-xs">
              <span className="text-slate-400 font-bold text-[10px] shrink-0">↳ To:</span>
              <div className="min-w-0 flex items-center gap-1.5 truncate">
                <span className="font-semibold text-slate-700 truncate text-[11px]">
                  {event.recipientName}
                </span>
                {event.recipientSide === "buyer" ? (
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase tracking-wider bg-sky-50 text-sky-700 border border-sky-200/80 shrink-0">
                    Buyer
                  </span>
                ) : (
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200/80 shrink-0">
                    Seller
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 text-slate-700 font-bold text-[11px] flex items-center justify-center shrink-0 uppercase border border-slate-200">
              {event.user ? event.user.split(" ").map((n) => n[0]).join("") : "?"}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className={`font-bold text-slate-900 truncate transition-colors ${onClick ? "group-hover:text-[var(--brand)]" : ""}`}>
                  {event.user}
                </p>
                {event.side === "buyer" ? (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider bg-sky-50 text-sky-700 border border-sky-200/80 shrink-0">
                    Buyer
                  </span>
                ) : (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200/80 shrink-0">
                    Seller
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 truncate font-mono">
                {event.userEmail || event.userRole}
              </p>
            </div>
          </div>
        )}
      </td>

      {/* Action */}
      <td className="px-4 py-3.5">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
              event.action?.includes("Redact") || event.isRedacted
                ? "bg-purple-50 text-purple-600"
                : event.module === "Communication"
                ? "bg-indigo-50 text-indigo-600"
                : "bg-slate-100"
            }`}>
              {getActionIcon(event.action)}
            </span>
            <span className={`font-semibold whitespace-nowrap ${
              event.action?.includes("Redact") || event.isRedacted ? "text-purple-900 font-bold" : "text-slate-800"
            }`}>
              {event.action}
            </span>
          </div>
          {event.module === "Communication" && event.transmissionFlow && (
            <span className={`inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded border self-start ${
              event.isCrossParty
                ? "bg-purple-50 text-purple-700 border-purple-200"
                : "bg-slate-50 text-slate-600 border-slate-200"
            }`}>
              {event.transmissionFlow}
            </span>
          )}
        </div>
      </td>

      {/* Resource / Target / Document File / Auth Detail / Message */}
      <td className="px-4 py-3.5 max-w-[280px]">
        {moduleView === "Authentication" ? (
          event.failureReason ? (
            <span
              className="text-rose-600 font-semibold truncate block text-xs"
              title={`Authentication Failed: ${event.failureReason}`}
            >
              Failed: {event.failureReason}
            </span>
          ) : (
            <span
              className="text-slate-700 font-medium truncate block text-xs"
              title={event.resource || "User Portal Session"}
            >
              {event.resource || "User Portal Session"}
            </span>
          )
        ) : moduleView === "Tasks & Workflow" || (moduleView === "all" && event.module === "Tasks & Workflow") ? (
          <div className="flex items-start gap-2 min-w-0" title={event.resource || "Task"}>
            {event.action?.toLowerCase().includes("bidding") ||
            event.action?.toLowerCase().includes("bid") ||
            event.action?.toLowerCase().includes("negotiation") ||
            event.action?.toLowerCase().includes("loi") ? (
              <Gavel size={14} className="text-teal-600 shrink-0 mt-0.5" />
            ) : (
              <ListTodo size={14} className="text-emerald-600 shrink-0 mt-0.5" />
            )}
            <div className="min-w-0 truncate">
              <span className="font-bold text-slate-800 truncate block text-xs">
                {event.resource || "Task"}
              </span>
              {event.metadata?.assignedBy && (
                <span className="text-[10px] text-slate-400 font-medium truncate block">
                  Assigned by: <strong className="text-slate-600">{event.metadata.assignedBy}</strong>
                </span>
              )}
            </div>
          </div>
        ) : moduleView === "Documents" || (moduleView === "all" && event.module === "Documents") ? (
          <div className="flex items-center gap-2 min-w-0" title={event.resource || "Document"}>
            <FileText size={14} className={event.isRedacted || event.action?.includes("Redact") ? "text-purple-600 shrink-0" : "text-sky-600 shrink-0"} />
            <span className="font-semibold text-slate-800 truncate text-xs">
              {event.resource || "Document"}
            </span>
            {event.isRedacted || event.metadata?.is_redacted || event.action?.includes("Redact") ? (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-purple-100 text-purple-800 border border-purple-300 shrink-0 shadow-2xs">
                Redacted V2
              </span>
            ) : (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                Original V1
              </span>
            )}
          </div>
        ) : moduleView === "Communication" || (moduleView === "all" && event.module === "Communication") ? (
          <div className="flex items-center gap-2 min-w-0" title={event.resource || "Message"}>
            <MessageSquare size={14} className="text-indigo-600 shrink-0" />
            <span className="font-medium text-slate-800 truncate text-xs">
              "{event.resource || "Message"}"
            </span>
          </div>
        ) : (
          <span
            className={`font-medium truncate block ${
              event.failureReason ? "text-rose-700 font-semibold" : "text-slate-700"
            }`}
            title={event.resource}
          >
            {event.resource}
          </span>
        )}
      </td>

      {/* Channel / View Time / Assignee & Status */}
      {moduleView !== "Authentication" && (
        <td className="px-4 py-3.5 whitespace-nowrap">
          {moduleView === "Tasks & Workflow" || event.module === "Tasks & Workflow" ? (
            <div className="flex flex-col gap-1 min-w-0 max-w-[210px]">
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-semibold text-[11px] border border-emerald-200/80 truncate"
                title={`Assigned to: ${event.metadata?.assignedTo || 'Unassigned'}`}
              >
                <span className="text-emerald-500 font-normal shrink-0">To:</span>
                <span className="truncate">{event.metadata?.assignedTo || event.channelName || "Team"}</span>
              </span>
              <div className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  {event.metadata?.dealStage || "Preparation"}
                </span>
                <span
                  className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase tracking-wide ${
                    event.metadata?.isCompleted || event.metadata?.status === 'DONE'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}
                >
                  {event.metadata?.currentStatus || (event.metadata?.status === 'DONE' ? 'Completed' : 'Active')}
                </span>
              </div>
            </div>
          ) : moduleView === "Communication" || event.module === "Communication" ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-semibold text-[11px] border border-indigo-200/80">
              #{event.channelName || event.metadata?.channelName || "General"}
            </span>
          ) : event.durationText && event.durationText !== "—" ? (
            <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-mono font-semibold text-[11px] border ${
              event.isRedacted || event.action?.includes("Redact")
                ? "bg-purple-50 text-purple-700 border-purple-200/80"
                : "bg-sky-50 text-sky-700 border-sky-200/80"
            }`}>
              <Clock size={11} className={event.isRedacted || event.action?.includes("Redact") ? "text-purple-600 shrink-0" : "text-sky-600 shrink-0"} />
              <span>{event.durationText}</span>
            </div>
          ) : (
            <span className="text-slate-400 text-[11px] font-mono">—</span>
          )}
        </td>
      )}

      {/* Deal Context / Organization */}
      <td className="px-4 py-3.5 whitespace-nowrap text-slate-600">
        <div className="flex flex-col min-w-0">
          <span
            className="text-[11px] font-bold text-slate-800 px-2 py-0.5 bg-slate-100 rounded-md border border-slate-200/80 inline-block truncate max-w-[200px]"
            title={event.deal}
          >
            {event.deal || event.companyName || "Corporate Access"}
          </span>
          {event.projectName && event.projectName !== event.deal && (
            <span
              className="text-[10px] text-slate-400 font-medium px-1 mt-0.5 truncate max-w-[200px]"
              title={event.projectName}
            >
              {event.projectName}
            </span>
          )}
        </div>
      </td>

      {/* Result */}
      <td className="px-4 py-3.5 whitespace-nowrap">
        <StatusBadge status={event.result} size="sm" />
      </td>

      {/* Date & Time (Indian Standard Time - Asia/Kolkata) */}
      <td
        suppressHydrationWarning
        className="px-4 py-3.5 whitespace-nowrap font-mono text-[11px] text-slate-600"
        title={full}
      >
        <div suppressHydrationWarning>{date}</div>
        <div suppressHydrationWarning className="text-slate-400 text-[10px]">{time} IST</div>
      </td>
    </tr>
  );
}
