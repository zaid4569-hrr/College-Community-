import { useState } from 'react';
import { BadgeCheck, Pencil, ShieldAlert, Trash2, UserPlus, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { communityMemberSchema } from '../../lib/security';
import { dbService } from '../../services/db';
import type { CommunityMember, MemberGroup } from '../../types';

const GROUPS: MemberGroup[] = [
  'Faculty Coordinator',
  'Core Committee Lead',
  'Verified Community Member',
];

export function MemberManagerTab() {
  const { users, communityMembers, csrfToken, refreshAll } = useApp();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [yearAndBranch, setYearAndBranch] = useState('3rd Year CSE');
  const [roleTitle, setRoleTitle] = useState('');
  const [group, setGroup] = useState<MemberGroup>('Core Committee Lead');
  const [domain, setDomain] = useState('Full-Stack Web');
  const [isVerifiedTitan, setIsVerifiedTitan] = useState(true);
  const [avatarUrl, setAvatarUrl] = useState(
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80'
  );
  const [githubUrl, setGithubUrl] = useState('https://github.com');
  const [linkedinUrl, setLinkedinUrl] = useState('https://linkedin.com');
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setFullName('');
    setRoleTitle('');
    setBio('');
    setError('');
  };

  const startEdit = (m: CommunityMember) => {
    setEditingId(m.id);
    setFullName(m.fullName);
    setYearAndBranch(m.yearAndBranch);
    setRoleTitle(m.roleTitle);
    setGroup(m.group);
    setDomain(m.domain);
    setIsVerifiedTitan(m.isVerifiedTitan);
    setAvatarUrl(m.avatarUrl);
    setGithubUrl(m.githubUrl || '');
    setLinkedinUrl(m.linkedinUrl || '');
    setBio(m.bio);
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const parsed = communityMemberSchema.safeParse({
      fullName,
      yearAndBranch,
      roleTitle,
      group,
      domain,
      isVerifiedTitan,
      avatarUrl,
      githubUrl,
      linkedinUrl,
      bio,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Invalid member details');
      return;
    }

    dbService.saveCommunityMember(
      {
        id: editingId || undefined,
        ...parsed.data,
      },
      csrfToken
    );

    refreshAll();
    setSuccessMsg(editingId ? 'Community member updated.' : 'Community member added!');
    resetForm();
  };

  const toggleVerified = (m: CommunityMember) => {
    dbService.saveCommunityMember(
      {
        ...m,
        isVerifiedTitan: !m.isVerifiedTitan,
      },
      csrfToken
    );
    refreshAll();
  };

  return (
    <div className="space-y-8">
      {/* Add / Edit Community Member */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0F172A]">
            <UserPlus className="h-5 w-5 text-[#7C3AED]" />
            {editingId ? 'Edit Community Member' : 'Add Core Lead or Community Member'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
          >
            <ShieldAlert className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
        {successMsg && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Rohan Kulkarni"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Year &amp; Branch
            </label>
            <input
              type="text"
              required
              value={yearAndBranch}
              onChange={(e) => setYearAndBranch(e.target.value)}
              placeholder="e.g. 2nd Year CSE"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Role / Title
            </label>
            <input
              type="text"
              required
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="e.g. Web Lead, AI Mentor"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Directory Group
            </label>
            <select
              value={group}
              onChange={(e) => setGroup(e.target.value as MemberGroup)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium focus:border-[#7C3AED] focus:outline-none"
            >
              {GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Domain Badge
            </label>
            <input
              type="text"
              required
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="e.g. Cloud & DevOps"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Avatar URL
            </label>
            <input
              type="url"
              required
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              GitHub URL (optional)
            </label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              LinkedIn URL (optional)
            </label>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={isVerifiedTitan}
                onChange={(e) => setIsVerifiedTitan(e.target.checked)}
                className="h-4 w-4 accent-[#0F172A]"
              />
              Verified Titan Badge
            </label>
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Short Bio
            </label>
            <input
              type="text"
              required
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="1-sentence intro about their work at SRPCE..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex justify-end">
            <button
              type="submit"
              className="rounded-full bg-[#0F172A] px-6 py-2.5 text-sm font-bold text-[#A3E635] hover:bg-slate-800"
            >
              {editingId ? 'Save Member Changes' : 'Add to Directory'}
            </button>
          </div>
        </form>
      </div>

      {/* Community Directory Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="text-lg font-extrabold text-[#0F172A]">
          Community Directory ({communityMembers.length})
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 pr-4">Member</th>
                <th className="py-3 pr-4">Group &amp; Role</th>
                <th className="py-3 pr-4">Verified Titan</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {communityMembers.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={m.avatarUrl}
                        alt={m.fullName}
                        className="h-9 w-9 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <p className="font-bold text-[#0F172A]">{m.fullName}</p>
                        <p className="text-xs text-slate-500">{m.yearAndBranch}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-xs">
                    <p className="font-semibold text-[#7C3AED]">{m.roleTitle}</p>
                    <p className="text-slate-500">{m.group}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <button
                      type="button"
                      onClick={() => toggleVerified(m)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
                        m.isVerifiedTitan
                          ? 'bg-[#A3E635]/35 text-[#0F172A]'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      <BadgeCheck className="h-3.5 w-3.5" />
                      {m.isVerifiedTitan ? 'Verified' : 'Standard'}
                    </button>
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(m)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          dbService.deleteCommunityMember(m.id, csrfToken);
                          refreshAll();
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Registered Portal Users */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="text-lg font-extrabold text-[#0F172A]">
          Registered Portal Users ({users.length})
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 pr-4">Name &amp; Email</th>
                <th className="py-3 pr-4">Titan ID</th>
                <th className="py-3 pr-4">Branch &amp; Year</th>
                <th className="py-3 pr-4">Tier</th>
                <th className="py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4">
                    <p className="font-bold text-[#0F172A]">{u.fullName}</p>
                    <p className="text-slate-500">{u.email}</p>
                  </td>
                  <td className="py-3 pr-4 font-mono font-semibold text-[#7C3AED]">
                    {u.titanId}
                  </td>
                  <td className="py-3 pr-4 text-slate-600">
                    {u.year} · {u.branch}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold uppercase ${
                        u.membershipTier === 'pro'
                          ? 'bg-[#A3E635] text-[#0F172A]'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {u.membershipTier}
                    </span>
                  </td>
                  <td className="py-3 font-bold uppercase text-slate-700">{u.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
