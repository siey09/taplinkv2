import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CardType } from '../types';
import { motion } from 'motion/react';
import {
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  Store,
  User
} from 'lucide-react';

type SortField = 'name' | 'email' | 'businessName' | 'package' | 'status' | 'signupDate';
type SortOrder = 'asc' | 'desc';

interface BusinessOwnersViewProps {
  mode?: CardType;
}

export const BusinessOwnersView: React.FC<BusinessOwnersViewProps> = ({ mode = 'business' }) => {
  const {
    businessOwners,
    setSelectedOwner,
    setChangePackageOwner,
    openAddOwnerModal
  } = useApp();

  const isPersonalMode = mode === 'personal';

  const [searchQuery, setSearchQuery] = useState('');
  const [packageFilter, setPackageFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortField, setSortField] = useState<SortField>('signupDate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Reset pagination & filters when switching between Business and Personal sections
  useEffect(() => {
    setSearchQuery('');
    setPackageFilter('All');
    setStatusFilter('All');
    setCurrentPage(1);
  }, [mode]);

  const scopedOwners = useMemo(
    () =>
      businessOwners.filter((o) =>
        isPersonalMode
          ? o.cardType === 'personal' || Boolean(o.personalData?.enabled || o.personalData?.fullName?.trim())
          : o.cardType !== 'personal'
      ),
    [businessOwners, isPersonalMode]
  );

  const activeCount = useMemo(
    () => scopedOwners.filter((o) => o.status === 'Active').length,
    [scopedOwners]
  );
  const thirdKpiCount = useMemo(
    () =>
      isPersonalMode
        ? scopedOwners.filter((o) => (o.assignedCardIds?.length || 0) > 0).length
        : scopedOwners.filter((o) => o.package === 'Package 2').length,
    [scopedOwners, isPersonalMode]
  );
  const suspendedCount = useMemo(
    () => scopedOwners.filter((o) => o.status !== 'Active').length,
    [scopedOwners]
  );

  // Filtering
  const filteredOwners = useMemo(() => {
    return scopedOwners.filter((owner) => {
      const q = searchQuery.toLowerCase().trim();
      const personalName = owner.personalData?.fullName || '';
      const personalNickname = owner.personalData?.nickname || '';
      const personalHeadline = owner.personalData?.headline || owner.personalData?.jobTitle || '';
      const matchesSearch =
        !q ||
        owner.name.toLowerCase().includes(q) ||
        owner.email.toLowerCase().includes(q) ||
        owner.businessName.toLowerCase().includes(q) ||
        owner.category.toLowerCase().includes(q) ||
        personalName.toLowerCase().includes(q) ||
        personalNickname.toLowerCase().includes(q) ||
        personalHeadline.toLowerCase().includes(q);

      const matchesPackage =
        isPersonalMode || packageFilter === 'All' || owner.package === packageFilter;
      const matchesStatus = statusFilter === 'All' || owner.status === statusFilter;

      return matchesSearch && matchesPackage && matchesStatus;
    });
  }, [scopedOwners, searchQuery, packageFilter, statusFilter, isPersonalMode]);

  // Sorting
  const sortedOwners = useMemo(() => {
    return [...filteredOwners].sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];

      if (typeof valA === 'string' && typeof valB === 'string') {
        const compare = valA.localeCompare(valB);
        return sortOrder === 'asc' ? compare : -compare;
      }
      return 0;
    });
  }, [filteredOwners, sortField, sortOrder]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedOwners.length / pageSize));
  const paginatedOwners = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedOwners.slice(start, start + pageSize);
  }, [sortedOwners, currentPage, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const hasActiveFilters = Boolean(
    searchQuery || (!isPersonalMode && packageFilter !== 'All') || statusFilter !== 'All'
  );

  const clearFilters = () => {
    setSearchQuery('');
    setPackageFilter('All');
    setStatusFilter('All');
    setCurrentPage(1);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] sm:text-[30px] font-semibold text-[#111111] tracking-[-0.03em] leading-tight">
            {isPersonalMode ? 'Personal Cards' : 'Business Cards'}
          </h1>
          <p className="text-[13px] text-[#71717A] mt-0.5">
            {isPersonalMode
              ? 'Individual digital cards with one-tap contact saving'
              : 'Registered businesses, review links, and catalog packages'}
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => openAddOwnerModal(mode)}
          className="px-4 py-2 text-xs font-medium text-white bg-[#111111] hover:bg-[#222222] rounded-full transition-colors inline-flex items-center gap-1.5 cursor-pointer min-h-[40px] whitespace-nowrap shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{isPersonalMode ? 'Add Personal Card' : 'Add Business'}</span>
        </motion.button>
      </div>

      {/* Unified KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white ring-1 ring-black/[0.06] rounded-3xl overflow-hidden divide-y lg:divide-y-0 divide-x divide-black/[0.05]">
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#71717A]">Total</p>
          <p className="text-[28px] sm:text-[32px] font-semibold text-[#111111] tracking-[-0.03em] tabular-nums mt-2 leading-none">
            {scopedOwners.length}
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#71717A]">Active</p>
          <p className="text-[28px] sm:text-[32px] font-semibold text-emerald-700 tracking-[-0.03em] tabular-nums mt-2 leading-none">
            {activeCount}
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#71717A]">
            {isPersonalMode ? 'Cards Linked' : 'Package 2'}
          </p>
          <p className="text-[28px] sm:text-[32px] font-semibold text-[#111111] tracking-[-0.03em] tabular-nums mt-2 leading-none">
            {thirdKpiCount}
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#71717A]">Suspended</p>
          <p className="text-[28px] sm:text-[32px] font-semibold text-[#111111] tracking-[-0.03em] tabular-nums mt-2 leading-none">
            {suspendedCount}
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={
              isPersonalMode
                ? 'Search name, nickname, bio, or email...'
                : 'Search owner, email, or business...'
            }
            className="w-full pl-10 pr-4 py-2.5 text-[13px] rounded-2xl bg-white ring-1 ring-black/[0.06] text-[#111111] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-black/20 transition-all min-h-[42px]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isPersonalMode && (
            <select
              value={packageFilter}
              onChange={(e) => {
                setPackageFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3.5 py-2 text-xs font-medium rounded-2xl ring-1 ring-black/[0.06] bg-white text-[#111111] focus:outline-none focus:ring-black/20 min-h-[42px] flex-1 sm:flex-none cursor-pointer"
            >
              <option value="All">All Packages</option>
              <option value="Package 1">Package 1</option>
              <option value="Package 2">Package 2</option>
              <option value="Package 3">Package 3</option>
            </select>
          )}

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3.5 py-2 text-xs font-medium rounded-2xl ring-1 ring-black/[0.06] bg-white text-[#111111] focus:outline-none focus:ring-black/20 min-h-[42px] flex-1 sm:flex-none cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="px-3 py-2 text-xs font-medium text-[#71717A] hover:text-[#111111] cursor-pointer whitespace-nowrap transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Empty States */}
      {scopedOwners.length === 0 ? (
        <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl py-16 px-6 text-center">
          <div className="w-11 h-11 rounded-2xl bg-[#F4F4F5] mx-auto mb-3.5 flex items-center justify-center">
            {isPersonalMode ? (
              <User className="w-5 h-5 text-[#71717A]" strokeWidth={1.7} />
            ) : (
              <Store className="w-5 h-5 text-[#71717A]" strokeWidth={1.7} />
            )}
          </div>
          <p className="text-sm font-semibold text-[#111111]">
            {isPersonalMode ? 'No personal cards yet' : 'No business cards yet'}
          </p>
          <p className="text-xs text-[#71717A] mt-1">
            {isPersonalMode
              ? 'Register your first personal card holder to get started.'
              : 'Register your first business owner to get started.'}
          </p>
          <button
            type="button"
            onClick={() => openAddOwnerModal(mode)}
            className="mt-5 px-4 py-2 text-xs font-medium text-white bg-[#111111] hover:bg-[#222222] rounded-full transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isPersonalMode ? 'Add Personal Card' : 'Add Business'}</span>
          </button>
        </div>
      ) : filteredOwners.length === 0 ? (
        <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl py-12 px-6 text-center">
          <p className="text-sm font-medium text-[#111111]">
            {isPersonalMode ? 'No matching personal cards' : 'No matching businesses'}
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-3 px-3 py-1.5 text-xs font-medium text-[#111111] underline underline-offset-4 hover:opacity-75 cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block bg-white ring-1 ring-black/[0.06] rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-black/[0.05] text-[#A1A1AA] font-medium">
                  <tr>
                    <th
                      onClick={() => handleSort('businessName')}
                      className="px-5 py-3.5 cursor-pointer hover:text-[#111111] transition-colors"
                    >
                      <span className="inline-flex items-center gap-1">
                        <span>{isPersonalMode ? 'Person' : 'Business'}</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </span>
                    </th>
                    <th
                      onClick={() => handleSort(isPersonalMode ? 'email' : 'name')}
                      className="px-4 py-3.5 cursor-pointer hover:text-[#111111] transition-colors"
                    >
                      <span className="inline-flex items-center gap-1">
                        <span>{isPersonalMode ? 'Contact' : 'Owner'}</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </span>
                    </th>
                    <th
                      onClick={() => !isPersonalMode && handleSort('package')}
                      className={`px-4 py-3.5 ${
                        isPersonalMode ? '' : 'cursor-pointer hover:text-[#111111] transition-colors'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        <span>{isPersonalMode ? 'NFC Cards' : 'Package'}</span>
                        {!isPersonalMode && <ArrowUpDown className="w-3 h-3" />}
                      </span>
                    </th>
                    <th
                      onClick={() => handleSort('status')}
                      className="px-4 py-3.5 cursor-pointer hover:text-[#111111] transition-colors"
                    >
                      <span className="inline-flex items-center gap-1">
                        <span>Status</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </span>
                    </th>
                    <th
                      onClick={() => handleSort('signupDate')}
                      className="px-4 py-3.5 cursor-pointer hover:text-[#111111] transition-colors"
                    >
                      <span className="inline-flex items-center gap-1">
                        <span>Joined</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </span>
                    </th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05]">
                  {paginatedOwners.map((owner) => {
                    const displayTitle = isPersonalMode
                      ? owner.personalData?.fullName?.trim() || owner.businessName || owner.name
                      : owner.businessName;
                    const personalSubtitle = [
                      owner.personalData?.nickname?.trim()
                        ? owner.personalData.nickname.trim().startsWith('@')
                          ? owner.personalData.nickname.trim()
                          : `@${owner.personalData.nickname.trim()}`
                        : '',
                      owner.personalData?.headline?.trim() || owner.personalData?.jobTitle?.trim()
                    ]
                      .filter(Boolean)
                      .join(' · ');

                    const displayPhoto = isPersonalMode
                      ? owner.personalData?.photoUrl || owner.logoUrl
                      : owner.logoUrl;

                    return (
                      <tr key={owner.id} className="hover:bg-[#FAFAFA] transition-colors">
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => setSelectedOwner(owner)}
                            className="flex items-center gap-3 text-left cursor-pointer group"
                          >
                            <span
                              className={`w-8 h-8 ${
                                isPersonalMode ? 'rounded-full' : 'rounded-xl'
                              } bg-[#F4F4F5] ring-1 ring-black/[0.05] text-[#111111] font-semibold text-xs flex items-center justify-center overflow-hidden shrink-0`}
                            >
                              {displayPhoto ? (
                                <img
                                  src={displayPhoto}
                                  alt={displayTitle}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                displayTitle.charAt(0).toUpperCase()
                              )}
                            </span>
                            <span className="min-w-0">
                              <span className="font-semibold text-[#111111] group-hover:underline underline-offset-4 block truncate max-w-[210px]">
                                {displayTitle}
                              </span>
                              <span className="text-[11px] text-[#71717A] block truncate max-w-[210px]">
                                {isPersonalMode
                                  ? personalSubtitle || 'Personal Profile'
                                  : owner.category || 'Business'}
                              </span>
                            </span>
                          </button>
                        </td>

                        <td className="px-4 py-3.5">
                          {isPersonalMode ? (
                            <>
                              <span className="text-[#111111] font-mono text-[11px] block truncate max-w-[190px]">
                                {owner.email}
                              </span>
                              <span className="text-[11px] text-[#71717A] block truncate max-w-[190px]">
                                {owner.personalData?.phone ||
                                  owner.personalData?.location ||
                                  'No phone added'}
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="text-[#111111] font-medium block truncate max-w-[180px]">
                                {owner.name}
                              </span>
                              <span className="text-[11px] text-[#71717A] font-mono block truncate max-w-[180px]">
                                {owner.email}
                              </span>
                            </>
                          )}
                        </td>

                        <td className="px-4 py-3.5">
                          {isPersonalMode ? (
                            <span className="text-xs font-medium text-[#111111] tabular-nums">
                              {owner.assignedCardIds?.length || 0}{' '}
                              {(owner.assignedCardIds?.length || 0) === 1 ? 'card' : 'cards'}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setChangePackageOwner(owner)}
                              className="text-xs font-medium text-[#111111] bg-[#F4F4F5] hover:bg-[#E4E4E7] px-2.5 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap"
                              title="Change package"
                            >
                              {owner.package}
                            </button>
                          )}
                        </td>

                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                              owner.status === 'Active' ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                owner.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'
                              }`}
                            />
                            {owner.status === 'Active' ? 'Active' : 'Suspended'}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 font-mono tabular-nums text-[#71717A] text-[11px] whitespace-nowrap">
                          {owner.signupDate}
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedOwner(owner)}
                            className="px-3.5 py-1.5 text-xs font-medium text-[#111111] bg-[#F4F4F5] hover:bg-[#E4E4E7] rounded-full transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List */}
          <div className="lg:hidden space-y-2.5">
            {paginatedOwners.map((owner) => {
              const displayTitle = isPersonalMode
                ? owner.personalData?.fullName?.trim() || owner.businessName || owner.name
                : owner.businessName;
              const personalSubtitle = [
                owner.personalData?.nickname?.trim()
                  ? owner.personalData.nickname.trim().startsWith('@')
                    ? owner.personalData.nickname.trim()
                    : `@${owner.personalData.nickname.trim()}`
                  : '',
                owner.personalData?.headline?.trim() || owner.personalData?.jobTitle?.trim()
              ]
                .filter(Boolean)
                .join(' · ');

              const displayPhoto = isPersonalMode
                ? owner.personalData?.photoUrl || owner.logoUrl
                : owner.logoUrl;

              return (
                <div
                  key={owner.id}
                  className="bg-white ring-1 ring-black/[0.06] rounded-3xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-10 h-10 ${
                          isPersonalMode ? 'rounded-full' : 'rounded-xl'
                        } bg-[#F4F4F5] ring-1 ring-black/[0.05] text-[#111111] font-semibold text-xs flex items-center justify-center overflow-hidden shrink-0`}
                      >
                        {displayPhoto ? (
                          <img
                            src={displayPhoto}
                            alt={displayTitle}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          displayTitle.charAt(0).toUpperCase()
                        )}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-[#111111] text-sm truncate">
                          {displayTitle}
                        </h3>
                        <p className="text-xs text-[#71717A] truncate">
                          {isPersonalMode ? personalSubtitle || 'Personal Profile' : owner.name}
                        </p>
                        <p className="text-[11px] text-[#A1A1AA] font-mono truncate mt-0.5">
                          {owner.email}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium shrink-0 ${
                        owner.status === 'Active' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          owner.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                      />
                      {owner.status === 'Active' ? 'Active' : 'Suspended'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-black/[0.05] text-xs">
                    <span className="font-medium text-[#71717A] tabular-nums">
                      {isPersonalMode
                        ? `${owner.assignedCardIds?.length || 0} ${
                            (owner.assignedCardIds?.length || 0) === 1 ? 'card' : 'cards'
                          }`
                        : owner.package}
                    </span>
                    <span className="text-[11px] text-[#A1A1AA] font-mono tabular-nums">
                      {owner.signupDate}
                    </span>
                  </div>

                  {isPersonalMode ? (
                    <button
                      type="button"
                      onClick={() => setSelectedOwner(owner)}
                      className="w-full py-2 px-3 text-xs font-medium text-white bg-[#111111] hover:bg-[#222222] rounded-2xl min-h-[40px] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      Details
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedOwner(owner)}
                        className="py-2 px-3 text-xs font-medium text-white bg-[#111111] hover:bg-[#222222] rounded-2xl min-h-[40px] flex items-center justify-center cursor-pointer transition-colors"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => setChangePackageOwner(owner)}
                        className="py-2 px-3 text-xs font-medium text-[#111111] bg-[#F4F4F5] hover:bg-[#E4E4E7] rounded-2xl min-h-[40px] flex items-center justify-center cursor-pointer transition-colors"
                      >
                        Package
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-[#71717A] pt-1">
              <span className="tabular-nums">
                {(currentPage - 1) * pageSize + 1}–
                {Math.min(currentPage * pageSize, sortedOwners.length)} of {sortedOwners.length}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-full ring-1 ring-black/[0.08] bg-white text-[#111111] hover:bg-[#FAFAFA] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <span className="px-2.5 font-mono tabular-nums text-[#111111]">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-full ring-1 ring-black/[0.08] bg-white text-[#111111] hover:bg-[#FAFAFA] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
