import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

import { BASE_URL } from '../config';
const imageUrl = (path) =>
  path
    ? `${BASE_URL}/${path}`
    : 'https://via.placeholder.com/80?text=Photo';

export default function ApplicationsPage() {
  const [list, setList] = useState([]);

  const load = () => {
    api
      .get('/applications.php')
      .then((r) => setList(r.data.data || []));
  };

  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id, status) => {
    try {
      await api.put(`/applications.php?id=${id}`, { status });
      toast.success(`Application ${status}`);
      load();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="space-y-4 fade-in">
      <h1 className="text-2xl font-bold dark:text-white">
        Applications
      </h1>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th>Photo</th>
              <th>Student</th>
              <th>Email</th>
              <th>Gender</th>
              <th>College</th>
              <th>Dept/Sem</th>
              <th>1st Pref</th>
              <th>2nd Pref</th>
              <th>3rd Pref</th>
              <th>Room Type</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Room Allocation</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <td>
                  <img
                    src={imageUrl(a.profile_photo)}
                    alt="Student"
                    className="w-14 h-14 object-cover rounded-lg border"
                  />
                </td>
                <td>{a.full_name}</td>
                <td>{a.email}</td>
                <td>{a.gender}</td>
                <td>{a.college_name || '—'}</td>
                <td>{a.department} / {a.year_sem}</td>
                <td>{a.preference_1 || a.hostel_preference}</td>
                <td>{a.preference_2 || '—'}</td>
                <td>{a.preference_3 || '—'}</td>
                <td>{a.room_type_preference}</td>
                <td>{a.reason}</td>
                <td>
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      a.status === 'Approved'
                        ? 'bg-emerald-100 text-emerald-700'
                        : a.status === 'Rejected'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {a.status}
                  </span>
                </td>
                <td>
                  {a.room_allocated === 'Allocated' ? (
                    <span className="text-emerald-600 font-medium">✅ Allocated</span>
                  ) : (
                    <span className="text-rose-600 font-medium">❌ Not Allocated</span>
                  )}
                </td>
                <td className="space-x-2 whitespace-nowrap">
                  <button
                    onClick={() => setStatus(a.id, 'Approved')}
                    className="text-emerald-600 hover:underline"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => setStatus(a.id, 'Rejected')}
                    className="text-rose-600 hover:underline"
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
