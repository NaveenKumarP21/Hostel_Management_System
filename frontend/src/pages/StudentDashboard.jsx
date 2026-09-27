import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Profile from './Profile';
import toast from 'react-hot-toast';

import { BASE_URL } from '../config';
const imageUrl = (path, fallback) =>
  path ? `${BASE_URL}/${path}` : fallback;

const getImages = (images) => {
  if (!images) return [];
  return images
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
};

function ImagePreviewModal({ image, onClose }) {
  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative max-w-6xl w-full max-h-[90vh] bg-white rounded-xl p-3"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="absolute -top-3 -right-3 bg-white text-black rounded-full w-9 h-9 shadow font-bold"
          onClick={onClose}
        >
          ×
        </button>

        <img
          src={image}
          alt="Full Preview"
          className="w-full max-h-[85vh] object-contain rounded-lg"
        />
      </div>
    </div>
  );
}


function Overview() {
  const { user } = useAuth();

  const [student, setStudent] = useState(user || {});
  const [alloc, setAlloc] = useState(null);
  const [mates, setMates] = useState([]);
  const [apps, setApps] = useState([]);
  const [notices, setNotices] = useState([]);
  const [hostelImgIndex, setHostelImgIndex] = useState(0);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const st = await api.get(`/students.php?id=${user.id}`);
        if (st.data.data) setStudent(st.data.data);

        const a = await api.get(`/allocations.php?student_id=${user.id}`);
        setAlloc(a.data.data);
        setMates(a.data.roommates || []);

        const ap = await api.get(`/applications.php?student_id=${user.id}`);
        setApps(ap.data.data || []);

        const n = await api.get('/notices.php');
        setNotices(n.data.data || []);
      } catch (err) {
      }
    })();
  }, [user.id]);

  return (
    <div className="space-y-6 fade-in">
      <h1 className="text-3xl font-bold dark:text-white">
        Hi, {student.full_name || user.full_name} 👋
      </h1>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard title="Room" value={alloc ? alloc.room_number : '—'} />

        <StatCard
          title="Hostel"
          value={alloc ? alloc.hostel_name : '—'}
          color="bg-emerald-500"
        />

        <StatCard
          title="Applications"
          value={apps.length}
          color="bg-amber-500"
        />
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-4 dark:text-white">
          My Details
        </h2>

        <div className="flex flex-col md:flex-row gap-5">
          <img
            src={imageUrl(
              student.profile_photo,
              'https://via.placeholder.com/180?text=Profile'
            )}
            alt="Profile"
            className="w-36 h-36 rounded-xl object-cover border cursor-pointer hover:opacity-90"
            onClick={() =>
              setPreviewImage(
                imageUrl(
                  student.profile_photo,
                  'https://via.placeholder.com/180?text=Profile'
                )
              )
            }
          />

          <div className="grid sm:grid-cols-2 gap-3 flex-1 dark:text-slate-200">
            <p><b>Name:</b> {student.full_name}</p>
            <p><b>Email:</b> {student.email}</p>
            <p><b>Phone:</b> {student.phone}</p>
            <p><b>Gender:</b> {student.gender}</p>
            <p><b>College:</b> {student.college_name || '—'}</p>
            <p><b>Department:</b> {student.department}</p>
            <p><b>Semester:</b> {student.year_sem}</p>
            <p><b>Parent:</b> {student.parent_name}</p>
            <p><b>Parent Contact:</b> {student.parent_contact}</p>
            <p className="sm:col-span-2">
              <b>Address:</b> {student.address}
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-4 dark:text-white">
          Application Status
        </h2>

        {apps.length ? (
          <div className="space-y-3">
            {apps.slice(0, 1).map((a) => (
              <div
                key={a.id}
                className="bg-slate-100 dark:bg-slate-800 rounded-xl p-4"
              >
                <p className="dark:text-white">
                  <b>Status:</b>{' '}
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      a.status === 'Approved'
                        ? 'bg-emerald-100 text-emerald-700'
                        : a.status === 'Rejected'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {a.status}
                  </span>
                </p>

                <p className="dark:text-slate-200 mt-2">
                  <b>1st Preference:</b>{' '}
                  {a.preference_1 || a.hostel_preference || '—'}
                </p>

                <p className="dark:text-slate-200">
                  <b>2nd Preference:</b> {a.preference_2 || '—'}
                </p>

                <p className="dark:text-slate-200">
                  <b>3rd Preference:</b> {a.preference_3 || '—'}
                </p>

                <p className="dark:text-slate-200">
                  <b>Room Type:</b> {a.room_type_preference}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-500">
            You have not applied for hostel yet.
          </p>
        )}
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-4 dark:text-white">
          Allocated Room
        </h2>

        {alloc ? (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold mb-2 dark:text-white">
                  Hostel Image
                </h3>

                {(() => {
                  const imgs = getImages(alloc.hostel_image);
                  const current = imgs[hostelImgIndex] || '';

                  return (
                    <div className="relative w-full h-80 bg-slate-100 rounded-xl border overflow-hidden">
                      <img
                        src={
                          current
                            ? `${BASE_URL}/${current}`
                            : 'https://via.placeholder.com/700x300?text=No+Hostel+Image'
                        }
                        alt="Hostel"
                        className="w-full h-full object-cover cursor-pointer hover:opacity-90"
                        onClick={() =>
                          setPreviewImage(
                            current
                              ? `${BASE_URL}/${current}`
                              : 'https://via.placeholder.com/700x300?text=No+Hostel+Image'
                          )
                        }
                      />

                      {imgs.length > 1 && (
                        <>
                          <button
                            type="button"
                            className="absolute top-2 right-2 bg-white px-3 py-1 rounded shadow text-sm"
                            onClick={() =>
                              setHostelImgIndex(
                                (hostelImgIndex + 1) % imgs.length
                              )
                            }
                          >
                            Change
                          </button>

                          <span className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                            {hostelImgIndex + 1}/{imgs.length}
                          </span>
                        </>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div>
                <h3 className="font-semibold mb-2 dark:text-white">
                  Room Image
                </h3>

                <div className="w-full h-80 bg-slate-100 rounded-xl border overflow-hidden">
                  <img
                    src={imageUrl(
                      alloc.room_image,
                      'https://via.placeholder.com/700x300?text=No+Room+Image'
                    )}
                    alt="Room"
                    className="w-full h-full object-cover cursor-pointer hover:opacity-90"
                    onClick={() =>
                      setPreviewImage(
                        imageUrl(
                          alloc.room_image,
                          'https://via.placeholder.com/700x300?text=No+Room+Image'
                        )
                      )
                    }
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-5">
              <h3 className="font-bold text-lg mb-3 dark:text-white">
                Room Details
              </h3>

              <div className="space-y-2 dark:text-slate-200">
                <p><b>Hostel:</b> {alloc.hostel_name}</p>
                <p><b>Room Number:</b> {alloc.room_number}</p>
                <p><b>Floor:</b> {alloc.floor}</p>
                <p><b>Room Type:</b> {alloc.room_type}</p>
              </div>
            </div>

            <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-5">
              <h3 className="font-bold text-lg mb-3 dark:text-white">
                Roommates
              </h3>

              {mates.length ? (
                mates.map((m) => (
                  <div
                    key={m.id}
                    className="border-b border-slate-300 dark:border-slate-700 py-2"
                  >
                    <p className="font-medium dark:text-white">
                      {m.full_name}
                    </p>

                    <p className="text-sm text-slate-500">
                      {m.email || ''}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-slate-500">
                  No roommates yet
                </p>
              )}
            </div>
          </div>
        ) : (
          <p className="text-slate-500">
            No room allocated yet.
          </p>
        )}
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-4 dark:text-white">
          📢 Notices
        </h2>

        {notices.length ? (
          notices.slice(0, 5).map((n) => (
            <div
              key={n.id}
              className="border-t border-slate-200 dark:border-slate-700 py-3"
            >
              <h4 className="font-semibold dark:text-white">
                {n.title}
              </h4>

              <p className="text-sm text-slate-500">
                {n.message}
              </p>
            </div>
          ))
        ) : (
          <p className="text-slate-500">
            No notices available
          </p>
        )}
      </div>

      <ImagePreviewModal
        image={previewImage}
        onClose={() => setPreviewImage(null)}
      />
    </div>
  );
}

function Apply() {
  const { user } = useAuth();

  const [student, setStudent] = useState(user || {});
  const [hostels, setHostels] = useState([]);
  const [apps, setApps] = useState([]);
  const [hostelImgIndex, setHostelImgIndex] = useState({});
  const [previewImage, setPreviewImage] = useState(null);

  const [f, setF] = useState({
    preference_1: '',
    preference_2: '',
    preference_3: '',
    room_type_preference: 'Double',
    reason: ''
  });

  const load = async () => {
    try {
      const st = await api.get(`/students.php?id=${user.id}`);
      const currentStudent = st.data.data || user;
      setStudent(currentStudent);

      const h = await api.get('/hostels.php');

      const genderType =
        String(currentStudent.gender || '').toLowerCase() === 'male'
          ? 'boys'
          : 'girls';

      setHostels(
        (h.data.data || []).filter(
          (x) => String(x.type || '').toLowerCase() === genderType
        )
      );

      const ap = await api.get(`/applications.php?student_id=${user.id}`);
      setApps(ap.data.data || []);
    } catch (err) {
      toast.error('Failed to load application data');
    }
  };

  useEffect(() => {
    load();
  }, [user.id]);

  const submitted = apps.length > 0;

  const submit = async (e) => {
    e.preventDefault();

    if (submitted) {
      return toast.error('You already submitted application');
    }

    if (!f.preference_1 || !f.reason.trim()) {
      return toast.error('1st preference and reason are required');
    }

    const selected = [
      f.preference_1,
      f.preference_2,
      f.preference_3
    ].filter(Boolean);

    if (new Set(selected).size !== selected.length) {
      return toast.error('Please select different hostels');
    }

    try {
      const { data } = await api.post('/applications.php', {
        ...f,
        student_id: user.id
      });

      if (data.success) {
        toast.success('Application submitted');
        load();
      } else {
        toast.error(data.message || 'Failed');
      }
    } catch {
      toast.error('Failed');
    }
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="card">
        <h2 className="text-xl font-bold mb-3 dark:text-white">
          Available Hostels For You
        </h2>

        <p className="text-sm text-slate-500 mb-4">
          Gender: <b>{student.gender}</b>. Matching hostels only.
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {hostels.map((h) => {
            const imgs = getImages(h.hostel_image);
            const currentIndex = hostelImgIndex[h.id] || 0;
            const currentImage = imgs[currentIndex];

            return (
              <div
                key={h.id}
                className="border rounded-xl overflow-hidden dark:border-slate-700"
              >
                <div className="relative w-full h-56 bg-slate-100 overflow-hidden">
                  <img
                    src={
                      currentImage
                        ? `${BASE_URL}/${currentImage}`
                        : 'https://via.placeholder.com/500x250?text=Hostel'
                    }
                    alt={h.name}
                    className="w-full h-full object-cover cursor-pointer hover:opacity-90"
                    onClick={() =>
                      setPreviewImage(
                        currentImage
                          ? `${BASE_URL}/${currentImage}`
                          : 'https://via.placeholder.com/500x250?text=Hostel'
                      )
                    }
                  />

                  {imgs.length > 1 && (
                    <>
                      <button
                        type="button"
                        className="absolute top-2 right-2 bg-white px-3 py-1 rounded shadow text-sm"
                        onClick={() =>
                          setHostelImgIndex({
                            ...hostelImgIndex,
                            [h.id]:
                              (currentIndex + 1) % imgs.length
                          })
                        }
                      >
                        Change
                      </button>

                      <span className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                        {currentIndex + 1}/{imgs.length}
                      </span>
                    </>
                  )}
                </div>

                <div className="p-4 space-y-1 dark:text-slate-200">
                  <h3 className="font-bold dark:text-white">{h.name}</h3>
                  <p><b>Type:</b> {h.type}</p>
                  <p><b>Floors:</b> {h.total_floors}</p>
                  <p><b>Warden:</b> {h.warden_name}</p>
                  <p><b>Contact:</b> {h.warden_contact}</p>
                  <p><b>Address:</b> {h.address}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <form onSubmit={submit} className="card max-w-xl">
        <h2 className="text-xl font-bold mb-3 dark:text-white">
          Apply for Hostel
        </h2>

        {submitted && (
          <div className="bg-amber-50 border border-amber-200 text-amber-700 rounded-xl p-4 mb-4">
            You have already submitted one application. You cannot apply again.
          </div>
        )}

        <select
          className="input mb-3"
          value={f.preference_1}
          onChange={(e) =>
            setF({
              ...f,
              preference_1: e.target.value
            })
          }
          required
          disabled={submitted}
        >
          <option value="">1st Preference *</option>
          {hostels.map((h) => (
            <option key={h.id} value={h.name}>{h.name}</option>
          ))}
        </select>

        <select
          className="input mb-3"
          value={f.preference_2}
          onChange={(e) =>
            setF({
              ...f,
              preference_2: e.target.value
            })
          }
          disabled={submitted}
        >
          <option value="">2nd Preference Optional</option>
          {hostels.map((h) => (
            <option key={h.id} value={h.name}>{h.name}</option>
          ))}
        </select>

        <select
          className="input mb-3"
          value={f.preference_3}
          onChange={(e) =>
            setF({
              ...f,
              preference_3: e.target.value
            })
          }
          disabled={submitted}
        >
          <option value="">3rd Preference Optional</option>
          {hostels.map((h) => (
            <option key={h.id} value={h.name}>{h.name}</option>
          ))}
        </select>

        <select
          className="input mb-3"
          value={f.room_type_preference}
          onChange={(e) =>
            setF({
              ...f,
              room_type_preference: e.target.value
            })
          }
          disabled={submitted}
        >
          <option>Single</option>
          <option>Double</option>
          <option>Triple</option>
        </select>

        <textarea
          className="input mb-3"
          placeholder="Reason"
          value={f.reason}
          onChange={(e) =>
            setF({
              ...f,
              reason: e.target.value
            })
          }
          required
          disabled={submitted}
        />

        <button
          className="btn-primary w-full"
          disabled={submitted}
        >
          Submit Application
        </button>
      </form>

      <ImagePreviewModal
        image={previewImage}
        onClose={() => setPreviewImage(null)}
      />
    </div>
  );
}

function MyApplications() {
  const { user } = useAuth();
  const [apps, setApps] = useState([]);

  useEffect(() => {
    api
      .get(`/applications.php?student_id=${user.id}`)
      .then((r) => setApps(r.data.data || []));
  }, [user.id]);

  return (
    <div className="card fade-in overflow-x-auto">
      <h2 className="text-xl font-bold mb-3 dark:text-white">
        My Applications
      </h2>

      <table className="w-full">
        <thead>
          <tr>
            <th>Date</th>
            <th>1st Preference</th>
            <th>2nd Preference</th>
            <th>3rd Preference</th>
            <th>Room Type</th>
            <th>Reason</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {apps.map((a) => (
            <tr key={a.id}>
              <td>{a.applied_at}</td>
              <td>{a.preference_1 || a.hostel_preference || '—'}</td>
              <td>{a.preference_2 || '—'}</td>
              <td>{a.preference_3 || '—'}</td>
              <td>{a.room_type_preference}</td>
              <td>{a.reason}</td>
              <td>
                <span
                  className={`px-2 py-1 rounded-full text-xs ${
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
            </tr>
          ))}

          {apps.length === 0 && (
            <tr>
              <td colSpan="7" className="text-center text-slate-500 py-4">
                No applications submitted yet
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function StudentDashboard() {
  const items = [
    { to: '/student', label: 'Dashboard' },
    { to: '/student/apply', label: 'Apply' },
    { to: '/student/applications', label: 'My Applications' },
    { to: '/student/profile', label: 'Profile' }
  ];

  return (
    <div className="flex bg-slate-50 dark:bg-slate-900 min-h-screen">
      <Sidebar items={items} />

      <main className="flex-1 min-w-0 p-4 pt-20 md:p-6">
        <Routes>
          <Route index element={<Overview />} />
          <Route path="apply" element={<Apply />} />
          <Route path="applications" element={<MyApplications />} />
          <Route path="profile" element={<Profile />} />
        </Routes>
      </main>
    </div>
  );
}