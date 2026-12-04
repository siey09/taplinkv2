import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { BusinessOwner, PackageType, AccountStatus } from '../types';
import {
  Search,
  Filter,
  ArrowUpDown,
  Layers,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Info,
  Calendar,
  Mail,
  Building2,
  Eye,
  ChevronDown,
  MoreHorizontal,
  Plus,
  Users
} from 'lucide-react';

type SortField = 'name' | 'email' | 'businessName' | 'package' | 'status' | 'signupDate';
type SortOrder = 'asc' | 'desc';

export const BusinessOwnersView: React.FC = () => {
  const {
    businessOwners,
    setSelectedOwner,
    setChangePackageOwner,
    setIsAddOwnerModalOpen
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [packageFilter, setPackageFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortField, setSortField] = useState<SortField>('signupDate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [activeActionMenuId, setActiveActionMenuId] = useState<string | null>(null);
  const pageSize = 5;

  // Dismiss action menu on click outside
  useEffect(() => {
    const handleClickOutside = () => setActiveActionMenuId(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  // Filtering
  const filteredOwners = useMemo(() => {
    return businessOwners.filter((owner) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        owner.name.toLowerCase().includes(q) ||
        owner.email.toLowerCase().includes(q) ||
        owner.businessName.toLowerCase().includes(q) ||
        owner.category.toLowerCase().includes(q);

      const matchesPackage =
        packageFilter === 'All' || owner.package === packageFilter;

      const matchesStatus =
        statusFilter === 'All' || owner.status === statusFilter;

      return matchesSearch && matchesPackage && matchesStatus;
    });
  }, [businessOwners, searchQuery, packageFilter, statusFilter]);

  // Sorting
  const sortedOwners = useMemo(() => {
    return [...filteredOwners].sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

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

  const clearFilters = () => {
    setSearchQuery('');
    setPackageFilter('All');
    setStatusFilter('All');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* 1. Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Business Owners Directory
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            View and manage registered businesses and their assigned packages.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOwnerModalOpen(true)}
          className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer min-h-[40px] shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Business Owner</span>
        </button>
      </div>

      {/* 2. Search & Filter Bar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by name, email, or business..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[40px]"
            />
          </div>

          {/* Package Filter */}
          <div className="flex items-center gap-2">
            <select
              value={packageFilter}
              onChange={(e) => {
                setPackageFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[40px] flex-1 sm:flex-none font-mono"
            >
              <option value="All">All Packages</option>
              <option value="Package 1">Package 1</option>
              <option value="Package 2">Package 2</option>
              <option value="Package 3">Package 3</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[40px] flex-1 sm:flex-none font-mono"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>

        {/* Filter results info */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
          <span>
            {filteredOwners.length} of {businessOwners.length} total businesses found
          </span>
          {(searchQuery || packageFilter !== 'All' || statusFilter !== 'All') && (
            <button
              onClick={clearFilters}
              className="text-teal-700 hover:text-teal-800 font-medium underline cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* 3. Empty State when no owners exist */}
      {businessOwners.length === 0 ? (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-10 text-center shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-200 text-teal-600 mx-auto flex items-center justify-center mb-3">
            <Users className="w-7 h-7" />
          </div>
          <h2 className="text-base font-bold text-slate-900">
            No Business Owners Registered
          </h2>
          <p className="text-xs text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
            The list will appear once a new business is registered on the platform.
          </p>
          <button
            type="button"
            onClick={() => setIsAddOwnerModalOpen(true)}
            className="mt-4 px-4 py-2.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-xl transition-colors inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Register First Business</span>
          </button>
        </div>
      ) : filteredOwners.length === 0 ? (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-8 text-center shadow-xs">
          <p className="text-sm font-semibold text-slate-800">No matching results</p>
          <p className="text-xs text-slate-500 mt-1">
            Try changing your search term or clearing the filter.
          </p>
          <button
            onClick={clearFilters}
            className="mt-3 px-3 py-1.5 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 rounded-lg cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          {/* 4. Desktop View: Compact Table (lg screens) */}
          <div className="hidden lg:block bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs table-fixed">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th
                      onClick={() => handleSort('name')}
                      className="w-[18%] px-4 py-3 cursor-pointer hover:bg-slate-100/60 transition-colors"
                    >
                      <div className="flex items-center gap-1">
                        <span>Name</span>
                        <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('email')}
                      className="w-[20%] px-4 py-3 cursor-pointer hover:bg-slate-100/60 transition-colors"
                    >
                      <div className="flex items-center gap-1">
                        <span>Email</span>
                        <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('businessName')}
                      className="w-[22%] px-4 py-3 cursor-pointer hover:bg-slate-100/60 transition-colors"
                    >
                      <div className="flex items-center gap-1">
                        <span>Business Name</span>
                        <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('package')}
                      className="w-[13%] px-3 py-3 cursor-pointer hover:bg-slate-100/60 transition-colors"
                    >
                      <div className="flex items-center gap-1">
                        <span>Package</span>
                        <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('status')}
                      className="w-[11%] px-3 py-3 cursor-pointer hover:bg-slate-100/60 transition-colors"
                    >
                      <div className="flex items-center gap-1">
                        <span>Status</span>
                        <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('signupDate')}
                      className="w-[16%] px-3 py-3 cursor-pointer hover:bg-slate-100/60 transition-colors"
                    >
                      <div className="flex items-center gap-1">
                        <span>Sign-up Date</span>
                        <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedOwners.map((owner) => {
                    const isPackage1 = owner.package === 'Package 1';
                    return (
                      <tr key={owner.id} className="hover:bg-slate-50/70 transition-colors">
                        {/* 1. Name */}
                        <td className="px-4 py-3 truncate">
                          <button
                            type="button"
                            onClick={() => setSelectedOwner(owner)}
                            className="font-semibold text-slate-900 hover:text-teal-700 text-left cursor-pointer truncate max-w-full block"
                          >
                            {owner.name}
                          </button>
                        </td>

                        {/* 2. Email */}
                        <td className="px-4 py-3 truncate font-mono text-[11px] text-slate-600">
                          {owner.email}
                        </td>

                        {/* 3. Business Name */}
                        <td className="px-4 py-3 truncate">
                          <span className="font-semibold text-slate-900 block truncate">
                            {owner.businessName}
                          </span>
                          <span className="text-[10px] text-slate-500 block truncate">
                            {owner.category}
                          </span>
                        </td>

                        {/* 4. Package */}
                        <td className="px-3 py-3">
                          <button
                            type="button"
                            onClick={() => setChangePackageOwner(owner)}
                            className={`px-2 py-0.5 rounded text-[11px] font-mono font-medium transition-colors cursor-pointer ${
                              isPackage1
                                ? 'bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100'
                                : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'
                            }`}
                            title="Click to change package"
                          >
                            {owner.package}
                          </button>
                        </td>

                        {/* 5. Status */}
                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              owner.status === 'Active'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                owner.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'
                              }`}
                            />
                            <span>{owner.status === 'Active' ? 'Active' : 'Suspended'}</span>
                          </span>
                        </td>

                        {/* 6. Sign-up Date & Actions */}
                        <td className="px-3 py-3 text-right">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono tabular-nums text-slate-600 text-[11px]">
                              {owner.signupDate}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setSelectedOwner(owner)}
                                className="px-2 py-1 text-[11px] font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer"
                              >
                                Details
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 5. Mobile & Tablet Card List (< lg screens) */}
          <div className="lg:hidden space-y-3">
            {paginatedOwners.map((owner) => (
              <div
                key={owner.id}
                className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{owner.businessName}</h3>
                    <p className="text-xs text-slate-500">{owner.name}</p>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5">{owner.email}</p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                      owner.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    <span>{owner.status === 'Active' ? 'Active' : 'Suspended'}</span>
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="font-mono px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200 text-[11px]">
                    {owner.package}
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                    Registered: {owner.signupDate}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedOwner(owner)}
                    className="py-2 px-3 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl min-h-[40px] flex items-center justify-center cursor-pointer"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    onClick={() => setChangePackageOwner(owner)}
                    className="py-2 px-3 text-xs font-semibold text-teal-900 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl min-h-[40px] flex items-center justify-center cursor-pointer"
                  >
                    Change Package
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* 6. Pagination Bar */}
          <div className="px-4 py-3 bg-white border border-slate-200/90 rounded-2xl shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <div>
              Showing{' '}
              <strong className="text-slate-900 tabular-nums">
                {(currentPage - 1) * pageSize + 1}
              </strong>{' '}
              to{' '}
              <strong className="text-slate-900 tabular-nums">
                {Math.min(currentPage * pageSize, sortedOwners.length)}
              </strong>{' '}
              of <strong className="text-slate-900 tabular-nums">{sortedOwners.length}</strong> businesses
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="px-2 font-mono tabular-nums">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
