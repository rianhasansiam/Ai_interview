import React, { useEffect, useState } from 'react';
import { useAuth } from '../components/AuthContext';
import { API_BASE_URL } from '../config';
import { Trash2, Eye, Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';

const AdminPanel = () => {
  const { userRole } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState('');

  // Edit user modal state
  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [editLoading, setEditLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const USERS_PER_PAGE = 10;

  const fetchUsers = async (pageNum = page, searchTerm = search) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page: pageNum, limit: USERS_PER_PAGE, search: searchTerm });
      const res = await fetch(`${API_BASE_URL}/admin/users?${params.toString()}`, {
        headers: { 'X-Session-Code': sessionStorage.getItem('sessionCode') },
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch users');
      setUsers(data.users);
      setTotal(data.total);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  
  useEffect(() => {
    if (userRole === 'admin') fetchUsers(page, search);
    // eslint-disable-next-line
  }, [userRole, page, search]);

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    setDeleting(userId);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { 'X-Session-Code': sessionStorage.getItem('sessionCode') },
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete user');
      setUsers(users.filter(u => u._id !== userId));
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(null);
    }
  };

  const handleShowDetails = async (userId) => {
    setShowDetails(true);
    setSelectedUser(null);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
        headers: { 'X-Session-Code': sessionStorage.getItem('sessionCode') },
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch user details');
      setSelectedUser(data.user);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (user) => {
    setEditUser(user);
    setEditForm({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      email: user.email || '',
      phone_number: user.phone_number || '',
      address: user.address || '',
      user_role: user.user_role || '',
      is_active: user.is_active,
      is_email_verified: user.is_email_verified,
    });
  };

  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${editUser._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-Code': sessionStorage.getItem('sessionCode'),
        },
        credentials: 'include',
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update user');
      setUsers(users.map(u => u._id === data.user._id ? data.user : u));
      setEditUser(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setEditLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };
  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  // Download all users as Excel
  const handleDownloadExcel = async () => {
    try {
      // Fetch all users (no pagination, no search)
      const res = await fetch(`${API_BASE_URL}/admin/users?page=1&limit=10000`, {
        headers: { 'X-Session-Code': sessionStorage.getItem('sessionCode') },
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch users');
      const usersData = data.users.map(u => ({
        Name: `${u.first_name} ${u.last_name}`,
        Email: u.email,
        Role: u.user_role,
        Phone: u.phone_number,
        Address: u.address,
        UserID: u.userId,
        ReferralCode: u.referralCode,
        Credits: u.credit,
        Active: u.is_active ? 'Yes' : 'No',
        EmailVerified: u.is_email_verified ? 'Yes' : 'No',
      }));
      const ws = XLSX.utils.json_to_sheet(usersData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Users');
      XLSX.writeFile(wb, 'users.xlsx');
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Download Failed',
        text: 'Failed to download users: ' + err.message,
        confirmButtonColor: '#3b82f6'
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto bg-white/90 rounded-3xl shadow-2xl p-6 md:p-10 border border-blue-100">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
          <button
            onClick={handleDownloadExcel}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-xl font-bold shadow transition"
          >
            Download in Excel Sheet
          </button>
        </div>
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-8 flex flex-col sm:flex-row gap-2 sm:gap-4 items-center justify-between">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            className="border-2 border-blue-200 rounded-xl flex-1 px-4 py-2 w-full sm:w-80 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50/60 text-gray-800 placeholder-gray-400 shadow-sm"
          />
          <button type="submit" className="bg-gradient-to-r from-blue-600 to-blue-400 text-white px-8 py-2 rounded-xl font-semibold shadow hover:from-blue-700 hover:to-blue-500 transition">Search</button>
          {search && (
            <button
              type="button"
              onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }}
              className="bg-gray-200 text-gray-700 px-6 py-2 rounded-xl font-semibold shadow hover:bg-gray-300 transition ml-2"
            >
              Show All
            </button>
          )}
        </form>
        <h1 className="text-2xl md:text-3xl font-extrabold mb-8 text-blue-900 tracking-tight text-center">Admin Panel - User Management</h1>
        {error && <div className="text-red-500 mb-4 text-center font-semibold">{error}</div>}
        {loading ? (
          <div className="flex items-center justify-center py-16"><Loader2 className="animate-spin h-10 w-10 text-blue-500" /></div>
        ) : users.length === 0 ? (
          <div className="text-center text-gray-500 py-16 text-lg">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-y-2">
              <thead>
                <tr className="bg-blue-100/80">
                  <th className="px-4 py-3 text-left rounded-tl-2xl font-bold text-blue-900">Name</th>
                  <th className="px-4 py-3 text-left font-bold text-blue-900">Email</th>
                  <th className="px-4 py-3 text-left font-bold text-blue-900">Role</th>
                  <th className="px-4 py-3 text-left rounded-tr-2xl font-bold text-blue-900">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, idx) => (
                  <tr key={u._id} className={`transition-all ${idx % 2 === 0 ? 'bg-white/80' : 'bg-blue-50/60'} hover:shadow-lg hover:scale-[1.01] rounded-2xl`} style={{ borderRadius: 16 }}>
                    <td className="px-4 py-3 rounded-l-2xl font-semibold text-gray-800 whitespace-nowrap">{u.first_name} {u.last_name}</td>
                    <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{u.email}</td>
                    <td className="px-4 py-3 capitalize text-blue-700 font-semibold whitespace-nowrap">{u.user_role}</td>
                    <td className="px-4 py-3 flex gap-2 rounded-r-2xl">
                      <button onClick={() => handleShowDetails(u._id)} className="p-2 rounded-lg hover:bg-blue-200 transition shadow-sm" title="View Details">
                        <Eye className="h-5 w-5 text-blue-600" />
                      </button>
                      <button onClick={() => handleEdit(u)} className="p-2 rounded-lg hover:bg-yellow-100 transition shadow-sm" title="Edit User">
                        <svg className="h-5 w-5 text-yellow-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13l6.586-6.586a2 2 0 112.828 2.828L11.828 15.828a4 4 0 01-1.414.828l-4.243 1.414 1.414-4.243a4 4 0 01.828-1.414z" /></svg>
                      </button>
                      {u.user_role !== 'admin' && (
                        <button onClick={() => handleDelete(u._id)} disabled={deleting === u._id} className="p-2 rounded-lg hover:bg-red-100 transition shadow-sm" title="Delete User">
                          {deleting === u._id ? <Loader2 className="animate-spin h-5 w-5 text-red-600" /> : <Trash2 className="h-5 w-5 text-red-600" />}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* Pagination Controls */}
        {total > USERS_PER_PAGE && (
          <div className="flex justify-center mt-8 gap-2 flex-wrap">
            {Array.from({ length: Math.ceil(total / USERS_PER_PAGE) }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => handlePageChange(p)}
                className={`px-4 py-2 rounded-xl font-bold shadow-sm border-2 transition-all duration-150 ${p === page ? 'bg-blue-600 text-white border-blue-600 scale-105' : 'bg-white text-blue-700 border-blue-200 hover:bg-blue-100 hover:border-blue-400'}`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
        {/* User Details Modal */}
        {showDetails && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
            <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md relative">
              <button onClick={() => setShowDetails(false)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500 text-xl">&times;</button>
              <h2 className="text-xl font-bold mb-4 text-blue-800">User Details</h2>
              <div className="space-y-2">
                <div><span className="font-semibold">Name:</span> {selectedUser.first_name} {selectedUser.last_name}</div>
                <div><span className="font-semibold">Email:</span> {selectedUser.email}</div>
                <div><span className="font-semibold">Role:</span> {selectedUser.user_role}</div>
                <div><span className="font-semibold">Phone:</span> {selectedUser.phone_number || 'N/A'}</div>
                <div><span className="font-semibold">Address:</span> {selectedUser.address || 'N/A'}</div>
                <div><span className="font-semibold">User ID:</span> {selectedUser.userId}</div>
                <div><span className="font-semibold">Referral Code:</span> {selectedUser.referralCode}</div>
                <div><span className="font-semibold">Credits:</span> {selectedUser.credit}</div>
                <div><span className="font-semibold">Active:</span> {selectedUser.is_active ? 'Yes' : 'No'}</div>
                <div><span className="font-semibold">Email Verified:</span> {selectedUser.is_email_verified ? 'Yes' : 'No'}</div>
              </div>
            </div>
          </div>
        )}
      {/* Edit User Modal */}
      {editUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <form onSubmit={handleEditSubmit} className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md relative">
            <button type="button" onClick={() => setEditUser(null)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500 text-xl">&times;</button>
            <h2 className="text-xl font-bold mb-4 text-yellow-800">Edit User</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold mb-1">First Name</label>
                <input name="first_name" value={editForm.first_name} onChange={handleEditChange} className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Last Name</label>
                <input name="last_name" value={editForm.last_name} onChange={handleEditChange} className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Email</label>
                <input name="email" value={editForm.email} onChange={handleEditChange} className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Phone</label>
                <input name="phone_number" value={editForm.phone_number} onChange={handleEditChange} className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Address</label>
                <input name="address" value={editForm.address} onChange={handleEditChange} className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Role</label>
                <select name="user_role" value={editForm.user_role} onChange={handleEditChange} className="w-full border rounded px-3 py-2">
                  <option value="applicant">Applicant</option>
                  <option value="mentor">Mentor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="is_active" checked={editForm.is_active} onChange={handleEditChange} /> Active
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="is_email_verified" checked={editForm.is_email_verified} onChange={handleEditChange} /> Email Verified
                </label>
              </div>
            </div>
            <button type="submit" disabled={editLoading} className="mt-6 w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 rounded transition">
              {editLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}
      </div>
    </div>
  );
};

export default AdminPanel; 