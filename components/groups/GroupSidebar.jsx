
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/utils/supabase/client';
import { Search, ChevronDown, ChevronRight, X, Plus, Users } from 'lucide-react';

const GROUP_ICON = (
    <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>
);

const DEPT_ICON = (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
);

const ROLE_LABELS = {
    guest_admin: 'Guest Admin',
    super_admin: 'Super Admin',
    admin: 'Admin',
    sub_admin: 'Sub Admin',
    internal_user: 'Internal User',
    user: 'User',
    advisor: 'Advisor',
    guest_lead: 'Guest Lead',
    external_user: 'External User',
    buyer: 'Buyer',
};

const TRASH_ICON = (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        <path d="M10 11v6" /><path d="M14 11v6" />
        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
);

const DEFAULT_DEPARTMENTS = [];

export default function GroupsSidebar({ isOpen = true }) {
    const pathname = usePathname();
    const [navItems, setNavItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddGroupModalOpen, setIsAddGroupModalOpen] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');
    const [newGroupDescription, setNewGroupDescription] = useState('');
    const [newGroupRole, setNewGroupRole] = useState('');
    const [newGroupType, setNewGroupType] = useState('group');
    const [newGroupEmail, setNewGroupEmail] = useState('');
    const [currentUserRole, setCurrentUserRole] = useState('');
    const [isBuyerSide, setIsBuyerSide] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [guestLead, setGuestLead] = useState(null);
    const [sellerSuperAdmin, setSellerSuperAdmin] = useState(null);
    const [sellerMembers, setSellerMembers] = useState([]);

    // Department States for Form & Sidebar (Simple select dropdown like other fields)
    const [departments, setDepartments] = useState([]);
    const [newGroupDepartment, setNewGroupDepartment] = useState('');
    const [isCreatingNewDept, setIsCreatingNewDept] = useState(false);
    const [customDeptInput, setCustomDeptInput] = useState('');

    // Folder suggestion dialog state when creating a new department
    const [folderSuggestion, setFolderSuggestion] = useState({
        isOpen: false,
        deptName: '',
        mode: 'dept_name', // 'dept_name' | 'custom' | 'skip'
        customName: '',
        isSubmitting: false,
        proceedWithGroupCreation: false
    });
    const [pendingFolderToCreate, setPendingFolderToCreate] = useState(null);
    const [toast, setToast] = useState(null);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 4000);
    };

    // Accordion expand/collapse state for departments in sidebar
    const [expandedDepts, setExpandedDepts] = useState({});
    const [mobileGroupsOpen, setMobileGroupsOpen] = useState(false);
    const [mobileSearchQuery, setMobileSearchQuery] = useState('');

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const [canCreateGroup, setCanCreateGroup] = useState(false);
    const [canDeleteGroup, setCanDeleteGroup] = useState(false);
    const [canViewBuyer, setCanViewBuyer] = useState(false);
    const [canViewSellerMembers, setCanViewSellerMembers] = useState(false);
    const [canViewSellerGroups, setCanViewSellerGroups] = useState(false);

    useEffect(() => {
        const fetchGroups = async () => {
            setIsLoading(true);
            const rawSession = localStorage.getItem('vdr_session');
            const session = rawSession ? JSON.parse(rawSession) : null;
            const userRole = session?.role;
            const userId = session?.id;
            const companyId = session?.company_id;
            const dmsRole = session?.dms_role || localStorage.getItem('userRole') || '';
            const isBuyer = dmsRole === 'buyer' || ['guest_admin', 'guest_lead', 'buyer', 'advisor'].includes(userRole);
            setIsBuyerSide(isBuyer);
            setCurrentUserRole(userRole || '');
            let individualGroups = [];

            let localCanViewBuyer = false;
            let localCanViewSellerMembers = false;
            let localCanViewSellerGroups = false;

            // Check create/delete group permissions and visibility permissions
            if (userRole === 'super_admin' || userRole === 'admin') {
                setCanCreateGroup(true);
                setCanDeleteGroup(true);
                localCanViewBuyer = userRole === 'super_admin';
                localCanViewSellerMembers = true;
                localCanViewSellerGroups = true;
                setCanViewBuyer(userRole === 'super_admin');
                setCanViewSellerMembers(true);
                setCanViewSellerGroups(true);
            } else {
                if (session?.active_workspace_id && (['guest_admin', 'buyer', 'external_user', 'advisor'].includes(userRole))) {
                    const { data: deal } = await supabase
                        .from('dms_deals')
                        .select('guest_can_create_groups')
                        .eq('id', session.active_workspace_id)
                        .single();
                    if (deal) {
                        setCanCreateGroup(!!deal.guest_can_create_groups);
                        setCanDeleteGroup(!!deal.guest_can_create_groups);
                    }
                }

                const { data: ugRows } = await supabase
                    .from('user_groups')
                    .select('group_id')
                    .eq('user_id', userId);

                const groupIds = ugRows?.map(r => r.group_id) || [];

                if (groupIds.length > 0) {
                    const { data: perms } = await supabase
                        .from('permissions')
                        .select('can_create_group, can_delete_group, can_view_buyer, can_view_seller_members, can_view_seller_groups')
                        .eq('company_id', companyId)
                        .eq('scope', 'workspace')
                        .in('group_id', groupIds);

                    if (perms && perms.length > 0) {
                        if (perms.some(p => p.can_create_group)) setCanCreateGroup(true);
                        if (perms.some(p => p.can_delete_group)) setCanDeleteGroup(true);

                        localCanViewBuyer = perms.some(p => p.can_view_buyer);
                        localCanViewSellerMembers = perms.some(p => p.can_view_seller_members);
                        localCanViewSellerGroups = perms.some(p => p.can_view_seller_groups);

                        setCanViewBuyer(localCanViewBuyer);
                        setCanViewSellerMembers(localCanViewSellerMembers);
                        setCanViewSellerGroups(localCanViewSellerGroups);
                    }
                }
            }

            let query = supabase
                .from('groups')
                .select('*')
                .order('created_at', { ascending: false });

            if (session?.active_workspace_id) query = query.eq('workspace_id', session.active_workspace_id);
            else if (companyId) query = query.eq('company_id', companyId).is('workspace_id', null);

            const { data } = await query;

            let allGroups = data || [];
            individualGroups = allGroups.filter(g => g.type === 'individual');
            let groups = allGroups.filter(g => g.type !== 'individual');

            const SELLER_ROLE_HIERARCHY = {
                super_admin: ['super_admin', 'admin', 'sub_admin', 'internal_user', 'user'],
                admin: ['admin', 'sub_admin', 'internal_user', 'user'],
                sub_admin: ['sub_admin', 'internal_user', 'user'],
                internal_user: ['internal_user', 'user'],
                user: ['internal_user', 'user'],
            };

            const normalizedUserRole = (userRole || '').toLowerCase();
            const allowedSellerRoles = SELLER_ROLE_HIERARCHY[normalizedUserRole] || ['internal_user', 'user'];

            if (isBuyer) {
                // If user has localCanViewSellerGroups or is super_admin, they can view all workspace seller groups!
                if (userRole !== 'super_admin' && !localCanViewSellerGroups) {
                    const { data: ugRows } = await supabase
                        .from('user_groups')
                        .select('group_id')
                        .eq('user_id', userId);

                    const myGroupIds = new Set((ugRows || []).map(r => r.group_id));
                    groups = groups.filter(g => myGroupIds.has(g.id) || g.created_by === userId || ['guest_admin', 'guest_lead', 'external_user', 'advisor'].includes(g.role));
                }

                // Filter individual groups for buyer side (show only advisor role)
                individualGroups = individualGroups.filter(g => g.role === 'advisor');
            } else {
                // Role Hierarchy filtering for Seller side:
                // Super Admin sees: super_admin, admin, sub_admin, internal_user
                // Admin sees: admin, sub_admin, internal_user (NO super_admin)
                // Sub Admin sees: sub_admin, internal_user (NO super_admin, NO admin)
                // Internal User sees: internal_user (NO super_admin, NO admin, NO sub_admin)
                groups = groups.filter(g => {
                    if (g.role) return allowedSellerRoles.includes(g.role.toLowerCase());
                    return normalizedUserRole === 'super_admin' || normalizedUserRole === 'admin';
                });

                individualGroups = individualGroups.filter(g => {
                    if (g.role) return allowedSellerRoles.includes(g.role.toLowerCase());
                    return false;
                });
            }

            const roleOrder = {
                'super_admin': 1,
                'admin': 2,
                'sub_admin': 3,
                'internal_user': 4,
                'guest_admin': 5,
                'guest_lead': 6,
                'external_user': 7
            };
            groups.sort((a, b) => {
                const orderA = roleOrder[a.role] || 99;
                const orderB = roleOrder[b.role] || 99;
                if (orderA !== orderB) return orderA - orderB;
                return new Date(b.created_at || 0) - new Date(a.created_at || 0);
            });

            // Clean up any legacy localStorage entries so no ghost departments persist
            try {
                localStorage.removeItem('dms_custom_departments');
                localStorage.removeItem('dms_group_departments');
            } catch (e) { }

            const loadedGroups = groups.map(g => ({
                id: g.id,
                name: g.name,
                href: `/groups/${g.id}`,
                role: g.role || '',
                department: g.department || 'General'
            }));

            setNavItems(loadedGroups);

            const existingGroupDepts = Array.from(new Set(loadedGroups.map(g => g.department).filter(Boolean)));
            setDepartments(existingGroupDepts);

            let fetchedGuestLead = null;
            // Fetch Guest Lead if in a workspace
            if (session?.active_workspace_id) {
                const { data: deal } = await supabase
                    .from('dms_deals')
                    .select('buyer_id')
                    .eq('id', session.active_workspace_id)
                    .single();

                if (deal?.buyer_id) {
                    const { data: lead } = await supabase
                        .from('users')
                        .select('id, name, email, role')
                        .eq('id', deal.buyer_id)
                        .single();
                    if (lead) {
                        fetchedGuestLead = lead;
                        setGuestLead(lead);
                    }
                }
            }

            // Fetch Seller Member (Super Admin) for buyer side
            if (isBuyer) {
                let sAdmin = null;
                const adminGrp = allGroups.find(g => g.role === 'super_admin');
                if (adminGrp) {
                    sAdmin = {
                        id: adminGrp.id,
                        name: adminGrp.name,
                        email: adminGrp.name,
                        role: 'super_admin'
                    };
                } else if (session?.active_workspace_id) {
                    const { data: deal } = await supabase
                        .from('dms_deals')
                        .select('id, dms_projects(company_id)')
                        .eq('id', session.active_workspace_id)
                        .single();
                    const sellerCompanyId = deal?.dms_projects?.company_id || companyId;
                    if (sellerCompanyId) {
                        const { data: admins } = await supabase
                            .from('users')
                            .select('id, name, email, role')
                            .eq('company_id', sellerCompanyId)
                            .eq('role', 'super_admin')
                            .limit(1);
                        if (admins && admins.length > 0) sAdmin = admins[0];
                    }
                } else if (companyId) {
                    const { data: admins } = await supabase
                        .from('users')
                        .select('id, name, email, role')
                        .eq('company_id', companyId)
                        .eq('role', 'super_admin')
                        .limit(1);
                    if (admins && admins.length > 0) sAdmin = admins[0];
                }
                if (sAdmin) setSellerSuperAdmin(sAdmin);

                // Populate Buyer Members (individuals - show only advisor role)
                const formattedIndividuals = individualGroups
                    .filter(g => g.role === 'advisor')
                    .map(g => ({
                        id: g.id,
                        name: g.name,
                        email: g.name,
                        role: 'advisor',
                        isIndividualGroup: true
                    }));

                const buyerUsers = [];
                if (fetchedGuestLead && fetchedGuestLead.role === 'advisor') {
                    buyerUsers.push({
                        id: fetchedGuestLead.id,
                        name: fetchedGuestLead.name,
                        email: fetchedGuestLead.email,
                        role: 'advisor',
                        isIndividualGroup: false
                    });
                }

                if (companyId) {
                    const { data: bUsers } = await supabase
                        .from('users')
                        .select('id, name, email, role')
                        .eq('company_id', companyId)
                        .eq('role', 'advisor');
                    if (bUsers) {
                        bUsers.forEach(u => buyerUsers.push({ ...u, isIndividualGroup: false }));
                    }
                }

                // Map individual groups by normalized name
                const individualGroupByName = new Map();
                formattedIndividuals.forEach(g => {
                    if (g.name) individualGroupByName.set(g.name.trim().toLowerCase(), g);
                });

                const mergedBuyerMembers = [];
                const seenBuyerKeys = new Set();

                buyerUsers.forEach(u => {
                    const nameKey = (u.name || '').trim().toLowerCase();
                    const emailKey = (u.email || '').trim().toLowerCase();
                    const matchingGroup = nameKey ? individualGroupByName.get(nameKey) : null;

                    const member = {
                        id: matchingGroup ? matchingGroup.id : u.id,
                        name: u.name || matchingGroup?.name,
                        email: u.email || matchingGroup?.name,
                        role: u.role || matchingGroup?.role || 'advisor',
                        isIndividualGroup: Boolean(matchingGroup)
                    };

                    const dedupKey = nameKey || emailKey || u.id;
                    if (!seenBuyerKeys.has(dedupKey)) {
                        seenBuyerKeys.add(dedupKey);
                        if (nameKey) seenBuyerKeys.add(nameKey);
                        if (emailKey) seenBuyerKeys.add(emailKey);
                        mergedBuyerMembers.push(member);
                    }
                });

                formattedIndividuals.forEach(g => {
                    const nameKey = (g.name || '').trim().toLowerCase();
                    if (nameKey && !seenBuyerKeys.has(nameKey)) {
                        seenBuyerKeys.add(nameKey);
                        mergedBuyerMembers.push(g);
                    }
                });

                mergedBuyerMembers.sort((a, b) => (a.name || '').localeCompare(b.name || ''));

                setSellerMembers(mergedBuyerMembers);
            } else if (companyId) {
                const { data: sellers } = await supabase
                    .from('users')
                    .select('id, name, email, role')
                    .eq('company_id', companyId)
                    .in('role', allowedSellerRoles);

                const formattedIndividuals = individualGroups.map(g => ({
                    id: g.id,
                    name: g.name,
                    email: g.name,
                    role: g.role || '',
                    isIndividualGroup: true
                }));

                const individualGroupByName = new Map();
                formattedIndividuals.forEach(g => {
                    if (g.name) individualGroupByName.set(g.name.trim().toLowerCase(), g);
                });

                const mergedSellerMembers = [];
                const seenSellerKeys = new Set();

                (sellers || []).forEach(u => {
                    const nameKey = (u.name || '').trim().toLowerCase();
                    const emailKey = (u.email || '').trim().toLowerCase();
                    const matchingGroup = nameKey ? individualGroupByName.get(nameKey) : null;

                    const member = {
                        id: matchingGroup ? matchingGroup.id : u.id,
                        name: u.name || matchingGroup?.name,
                        email: u.email || matchingGroup?.name,
                        role: u.role || matchingGroup?.role || '',
                        isIndividualGroup: Boolean(matchingGroup)
                    };

                    const dedupKey = nameKey || emailKey || u.id;
                    if (!seenSellerKeys.has(dedupKey)) {
                        seenSellerKeys.add(dedupKey);
                        if (nameKey) seenSellerKeys.add(nameKey);
                        if (emailKey) seenSellerKeys.add(emailKey);
                        mergedSellerMembers.push(member);
                    }
                });

                formattedIndividuals.forEach(g => {
                    const nameKey = (g.name || '').trim().toLowerCase();
                    if (nameKey && !seenSellerKeys.has(nameKey)) {
                        seenSellerKeys.add(nameKey);
                        mergedSellerMembers.push(g);
                    }
                });

                const memberRoleOrder = {
                    'super_admin': 1,
                    'admin': 2,
                    'sub_admin': 3,
                    'internal_user': 4,
                    'user': 4,
                };
                mergedSellerMembers.sort((a, b) => {
                    const orderA = memberRoleOrder[a.role] || 99;
                    const orderB = memberRoleOrder[b.role] || 99;
                    if (orderA !== orderB) return orderA - orderB;
                    return (a.name || '').localeCompare(b.name || '');
                });

                setSellerMembers(mergedSellerMembers);
            }

            setIsLoading(false);
        };

        fetchGroups();
    }, []);

    const handleCreateNewDepartment = (nameToCreate) => {
        if (!['super_admin', 'admin', 'guest_admin', 'advisor'].includes(currentUserRole)) {
            showToast('Only Admin, Super Admin, Guest Admin, and Advisor can create departments', 'error');
            return;
        }
        const query = (nameToCreate || newGroupDepartment || customDeptInput || '').trim();
        if (!query) return;
        const formatted = query.charAt(0).toUpperCase() + query.slice(1);

        setDepartments(prev => Array.from(new Set([...prev, formatted])));
        setNewGroupDepartment(formatted);
        setIsCreatingNewDept(false);
        setCustomDeptInput('');
        setExpandedDepts(prev => ({ ...prev, [formatted]: true }));
    };

    const handleConfirmNewDept = () => {
        if (!['super_admin', 'admin', 'guest_admin', 'advisor'].includes(currentUserRole)) {
            showToast('Only Admin, Super Admin, Guest Admin, and Advisor can create departments', 'error');
            return;
        }
        const trimmed = customDeptInput.trim();
        if (!trimmed) return;
        const formatted = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);

        // Buyer side does not create default documents folder; create department directly
        if (isBuyerSide) {
            handleCreateNewDepartment(formatted);
            return;
        }
        setFolderSuggestion({
            isOpen: true,
            deptName: formatted,
            mode: 'dept_name',
            customName: formatted,
            isSubmitting: false,
            proceedWithGroupCreation: false
        });
    };

    const handleConfirmFolderDecision = async () => {
        const { deptName, mode, customName, proceedWithGroupCreation } = folderSuggestion;
        const formattedDept = (deptName || '').trim();
        if (!formattedDept) return;

        const targetFolderName = (mode === 'custom' ? customName.trim() : formattedDept) || formattedDept;

        // Save department and store pending folder name (do NOT create in DB yet!)
        setPendingFolderToCreate(targetFolderName);
        setDepartments(prev => Array.from(new Set([...prev, formattedDept])));
        setNewGroupDepartment(formattedDept);
        setIsCreatingNewDept(false);
        setCustomDeptInput('');
        setExpandedDepts(prev => ({ ...prev, [formattedDept]: true }));

        setFolderSuggestion({
            isOpen: false,
            deptName: '',
            mode: 'dept_name',
            customName: '',
            isSubmitting: false,
            proceedWithGroupCreation: false
        });

        // If user originally clicked the main "Create" button for the group, proceed with group creation now
        if (proceedWithGroupCreation) {
            await handleCreateGroup(formattedDept, targetFolderName);
        }
    };

    const toggleDept = (dept) => {
        setExpandedDepts(prev => ({
            ...prev,
            [dept]: !prev[dept]
        }));
    };

    const handleDeleteGroup = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);

        try {
            if (deleteTarget.isUser) {
                const { error: userErr } = await supabase.from('users').delete().eq('id', deleteTarget.id);
                if (userErr) throw userErr;
                setSellerMembers(prev => prev.filter(s => s.id !== deleteTarget.id));
            } else {
                await supabase.from('invitations').delete().eq('group_id', deleteTarget.id);
                await supabase.from('user_groups').delete().eq('group_id', deleteTarget.id);
                await supabase.from('permissions').delete().eq('group_id', deleteTarget.id);

                const { error: groupErr } = await supabase.from('groups').delete().eq('id', deleteTarget.id);
                if (groupErr) throw groupErr;

                if (deleteTarget.isIndividualGroup) {
                    setSellerMembers(prev => prev.filter(s => s.id !== deleteTarget.id));
                } else {
                    setNavItems(prev => {
                        const updated = prev.filter(g => g.id !== deleteTarget.id);
                        setDepartments(Array.from(new Set(updated.map(g => g.department).filter(Boolean))));
                        return updated;
                    });
                }
            }
        } catch (err) {
            console.error("Delete failed:", err);
            alert("Delete failed: " + err.message);
        }

        setIsDeleting(false);
        setDeleteTarget(null);
    };

    const closeAddGroupModal = () => {
        setIsAddGroupModalOpen(false);
        setIsCreatingNewDept(false);
        setCustomDeptInput('');
        setNewGroupDepartment('');
        setNewGroupType('group');
        setNewGroupRole('');
        setNewGroupName('');
        setNewGroupEmail('');
        setNewGroupDescription('');
        setFolderSuggestion({ isOpen: false, deptName: '', mode: 'dept_name', customName: '', isSubmitting: false, proceedWithGroupCreation: false });
        setPendingFolderToCreate(null);
    };

    const handleCreateGroup = async (overrideDept, linkedFolderId) => {
        const isIndividual = newGroupType === 'individual';
        if (isSubmitting) return;
        if (isIndividual && !newGroupEmail.trim()) return;
        if (!isIndividual && !newGroupName.trim()) return;
        if (!newGroupRole) return;

        let finalDept = null;

        if (!isIndividual) {
            // Safely extract string if overrideDept is passed (prevent event objects from onClick)
            const safeOverrideDept = typeof overrideDept === 'string' ? overrideDept.trim() : null;

            // If in department creation mode and user typed a custom dept without clicking the small Create button
            const rawCustom = (typeof customDeptInput === 'string' ? customDeptInput : '').trim();
            if (!safeOverrideDept && isCreatingNewDept && rawCustom && !departments.includes(rawCustom.charAt(0).toUpperCase() + rawCustom.slice(1))) {
                if (!['super_admin', 'admin', 'guest_admin', 'advisor'].includes(currentUserRole)) {
                    showToast('Only Admin, Super Admin, Guest Admin, and Advisor can create departments', 'error');
                    return;
                }
                const formatted = rawCustom.charAt(0).toUpperCase() + rawCustom.slice(1);
                if (isBuyerSide) {
                    setDepartments(prev => Array.from(new Set([...prev, formatted])));
                    setNewGroupDepartment(formatted);
                    setIsCreatingNewDept(false);
                    setCustomDeptInput('');
                    setExpandedDepts(prev => ({ ...prev, [formatted]: true }));
                    await handleCreateGroup(formatted, null);
                    return;
                }
                setFolderSuggestion({
                    isOpen: true,
                    deptName: formatted,
                    mode: 'dept_name',
                    customName: formatted,
                    isSubmitting: false,
                    proceedWithGroupCreation: true
                });
                return;
            }

            // Resolve final department from user input / selection
            const candidateDept = safeOverrideDept || (typeof newGroupDepartment === 'string' ? newGroupDepartment : '') || rawCustom;
            finalDept = candidateDept.trim();
            if (finalDept) {
                finalDept = finalDept.charAt(0).toUpperCase() + finalDept.slice(1);
                if (!departments.includes(finalDept)) {
                    setDepartments(prev => Array.from(new Set([...prev, finalDept])));
                }
            } else {
                finalDept = 'General';
            }
        }

        setIsSubmitting(true);
        try {
            const session = JSON.parse(localStorage.getItem('vdr_session'));
            const finalGroupName = isIndividual ? newGroupEmail.trim() : newGroupName.trim();

            const insertPayload = {
                name: finalGroupName,
                description: newGroupDescription.trim() || null,
                department: isIndividual ? null : (finalDept || null),
                role: newGroupRole,
                type: newGroupType,
                company_id: (session?.company_id && session?.company_id !== 'null') ? session?.company_id : null,
                workspace_id: (session?.active_workspace_id && session?.active_workspace_id !== 'null') ? session?.active_workspace_id : null,
                created_by: (session?.id && session?.id !== 'null') ? session?.id : null
            };

            const { data, error } = await supabase.from('groups').insert(insertPayload).select().single();

            if (!error && data) {
                if (!isIndividual && finalDept) {
                    setDepartments(prev => Array.from(new Set([...prev, finalDept])));
                }

                // Insert Default Permissions based on Role
                let workspacePerms = {
                    company_id: session?.company_id,
                    group_id: data.id,
                    scope: 'workspace',
                };

                if (newGroupRole === 'super_admin') {
                    workspacePerms = { ...workspacePerms, can_access_documents: true, can_access_groups: true, can_access_tasks: true, can_access_communication: true, can_redaction: true, can_access_qa: true, can_access_settings: true, can_create_group: true, can_delete_group: true, can_view_buyer: true, can_view_seller_members: true, can_view_seller_groups: true };
                } else if (newGroupRole === 'admin') {
                    workspacePerms = { ...workspacePerms, can_access_documents: true, can_access_groups: true, can_access_tasks: true, can_access_communication: true, can_redaction: true, can_access_qa: true, can_access_settings: true };
                } else if (newGroupRole === 'sub_admin') {
                    workspacePerms = { ...workspacePerms, can_access_documents: true, can_access_groups: true, can_access_tasks: true, can_access_communication: true, can_access_qa: true, can_access_settings: true };
                } else if (newGroupRole === 'internal_user') {
                    workspacePerms = { ...workspacePerms, can_access_documents: true, can_access_communication: true, can_access_qa: true, can_access_settings: true };
                } else if (newGroupRole === 'guest_admin' || newGroupRole === 'advisor') {
                    workspacePerms = { ...workspacePerms, can_access_documents: true, can_access_groups: true, can_access_tasks: true, can_access_communication: true, can_access_qa: true };
                } else if (newGroupRole === 'guest_lead') {
                    workspacePerms = { ...workspacePerms, can_access_documents: true, can_access_groups: true, can_access_qa: true };
                } else if (newGroupRole === 'external_user') {
                    workspacePerms = { ...workspacePerms, can_access_documents: true, can_access_qa: true };
                }

                if (['super_admin', 'admin', 'sub_admin', 'internal_user', 'guest_admin', 'guest_lead', 'external_user', 'advisor'].includes(newGroupRole)) {
                    await supabase.from('permissions').insert([workspacePerms]);
                }

                // Create Documents folder now (after full form submission) if pending!
                const folderNameToCreate = !isIndividual && !isBuyerSide && ['super_admin', 'admin', 'guest_admin', 'advisor'].includes(currentUserRole) && ((typeof linkedFolderId === 'string' ? linkedFolderId : null) || pendingFolderToCreate);
                if (folderNameToCreate && session?.company_id) {
                    try {
                        await fetch('/api/documents/action', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                action: 'create_folder',
                                payload: {
                                    parentId: null,
                                    name: folderNameToCreate
                                },
                                session
                            })
                        });
                        // Do NOT auto-assign folder permissions to the newly created group.
                        // The folder is created with created_by: session.id (super admin)
                        // and remains strictly visible only to the creator until they explicitly grant access.
                    } catch (permErr) {
                        console.warn("Could not create folder:", permErr);
                    }
                }

                if (newGroupType === 'individual' && newGroupEmail.trim()) {
                    try {
                        const inviteRes = await fetch('/api/invite', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                email: newGroupEmail.trim(),
                                description: newGroupDescription.trim(),
                                group_id: data.id,
                                invited_by: session?.id,
                                requires_nda: false
                            })
                        });
                        const inviteData = await inviteRes.json();
                        if (inviteData.error) {
                            alert(`Group created but invite failed: ${inviteData.error}`);
                        } else {
                            alert(`Individual created and invite generated successfully!\n\nInvite Link (also printed in terminal):\n${inviteData.registrationUrl}`);
                        }
                    } catch (err) {
                        console.error("Failed to send invite:", err);
                        alert("Group created but failed to trigger invite: " + err.message);
                    }
                }

                if (isIndividual) {
                    setSellerMembers(prev => [{
                        id: data.id,
                        name: data.name || finalGroupName,
                        email: newGroupEmail.trim(),
                        role: data.role || '',
                        isIndividualGroup: true
                    }, ...prev]);
                } else {
                    setNavItems(prev => [{
                        id: data.id,
                        name: data.name,
                        href: `/groups/${data.id}`,
                        role: data.role || '',
                        department: finalDept
                    }, ...prev]);

                    // Automatically expand this department so the new group is immediately visible
                    setExpandedDepts(prev => ({ ...prev, [finalDept]: true }));
                }

                showToast(isIndividual ? "Individual member created successfully!" : "Group created successfully!", 'success');

                closeAddGroupModal();
            } else {
                alert(`Failed to create group: ${error?.message || 'Unknown error'}`);
                console.error("Group creation error:", error);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

        const currentMobileTitle = (() => {
            if (isBuyerSide && sellerSuperAdmin && pathname === `/groups/${sellerSuperAdmin.id}`) return sellerSuperAdmin.name;
            if (!isBuyerSide && guestLead && pathname === '/groups/buyer-member') return guestLead.name;
            const activeSeller = sellerMembers.find((s) => pathname === `/groups/${s.id}`);
            if (activeSeller) return activeSeller.name;
            const activeNav = navItems.find((g) => pathname === g.href);
            if (activeNav) return activeNav.name;
            return isBuyerSide ? 'Groups & Buyer Access' : 'Groups & Members';
        })();

        const mobileSearchNorm = mobileSearchQuery.trim().toLowerCase();
        const filteredMobileMembers = sellerMembers.filter((s) =>
            !mobileSearchNorm ||
            (s.name || '').toLowerCase().includes(mobileSearchNorm) ||
            (s.role || '').toLowerCase().includes(mobileSearchNorm)
        );
        const filteredMobileGroups = navItems.filter((g) =>
            !mobileSearchNorm ||
            (g.name || '').toLowerCase().includes(mobileSearchNorm) ||
            (g.department || 'General').toLowerCase().includes(mobileSearchNorm)
        );
        const totalMobileCount =
            navItems.length +
            sellerMembers.length +
            (isBuyerSide ? (sellerSuperAdmin ? 1 : 0) : (guestLead && (currentUserRole === 'super_admin' || canViewBuyer) ? 1 : 0));

        return (
            <>
                {/* ── MOBILE GROUPS SWITCHER BAR (img1 redesign) ── */}
                <div className="md:hidden w-full shrink-0 bg-slate-50/90 border-b border-slate-200/80 px-3 py-2 flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setMobileGroupsOpen(true)}
                        className="flex-1 min-w-0 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200/90 shadow-2xs hover:border-slate-300 active:scale-[0.99] transition-all text-left"
                    >
                        <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-7 h-7 rounded-lg bg-teal-50 text-[var(--brand)] border border-teal-100 flex items-center justify-center shrink-0">
                                <Users size={14} strokeWidth={2.2} />
                            </span>
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-900 truncate leading-tight">
                                    {currentMobileTitle}
                                </p>
                                <p className="text-[11px] text-slate-400 font-medium leading-tight">
                                    Switch group or member
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">
                                {totalMobileCount}
                            </span>
                            <ChevronDown size={15} className="text-slate-400" />
                        </div>
                    </button>

                    {canCreateGroup && (
                        <button
                            type="button"
                            onClick={() => {
                                if (departments.length === 0 && ['super_admin', 'admin', 'guest_admin', 'advisor'].includes(currentUserRole)) {
                                    setIsCreatingNewDept(true);
                                    setCustomDeptInput('');
                                    setNewGroupDepartment('');
                                } else {
                                    setIsCreatingNewDept(false);
                                    setCustomDeptInput('');
                                    setNewGroupDepartment(departments[0] || '');
                                }
                                setNewGroupType('group');
                                setNewGroupRole('');
                                setIsAddGroupModalOpen(true);
                            }}
                            className="px-3 py-2.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-dark)] text-white text-xs font-bold inline-flex items-center gap-1 shadow-2xs shrink-0 active:scale-95 transition-all"
                            title="Add Groups"
                        >
                            <Plus size={14} strokeWidth={2.5} />
                            <span>Add</span>
                        </button>
                    )}
                </div>

                {/* ── MOBILE GROUPS BOTTOM SHEET DRAWER (img2 redesign) ── */}
                {mobileGroupsOpen && (
                    <div className="md:hidden fixed inset-0 z-[120] flex flex-col justify-end">
                        <div
                            className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]"
                            onClick={() => setMobileGroupsOpen(false)}
                        />
                        <div className="relative z-10 w-full max-h-[85dvh] bg-white rounded-t-3xl shadow-2xl border-t border-slate-200 flex flex-col overflow-hidden">
                            {/* Handle + Header */}
                            <div className="pt-2.5 px-4 pb-3 border-b border-slate-100 bg-white shrink-0">
                                <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto mb-2.5" />
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#006666] to-[#0d9488] text-white flex items-center justify-center shrink-0 shadow-xs">
                                            <Users size={15} strokeWidth={2.2} />
                                        </span>
                                        <div className="min-w-0">
                                            <h2 className="text-sm font-bold text-slate-900 truncate">Groups &amp; Members</h2>
                                            <p className="text-xs text-slate-400 truncate">
                                                {filteredMobileMembers.length} members • {filteredMobileGroups.length} groups
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setMobileGroupsOpen(false)}
                                        className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0"
                                        aria-label="Close Groups switcher"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>

                                {/* Quick Search */}
                                <div className="relative mt-3">
                                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        value={mobileSearchQuery}
                                        onChange={(e) => setMobileSearchQuery(e.target.value)}
                                        placeholder="Search member, department or group..."
                                        className="bidding-compact-input w-full pl-8 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[var(--brand)]"
                                    />
                                    {mobileSearchQuery && (
                                        <button
                                            type="button"
                                            onClick={() => setMobileSearchQuery('')}
                                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        >
                                            <X size={12} />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Scrollable Body */}
                            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 bg-slate-50/40">
                                {/* Lead Counterparty Section */}
                                {isBuyerSide ? (
                                    sellerSuperAdmin && (!mobileSearchNorm || (sellerSuperAdmin.name || '').toLowerCase().includes(mobileSearchNorm)) && (
                                        <div className="space-y-1.5">
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">Seller Member</p>
                                            <Link
                                                href={`/groups/${sellerSuperAdmin.id}`}
                                                onClick={() => setMobileGroupsOpen(false)}
                                                className={`flex items-center justify-between gap-3 p-2.5 rounded-2xl border transition-all ${
                                                    pathname === `/groups/${sellerSuperAdmin.id}`
                                                        ? 'bg-[var(--brand-50)] border-[var(--brand)]/30 text-[var(--brand)]'
                                                        : 'bg-white border-slate-200/80 text-slate-700 hover:bg-slate-50'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                                                        pathname === `/groups/${sellerSuperAdmin.id}` ? 'bg-[var(--brand)] text-white' : 'bg-teal-50 text-[var(--brand)] border border-teal-100'
                                                    }`}>
                                                        {sellerSuperAdmin.name?.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-bold truncate">{sellerSuperAdmin.name}</p>
                                                        <p className="text-xs text-slate-400 font-medium">Super Admin</p>
                                                    </div>
                                                </div>
                                                <ChevronRight size={15} className="text-slate-400 shrink-0" />
                                            </Link>
                                        </div>
                                    )
                                ) : (
                                    guestLead && (currentUserRole === 'super_admin' || canViewBuyer) && (!mobileSearchNorm || (guestLead.name || '').toLowerCase().includes(mobileSearchNorm)) && (
                                        <div className="space-y-1.5">
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">Buyer Member</p>
                                            <Link
                                                href="/groups/buyer-member"
                                                onClick={() => setMobileGroupsOpen(false)}
                                                className={`flex items-center justify-between gap-3 p-2.5 rounded-2xl border transition-all ${
                                                    pathname === '/groups/buyer-member'
                                                        ? 'bg-[var(--brand-50)] border-[var(--brand)]/30 text-[var(--brand)]'
                                                        : 'bg-white border-slate-200/80 text-slate-700 hover:bg-slate-50'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                                                        pathname === '/groups/buyer-member' ? 'bg-[var(--brand)] text-white' : 'bg-teal-50 text-[var(--brand)] border border-teal-100'
                                                    }`}>
                                                        {guestLead.name?.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-bold truncate">{guestLead.name}</p>
                                                        <p className="text-xs text-slate-400 font-medium">Advisor</p>
                                                    </div>
                                                </div>
                                                <ChevronRight size={15} className="text-slate-400 shrink-0" />
                                            </Link>
                                        </div>
                                    )
                                )}

                                {/* Members Section */}
                                {((isBuyerSide ? ['guest_admin', 'advisor'].includes(currentUserRole) : (currentUserRole === 'super_admin' || ['admin', 'sub_admin', 'internal_user', 'user'].includes(currentUserRole))) || sellerMembers.length > 0) && (
                                    <div className="space-y-1.5">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
                                            {isBuyerSide ? 'Buyer Members' : 'Seller Members'}
                                        </p>
                                        {filteredMobileMembers.length === 0 ? (
                                            <div className="bg-white rounded-2xl border border-slate-200/80 px-3.5 py-3 text-xs text-slate-400 italic">
                                                No members found
                                            </div>
                                        ) : (
                                            <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                                                {filteredMobileMembers.map((seller) => {
                                                    const isSelected = pathname === `/groups/${seller.id}`;
                                                    return (
                                                        <Link
                                                            href={`/groups/${seller.id}`}
                                                            key={`mob_mem_${seller.id}`}
                                                            onClick={() => setMobileGroupsOpen(false)}
                                                            className={`flex items-center justify-between gap-2.5 px-3 py-2.5 transition-colors ${
                                                                isSelected ? 'bg-[var(--brand-50)] text-[var(--brand)]' : 'text-slate-700 hover:bg-slate-50'
                                                            }`}
                                                        >
                                                            <div className="flex items-center gap-2.5 min-w-0">
                                                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                                                                    isSelected ? 'bg-[var(--brand)] text-white' : 'bg-slate-100 text-[var(--brand)]'
                                                                }`}>
                                                                    {seller.name?.charAt(0).toUpperCase()}
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <p className="text-xs font-bold truncate">{seller.name}</p>
                                                                    <span className="inline-block text-[11px] font-semibold text-slate-400">
                                                                        {ROLE_LABELS[seller.role] || (seller.role || '').replace('_', ' ')}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2 shrink-0">
                                                                {canDeleteGroup && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={(e) => {
                                                                            e.preventDefault();
                                                                            e.stopPropagation();
                                                                            setMobileGroupsOpen(false);
                                                                            setDeleteTarget({
                                                                                id: seller.id,
                                                                                name: seller.name,
                                                                                isUser: !seller.isIndividualGroup,
                                                                                isIndividualGroup: seller.isIndividualGroup
                                                                            });
                                                                        }}
                                                                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                                                        title="Delete member"
                                                                    >
                                                                        {TRASH_ICON}
                                                                    </button>
                                                                )}
                                                                <ChevronRight size={14} className="text-slate-300" />
                                                            </div>
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Departments & Group Members */}
                                <div className="space-y-1.5">
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
                                        {isBuyerSide ? 'Buyer Group Members' : 'Seller Group Members'}
                                    </p>
                                    {isLoading ? (
                                        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 animate-pulse">
                                            <div className="h-4 bg-slate-100 rounded w-2/3" />
                                        </div>
                                    ) : (() => {
                                        const allKnownDepts = Array.from(new Set(
                                            filteredMobileGroups.map(g => g.department || 'General').filter(Boolean)
                                        ));

                                        if (allKnownDepts.length === 0) {
                                            return (
                                                <div className="bg-white rounded-2xl border border-slate-200/80 px-3.5 py-3 text-xs text-slate-400 italic">
                                                    No groups found
                                                </div>
                                            );
                                        }

                                        return (
                                            <div className="space-y-2">
                                                {allKnownDepts.map((deptName) => {
                                                    const deptGroups = filteredMobileGroups.filter(g => (g.department || 'General').toLowerCase() === deptName.toLowerCase());
                                                    const isExpanded = Boolean(mobileSearchNorm) || !!expandedDepts[deptName];

                                                    return (
                                                        <div key={`mob_dept_${deptName}`} className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs">
                                                            <button
                                                                type="button"
                                                                onClick={() => toggleDept(deptName)}
                                                                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-left transition-colors ${
                                                                    isExpanded ? 'bg-slate-50/90 text-slate-900' : 'text-slate-700 hover:bg-slate-50'
                                                                }`}
                                                            >
                                                                <span className="text-xs font-bold capitalize truncate">{deptName}</span>
                                                                <div className="flex items-center gap-2 shrink-0">
                                                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                                                        deptGroups.length > 0 ? 'bg-[var(--brand-50)] text-[var(--brand)]' : 'bg-slate-100 text-slate-500'
                                                                    }`}>
                                                                        {deptGroups.length}
                                                                    </span>
                                                                    <ChevronRight
                                                                        size={14}
                                                                        className={`text-slate-400 transition-transform ${isExpanded ? 'rotate-90 text-slate-700' : ''}`}
                                                                    />
                                                                </div>
                                                            </button>

                                                            {isExpanded && (
                                                                <div className="border-t border-slate-100 divide-y divide-slate-100">
                                                                    {deptGroups.map((item) => {
                                                                        const active = pathname === item.href;
                                                                        return (
                                                                            <Link
                                                                                key={`mob_grp_${item.id}`}
                                                                                href={item.href}
                                                                                onClick={() => setMobileGroupsOpen(false)}
                                                                                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 transition-colors ${
                                                                                    active ? 'bg-[var(--brand-50)] text-[var(--brand)] font-bold' : 'text-slate-700 hover:bg-slate-50'
                                                                                }`}
                                                                            >
                                                                                <div className="flex items-center gap-2.5 min-w-0">
                                                                                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`shrink-0 ${active ? 'text-[var(--brand)]' : 'text-slate-400'}`}>
                                                                                        {GROUP_ICON}
                                                                                    </svg>
                                                                                    <div className="min-w-0">
                                                                                        <p className="text-xs font-semibold truncate">{item.name}</p>
                                                                                        {item.role && (
                                                                                            <p className="text-[11px] text-slate-400 font-medium">
                                                                                                {ROLE_LABELS[item.role] || item.role.replace('_', ' ')}
                                                                                            </p>
                                                                                        )}
                                                                                    </div>
                                                                                </div>
                                                                                <div className="flex items-center gap-1.5 shrink-0">
                                                                                    {canDeleteGroup && (
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={(e) => {
                                                                                                e.preventDefault();
                                                                                                e.stopPropagation();
                                                                                                setMobileGroupsOpen(false);
                                                                                                setDeleteTarget({ id: item.id, name: item.name });
                                                                                            }}
                                                                                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                                                                            title="Delete group"
                                                                                        >
                                                                                            {TRASH_ICON}
                                                                                        </button>
                                                                                    )}
                                                                                    <ChevronRight size={14} className="text-slate-300" />
                                                                                </div>
                                                                            </Link>
                                                                        );
                                                                    })}
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>

                            {/* Footer */}
                            {canCreateGroup && (
                                <div className="px-4 py-3 border-t border-slate-100 bg-white pb-[max(0.85rem,env(safe-area-inset-bottom))] shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMobileGroupsOpen(false);
                                            if (departments.length === 0 && ['super_admin', 'admin', 'guest_admin', 'advisor'].includes(currentUserRole)) {
                                                setIsCreatingNewDept(true);
                                                setCustomDeptInput('');
                                                setNewGroupDepartment('');
                                            } else {
                                                setIsCreatingNewDept(false);
                                                setCustomDeptInput('');
                                                setNewGroupDepartment(departments[0] || '');
                                            }
                                            setNewGroupType('group');
                                            setNewGroupRole('');
                                            setIsAddGroupModalOpen(true);
                                        }}
                                        className="w-full py-2.5 bg-[var(--brand)] hover:bg-[var(--brand-dark)] text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-sm"
                                    >
                                        <Plus size={15} strokeWidth={2.5} />
                                        <span>Add Groups</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                  {/* ── DESKTOP SIDEBAR (>= md) ── */}
                  <aside className={`hidden md:flex ${isOpen ? 'w-64 border-r border-gray-200' : 'w-0 border-r-0 overflow-hidden'} transition-all duration-300 bg-white flex-col h-screen sticky top-0 shrink-0 font-sans`}>
                    <div
                        className="flex-1 overflow-y-auto pb-6 white-scrollbar"
                        style={{
                            scrollbarColor: '#ffffff transparent',
                            scrollbarWidth: 'thin'
                        }}
                    >
                        {isBuyerSide ? (
                            sellerSuperAdmin && (
                                <>
                                    <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                                        <h2 className="text-[14px] font-bold font-sans text-gray-800 tracking-tight uppercase">Seller Member</h2>
                                    </div>
                                    <nav className="py-3 space-y-1 mb-2">
                                        <Link
                                            href={`/groups/${sellerSuperAdmin.id}`}
                                            className={`group flex items-center gap-3 mx-3 px-3.5 py-2.5 rounded-xl transition-all ${pathname === `/groups/${sellerSuperAdmin.id}`
                                                ? 'bg-[var(--brand-50)] text-[var(--brand)] font-bold'
                                                : 'text-gray-600 hover:bg-gray-50'
                                                }`}
                                        >
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all shadow-sm
                                            ${pathname === `/groups/${sellerSuperAdmin.id}` ? "bg-[var(--brand)] text-white" : "bg-white text-[var(--brand)] border border-gray-200"}`}>
                                                <span className="font-bold font-sans text-[13px]">{sellerSuperAdmin.name?.charAt(0).toUpperCase()}</span>
                                            </div>
                                            <div className="flex flex-col flex-1 truncate">
                                                <span className="font-sans text-[14px] truncate">{sellerSuperAdmin.name}</span>
                                                <span className="text-[9px] uppercase font-bold tracking-wider text-gray-400">Super Admin</span>
                                            </div>
                                        </Link>
                                    </nav>
                                </>
                            )
                        ) : (
                            guestLead && (currentUserRole === 'super_admin' || canViewBuyer) && (
                                <>
                                    <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                                        <h2 className="text-[14px] font-bold font-sans text-gray-800 tracking-tight uppercase">Buyer Member</h2>
                                    </div>
                                    <nav className="py-3 space-y-1 mb-2">
                                        <Link
                                            href="/groups/buyer-member"
                                            className={`group flex items-center gap-3 mx-3 px-3.5 py-2.5 rounded-xl transition-all ${pathname === '/groups/buyer-member'
                                                ? 'bg-[var(--brand-50)] text-[var(--brand)] font-bold'
                                                : 'text-gray-600 hover:bg-gray-50'
                                                }`}
                                        >
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all shadow-sm
                                            ${pathname === '/groups/buyer-member' ? "bg-[var(--brand)] text-white" : "bg-white text-[var(--brand)] border border-gray-200"}`}>
                                                <span className="font-bold font-sans text-[13px]">{guestLead.name?.charAt(0).toUpperCase()}</span>
                                            </div>
                                            <div className="flex flex-col flex-1 truncate">
                                                <span className="font-sans text-[14px] truncate">{guestLead.name}</span>
                                                <span className="text-[9px] uppercase font-bold tracking-wider text-gray-400">Advisor</span>
                                            </div>
                                        </Link>
                                    </nav>
                                </>
                            )
                        )}

                        {((isBuyerSide ? ['guest_admin', 'advisor'].includes(currentUserRole) : (currentUserRole === 'super_admin' || ['admin', 'sub_admin', 'internal_user', 'user'].includes(currentUserRole))) || sellerMembers.length > 0) && (
                            <>
                                <div className={`p-5 border-b border-gray-100 flex items-center justify-between ${(isBuyerSide ? sellerSuperAdmin : guestLead) ? 'border-t mt-2' : ''}`}>
                                    <h2 className="text-[14px] font-bold font-sans text-gray-800 tracking-tight uppercase">
                                        {isBuyerSide ? 'Buyer Members' : 'Seller Members'}
                                    </h2>
                                </div>

                                <nav className="py-3 space-y-1 mb-2">
                                    {sellerMembers.length === 0 ? (
                                        <div className="px-5 py-2 text-xs text-gray-400 italic">No members found</div>
                                    ) : (
                                        sellerMembers.map((seller) => (
                                            <Link
                                                href={`/groups/${seller.id}`}
                                                key={seller.id}
                                                className={`group flex items-center justify-between mx-3 px-3.5 py-2.5 rounded-xl transition-all ${pathname === `/groups/${seller.id}`
                                                    ? 'bg-[var(--brand-50)] text-[var(--brand)] font-bold'
                                                    : 'text-gray-600 hover:bg-gray-50'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3 truncate">
                                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all shadow-sm ${pathname === `/groups/${seller.id}` ? "bg-[var(--brand)] text-white" : "bg-white text-[var(--brand)] border border-gray-200"
                                                        }`}>
                                                        <span className="font-bold font-sans text-[13px]">{seller.name?.charAt(0).toUpperCase()}</span>
                                                    </div>
                                                    <div className="flex flex-col flex-1 truncate">
                                                        <span className="font-sans text-[14px] truncate">{seller.name}</span>
                                                        <span className="text-[9px] uppercase font-bold tracking-wider text-gray-400">
                                                            {ROLE_LABELS[seller.role] || (seller.role || '').replace('_', ' ')}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex flex-col items-end gap-1 shrink-0">
                                                    {canDeleteGroup && (
                                                        <button
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                setDeleteTarget({
                                                                    id: seller.id,
                                                                    name: seller.name,
                                                                    isUser: !seller.isIndividualGroup,
                                                                    isIndividualGroup: seller.isIndividualGroup
                                                                });
                                                            }}
                                                            className="text-gray-400 hover:text-red-500 transition-colors"
                                                            title="Delete member"
                                                        >
                                                            {TRASH_ICON}
                                                        </button>
                                                    )}
                                                </div>
                                            </Link>
                                        ))
                                    )}
                                </nav>
                            </>
                        )}

                        <div className={`p-5 border-b border-gray-100 flex items-center justify-between border-t mt-2`}>
                            <h2 className="text-[14px] font-bold font-sans text-gray-800 tracking-tight uppercase">
                                {isBuyerSide ? 'Buyer Group Members' : 'Seller Group Members'}
                            </h2>
                        </div>

                        <nav className="py-3 space-y-1">
                            {isLoading ? (
                                <div className="p-6 space-y-4 animate-pulse"><div className="h-4 bg-gray-100 rounded w-full"></div></div>
                            ) : (
                                (() => {
                                    const allKnownDepts = Array.from(new Set(
                                        navItems.map(g => g.department || 'General').filter(Boolean)
                                    ));

                                    if (allKnownDepts.length === 0) {
                                        return (
                                            <div className="px-5 py-4 text-xs text-gray-400 italic">No groups found</div>
                                        );
                                    }

                                    return allKnownDepts.map((deptName) => {
                                        const deptGroups = navItems.filter(g => (g.department || 'General').toLowerCase() === deptName.toLowerCase());
                                        const isExpanded = !!expandedDepts[deptName]; // collapsed by default, expands only on click

                                        return (
                                            <div key={deptName} className="mx-2 mb-1">
                                                {/* Department Header Button */}
                                                <button
                                                    type="button"
                                                    onClick={() => toggleDept(deptName)}
                                                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all text-left group ${isExpanded
                                                        ? 'bg-gray-100/90 text-gray-900 font-semibold'
                                                        : 'text-gray-700 hover:bg-gray-50'
                                                        }`}
                                                >
                                                    <div className="flex items-center truncate">
                                                        <span className="font-sans text-[13px] tracking-tight truncate capitalize font-medium">{deptName}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${deptGroups.length > 0 ? 'bg-[var(--brand-50)] text-[var(--brand)]' : 'bg-gray-200/70 text-gray-500'
                                                            }`}>
                                                            {deptGroups.length}
                                                        </span>
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            width="14"
                                                            height="14"
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="2.5"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            className={`text-gray-400 transition-transform duration-200 ${isExpanded ? 'rotate-90 text-gray-700' : ''}`}
                                                        >
                                                            <polyline points="9 18 15 12 9 6" />
                                                        </svg>
                                                    </div>
                                                </button>

                                                {/* Expanded Groups list in a scroll manner */}
                                                {isExpanded && (
                                                    <div
                                                        className="mt-1 ml-3.5 pl-2.5 border-l-2 border-white max-h-48 overflow-y-auto space-y-1 py-1 pr-1 white-scrollbar"
                                                        style={{
                                                            scrollbarColor: '#ffffff transparent',
                                                            scrollbarWidth: 'thin'
                                                        }}
                                                    >
                                                        {deptGroups.length === 0 ? (
                                                            <div className="py-2 px-3 text-xs text-gray-400 italic">
                                                                Empty
                                                            </div>
                                                        ) : (
                                                            deptGroups.map((item) => {
                                                                const active = pathname === item.href;
                                                                return (
                                                                    <Link
                                                                        key={item.id}
                                                                        href={item.href}
                                                                        className={`group flex items-center justify-between px-2.5 py-2 rounded-lg transition-all ${active
                                                                            ? 'bg-[var(--brand-50)] text-[var(--brand)] font-bold'
                                                                            : 'text-gray-600 hover:bg-gray-50'
                                                                            }`}
                                                                    >
                                                                        <div className="flex items-center gap-2 truncate">
                                                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={active ? 'text-[var(--brand)]' : 'text-gray-400'}>
                                                                                {GROUP_ICON}
                                                                            </svg>
                                                                            <span className="text-[13px] font-sans truncate max-w-[115px]">{item.name}</span>
                                                                        </div>

                                                                        <div className="flex flex-col items-end gap-1 shrink-0">
                                                                            {canDeleteGroup && (
                                                                                <button
                                                                                    onClick={(e) => {
                                                                                        e.preventDefault();
                                                                                        e.stopPropagation();
                                                                                        setDeleteTarget({ id: item.id, name: item.name });
                                                                                    }}
                                                                                    className="text-gray-400 hover:text-red-500 transition-colors p-0.5"
                                                                                    title="Delete group"
                                                                                >
                                                                                    {TRASH_ICON}
                                                                                </button>
                                                                            )}
                                                                            {item.role && (
                                                                                <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider">
                                                                                    {ROLE_LABELS[item.role] || item.role.replace('_', ' ')}
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    </Link>
                                                                );
                                                            })
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    });
                                })()
                            )}
                        </nav>
                    </div>

                    {canCreateGroup && (
                        <div className="p-5 border-t border-gray-100 bg-gray-50/30">
                            <button
                                onClick={() => {
                                    if (departments.length === 0 && ['super_admin', 'admin', 'guest_admin', 'advisor'].includes(currentUserRole)) {
                                        setIsCreatingNewDept(true);
                                        setCustomDeptInput('');
                                        setNewGroupDepartment('');
                                    } else {
                                        setIsCreatingNewDept(false);
                                        setCustomDeptInput('');
                                        setNewGroupDepartment(departments[0] || '');
                                    }
                                    setNewGroupType('group');
                                    setNewGroupRole('');
                                    setIsAddGroupModalOpen(true);
                                }}
                                className="w-full py-2.5 bg-[var(--brand)] text-white rounded-lg font-bold font-sans text-[13px] hover:bg-[var(--brand-dark)] transition-all flex items-center justify-center gap-2 shadow-sm"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                                Add Groups
                            </button>
                        </div>
                    )}
                  </aside>

            {/* ── Delete Confirmation Modal ─────────────────────────────── */}
            {deleteTarget && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[200] p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl font-sans">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-500">
                                {TRASH_ICON}
                            </div>
                            <h3 className="text-[16px] font-bold font-sans text-gray-800">Delete Group</h3>
                        </div>
                        <p className="text-[14px] font-sans text-gray-600 mb-1">
                            Are you sure you want to delete
                        </p>
                        <p className="text-[14px] font-bold font-sans text-gray-900 mb-5">
                            "{deleteTarget.name}"?
                        </p>
                        <p className="text-[12px] font-sans text-red-500 mb-6">
                            ⚠ This action cannot be undone. All members in this group will be unlinked.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setDeleteTarget(null)}
                                className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-bold font-sans text-[13px] hover:bg-gray-200 transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteGroup}
                                disabled={isDeleting}
                                className="flex-1 py-2.5 bg-red-600 text-white rounded-lg font-bold font-sans text-[13px] hover:bg-red-700 transition disabled:opacity-50"
                            >
                                {isDeleting ? "Deleting..." : "Yes, Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Add Group Modal (img1) ────────────────────────────────── */}
            {isAddGroupModalOpen && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-xl p-8 w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200 font-sans max-h-[92vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold font-sans text-gray-800 uppercase">Create New Group</h3>
                            <button
                                onClick={closeAddGroupModal}
                                className="text-gray-400 hover:text-black font-sans"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="space-y-4">
                            {/* 1st Field: Type */}
                            <div>
                                <label className="block text-xs font-bold font-sans text-black uppercase tracking-widest mb-2">Type</label>
                                <select
                                    value={newGroupType}
                                    onChange={e => {
                                        setNewGroupType(e.target.value);
                                        setNewGroupRole('');
                                    }}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-[var(--brand)] text-black font-sans text-sm"
                                >
                                    <option value="group">Group</option>
                                    <option value="individual">Individual</option>
                                </select>
                            </div>

                            {/* 2nd Field: Department (hidden if Individual) */}
                            {newGroupType !== 'individual' && (
                                <div>
                                    <label className="block text-xs font-bold font-sans text-black uppercase tracking-widest mb-2">
                                        Department
                                    </label>
                                    {!isCreatingNewDept ? (
                                        <select
                                            value={newGroupDepartment || ''}
                                            onChange={(e) => {
                                                if (e.target.value === '__new__') {
                                                    setIsCreatingNewDept(true);
                                                    setCustomDeptInput('');
                                                } else {
                                                    setNewGroupDepartment(e.target.value);
                                                }
                                            }}
                                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-[var(--brand)] text-black font-sans text-sm"
                                        >
                                            <option value="" disabled>Select Department</option>
                                            {departments.map((dept) => (
                                                <option key={dept} value={dept}>
                                                    {dept}
                                                </option>
                                            ))}
                                            {['super_admin', 'admin', 'guest_admin', 'advisor'].includes(currentUserRole) && (
                                                <option value="__new__">+ Create New Department...</option>
                                            )}
                                        </select>
                                    ) : (
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={customDeptInput}
                                                onChange={(e) => setCustomDeptInput(e.target.value)}
                                                placeholder="Enter department name..."
                                                autoFocus
                                                className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-[var(--brand)] text-black font-sans text-sm"
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        handleConfirmNewDept();
                                                    }
                                                }}
                                            />
                                            <button
                                                type="button"
                                                onClick={handleConfirmNewDept}
                                                disabled={!customDeptInput.trim()}
                                                className="px-4 py-3 bg-[var(--brand)] text-white rounded-lg font-bold font-sans text-xs hover:bg-[var(--brand-dark)] transition-all disabled:opacity-50 shrink-0"
                                            >
                                                Create
                                            </button>
                                            {departments.length > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsCreatingNewDept(false);
                                                        setCustomDeptInput('');
                                                    }}
                                                    className="px-3 py-3 bg-gray-100 text-gray-600 rounded-lg font-bold font-sans text-xs hover:bg-gray-200 transition-all shrink-0"
                                                    title="Back to dropdown"
                                                >
                                                    ✕
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* 3rd Field: Group Name or Email Address */}
                            {newGroupType !== 'individual' ? (
                                <div>
                                    <label className="block text-xs font-bold font-sans text-black uppercase tracking-widest mb-2">Group Name</label>
                                    <input type="text" value={newGroupName} onChange={e => setNewGroupName(e.target.value)} placeholder="Enter group name..." className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-[var(--brand)] text-black font-sans text-sm" />
                                </div>
                            ) : (
                                <div>
                                    <label className="block text-xs font-bold font-sans text-black uppercase tracking-widest mb-2">Email Address</label>
                                    <input type="email" value={newGroupEmail} onChange={e => setNewGroupEmail(e.target.value)} placeholder="Enter email address..." className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-[var(--brand)] text-black font-sans text-sm" />
                                </div>
                            )}

                            {/* 4th Field: Role */}
                            <div>
                                <label className="block text-xs font-bold font-sans text-black uppercase tracking-widest mb-2">Role</label>
                                <select
                                    value={newGroupRole}
                                    onChange={e => setNewGroupRole(e.target.value)}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-[var(--brand)] text-black font-sans text-sm"
                                >
                                    <option value="" disabled>Select Role</option>
                                    {isBuyerSide ? (
                                        <>
                                            {newGroupType === 'individual' ? (
                                                <option value="advisor">Advisor</option>
                                            ) : (
                                                <>
                                                    <option value="guest_lead">Guest Lead</option>
                                                    <option value="external_user">External User</option>
                                                </>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            {newGroupType === 'individual' ? (
                                                <option value="admin">Admin</option>
                                            ) : (
                                                <>
                                                    <option value="sub_admin">Sub Admin</option>
                                                    <option value="internal_user">Internal User</option>
                                                </>
                                            )}
                                        </>
                                    )}
                                </select>
                            </div>

                            {/* 5th Field: Description */}
                            <div>
                                <label className="block text-xs font-bold font-sans text-black uppercase tracking-widest mb-2">Description</label>
                                <textarea value={newGroupDescription} onChange={e => setNewGroupDescription(e.target.value)} placeholder="Description (Optional)" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-[var(--brand)] resize-none text-black font-sans text-sm" rows="3" />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={closeAddGroupModal}
                                    className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg font-bold font-sans"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleCreateGroup()}
                                    disabled={(newGroupType === 'individual' ? !newGroupEmail.trim() : !newGroupName.trim()) || !newGroupRole || (newGroupType !== 'individual' && !(newGroupDepartment.trim() || customDeptInput.trim())) || isSubmitting}
                                    className="flex-1 py-3 bg-[var(--brand)] hover:bg-[var(--brand-dark)] text-white rounded-lg font-bold font-sans disabled:opacity-50"
                                >
                                    {isSubmitting ? "Creating..." : "Create"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Compact Folder Suggestion Modal ───────────────────────── */}
            {!isBuyerSide && folderSuggestion.isOpen && (
                <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-[250] p-4 animate-in fade-in duration-150">
                    <div className="bg-white rounded-2xl p-5 w-full max-w-[340px] shadow-2xl border border-gray-100 font-sans animate-in zoom-in-95 duration-150">
                        {/* Header */}
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-8 h-8 rounded-lg bg-teal-50 text-[var(--brand,#1C7F9F)] border border-teal-100 flex items-center justify-center shrink-0">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
                                        <line x1="12" y1="10" x2="12" y2="16" />
                                        <line x1="9" y1="13" x2="15" y2="13" />
                                    </svg>
                                </div>
                                <div className="min-w-0">
                                    <h4 className="text-sm font-bold text-gray-900 leading-tight truncate">Folder Suggestion</h4>
                                    <p className="text-[11px] text-gray-500 truncate">Documents Section</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setFolderSuggestion(prev => ({ ...prev, isOpen: false, isSubmitting: false }))}
                                className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition text-xs font-bold shrink-0"
                                title="Close"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Question */}
                        <p className="text-xs text-gray-600 mb-3 leading-snug">
                            Create a documents folder for <span className="font-bold text-gray-900">"{folderSuggestion.deptName}"</span>?
                        </p>

                        {/* 2 Options */}
                        <div className="space-y-2 mb-4">
                            {/* Option 1: Use Department Name */}
                            <div
                                onClick={() => setFolderSuggestion(prev => ({ ...prev, mode: 'dept_name' }))}
                                className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all ${folderSuggestion.mode === 'dept_name'
                                    ? 'border-[var(--brand,#1C7F9F)] bg-teal-50/40 ring-1 ring-[var(--brand,#1C7F9F)]/30'
                                    : 'border-gray-200 hover:border-gray-300 bg-gray-50/30'
                                    }`}
                            >
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <input
                                        type="radio"
                                        id="compact_choice_dept"
                                        name="compact_folder_choice"
                                        checked={folderSuggestion.mode === 'dept_name'}
                                        onChange={() => setFolderSuggestion(prev => ({ ...prev, mode: 'dept_name' }))}
                                        className="accent-[var(--brand,#1C7F9F)] cursor-pointer"
                                    />
                                    <label htmlFor="compact_choice_dept" className="text-xs font-semibold text-gray-800 cursor-pointer flex items-center gap-1.5 truncate">
                                        <span>📁</span>
                                        <span className="truncate">{folderSuggestion.deptName}</span>
                                    </label>
                                </div>
                                <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--brand,#1C7F9F)] text-white shrink-0">
                                    Default
                                </span>
                            </div>

                            {/* Option 2: Custom / Suggested Name */}
                            <div
                                onClick={() => setFolderSuggestion(prev => ({ ...prev, mode: 'custom' }))}
                                className={`p-2.5 rounded-xl border cursor-pointer transition-all ${folderSuggestion.mode === 'custom'
                                    ? 'border-[var(--brand,#1C7F9F)] bg-teal-50/40 ring-1 ring-[var(--brand,#1C7F9F)]/30'
                                    : 'border-gray-200 hover:border-gray-300 bg-gray-50/30'
                                    }`}
                            >
                                <div className="flex items-center gap-2.5">
                                    <input
                                        type="radio"
                                        id="compact_choice_custom"
                                        name="compact_folder_choice"
                                        checked={folderSuggestion.mode === 'custom'}
                                        onChange={() => setFolderSuggestion(prev => ({ ...prev, mode: 'custom' }))}
                                        className="accent-[var(--brand,#1C7F9F)] cursor-pointer"
                                    />
                                    <label htmlFor="compact_choice_custom" className="text-xs font-semibold text-gray-800 cursor-pointer">
                                        Custom folder name
                                    </label>
                                </div>

                                {folderSuggestion.mode === 'custom' && (
                                    <div className="mt-2 pt-1 border-t border-teal-100">
                                        <input
                                            type="text"
                                            value={folderSuggestion.customName}
                                            onChange={(e) => setFolderSuggestion(prev => ({ ...prev, customName: e.target.value }))}
                                            placeholder="Enter folder name..."
                                            autoFocus
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleConfirmFolderDecision();
                                                }
                                            }}
                                            className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-sans text-gray-900 outline-none focus:ring-2 focus:ring-[var(--brand)] focus:border-[var(--brand)]"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setFolderSuggestion(prev => ({ ...prev, isOpen: false, isSubmitting: false }))}
                                disabled={folderSuggestion.isSubmitting}
                                className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-bold font-sans text-xs transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmFolderDecision}
                                disabled={folderSuggestion.mode === 'custom' && !folderSuggestion.customName.trim()}
                                className="flex-1 py-2 bg-[var(--brand)] hover:bg-[var(--brand-dark)] text-white rounded-lg font-bold font-sans text-xs transition shadow-xs disabled:opacity-50 flex items-center justify-center gap-1"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Toast Notifications ────────────────────────────────────── */}
            {toast && (
                <div
                    className={`fixed top-5 right-5 z-[300] flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border bg-white animate-in slide-in-from-top-3 duration-300 text-sm font-sans ${toast.type === 'error'
                        ? 'border-red-200 bg-red-50 text-red-900'
                        : toast.type === 'info'
                            ? 'border-blue-200 bg-blue-50 text-blue-900'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        }`}
                >
                    <div
                        className={`w-2 h-2 rounded-full shrink-0 ${toast.type === 'error'
                            ? 'bg-red-500'
                            : toast.type === 'info'
                                ? 'bg-blue-500'
                                : 'bg-emerald-500'
                            }`}
                    />
                    <span className="font-semibold text-xs leading-normal">{toast.message}</span>
                    <button
                        onClick={() => setToast(null)}
                        className="ml-2 text-gray-400 hover:text-gray-700 font-bold text-xs"
                    >
                        ✕
                    </button>
                </div>
            )}
        </>
    );
}
