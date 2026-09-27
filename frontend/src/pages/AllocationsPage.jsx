import { useEffect, useState } from 'react';
import api from '../api/axios';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

import { BASE_URL } from '../config';
const getImages = (images) => {
  if (!images) return [];

  return images
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
};

export default function AllocationsPage() {
  const [list, setList] = useState([]);
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [open, setOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [hostelImgIndex, setHostelImgIndex] = useState({});

  const [f, setF] = useState({
    student_id: '',
    room_id: ''
  });

  const load = async () => {
    try {
      const alloc = await api.get('/allocations.php');
      setList(alloc.data.data || []);

      const app = await api.get('/applications.php');

      const approvedStudents = (app.data.data || []).filter(
        (s) =>
          s.status === 'Approved' &&
          s.room_allocated !== 'Allocated'
      );

      setStudents(approvedStudents);

      const roomRes = await api.get('/rooms.php');
      setRooms(roomRes.data.data || []);
    } catch (err) {
      toast.error('Failed to load allocation data');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();

    try {
      const { data } = await api.post('/allocations.php', f);

      if (data.success) {
        toast.success('Room Allocated');

        setOpen(false);

        setF({
          student_id: '',
          room_id: ''
        });

        setSelectedStudent(null);
        load();
      } else {
        toast.error(data.message || 'Allocation failed');
      }
    } catch (err) {
      toast.error('Allocation failed');
    }
  };

  const del = async (id) => {
    if (!window.confirm('Remove allocation?')) return;

    try {
      await api.delete(`/allocations.php?id=${id}`);

      toast.success('Allocation removed');
      load();
    } catch (err) {
      toast.error('Failed to remove allocation');
    }
  };

  const filteredRooms = selectedStudent
    ? rooms.filter((r) => {
        const roomMatch =
          r.room_type?.toLowerCase().trim() ===
          selectedStudent.room_type_preference
            ?.toLowerCase()
            .trim();

        const studentGender =
          selectedStudent.gender?.toLowerCase().trim();

        const hostelType =
          r.hostel_type?.toLowerCase().trim();

        const hostelName =
          r.hostel_name?.toLowerCase().trim();

        const hostelMatch =
          (studentGender === 'male' &&
            (hostelType === 'boys' ||
              hostelName?.includes('boys'))) ||
          (studentGender === 'female' &&
            (hostelType === 'girls' ||
              hostelName?.includes('girls')));

        const available =
          Number(r.occupied) < Number(r.capacity) ||
          String(r.status || '').toLowerCase() !== 'full';

        return roomMatch && hostelMatch && available;
      })
    : [];

  const selectedRoom =
    f.room_id
      ? rooms.find((r) => Number(r.id) === Number(f.room_id))
      : null;

  return (
    <div className="space-y-4 fade-in">
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="text-2xl font-bold dark:text-white">
          Room Allocations
        </h1>

        <button
          className="btn-primary"
          onClick={() => setOpen(true)}
        >
          + Allocate Room
        </button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th>Student</th>
              <th>Email</th>
              <th>Gender</th>
              <th>Hostel</th>
              <th>Room</th>
              <th>Type</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <td>{a.full_name}</td>
                <td>{a.email || '—'}</td>
                <td>{a.gender || '—'}</td>
                <td>{a.hostel_name}</td>
                <td>{a.room_number}</td>
                <td>{a.room_type}</td>
                <td>{a.allocated_at}</td>
                <td>
                  <button
                    className="text-red-600"
                    onClick={() => del(a.id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}

            {list.length === 0 && (
              <tr>
                <td colSpan="8" className="text-center text-slate-500 py-4">
                  No allocations yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Allocate Room"
      >
        <form onSubmit={submit} className="space-y-4">
          <select
            className="input"
            required
            value={f.student_id}
            onChange={(e) => {
              const student = students.find(
                (s) =>
                  Number(s.student_id || s.id) ===
                  Number(e.target.value)
              );

              setSelectedStudent(student || null);

              setF({
                student_id: Number(e.target.value),
                room_id: ''
              });
            }}
          >
            <option value="">Select Student</option>

            {students.map((s) => (
              <option
                key={s.student_id || s.id}
                value={s.student_id || s.id}
              >
                {s.full_name} ({s.email || s.usn || 'No Email'}) -{' '}
                {s.gender} - Requested: {s.room_type_preference}
              </option>
            ))}
          </select>

          {selectedStudent && (
            <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl space-y-1">
              <p className="dark:text-white">
                <b>Gender:</b> {selectedStudent.gender}
              </p>

              <p className="dark:text-white">
                <b>Requested Room:</b>{' '}
                {selectedStudent.room_type_preference}
              </p>

              <p className="dark:text-white">
                <b>1st Preference:</b>{' '}
                {selectedStudent.preference_1 ||
                  selectedStudent.hostel_preference ||
                  '—'}
              </p>

              <p className="dark:text-white">
                <b>2nd Preference:</b>{' '}
                {selectedStudent.preference_2 || '—'}
              </p>

              <p className="dark:text-white">
                <b>3rd Preference:</b>{' '}
                {selectedStudent.preference_3 || '—'}
              </p>
            </div>
          )}

          <select
            className="input"
            required
            value={f.room_id}
            onChange={(e) =>
              setF({
                ...f,
                room_id: Number(e.target.value)
              })
            }
          >
            <option value="">Select Matching Room</option>

            {filteredRooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.hostel_name} - Room {r.room_number} -{' '}
                {r.room_type} ({r.occupied}/{r.capacity})
              </option>
            ))}
          </select>

          {selectedStudent && filteredRooms.length === 0 && (
            <p className="text-sm text-red-600">
              No matching available rooms found for this student.
            </p>
          )}

          {selectedRoom && (
            <div className="space-y-4">
              <div>
                <p className="font-semibold mb-2">
                  Hostel Image
                </p>

                {(() => {
                  const imgs = getImages(selectedRoom.hostel_image);
                  const currentIndex =
                    hostelImgIndex[selectedRoom.id] || 0;
                  const currentImage = imgs[currentIndex];

                  return (
                    <div className="relative w-full h-56 bg-slate-100 rounded-xl border overflow-hidden">
                      <img
                        src={
                          currentImage
                            ? `${BASE_URL}/${currentImage}`
                            : 'https://via.placeholder.com/700x300?text=No+Hostel+Image'
                        }
                        className="w-full h-full object-cover"
                        alt="Hostel"
                      />

                      {imgs.length > 1 && (
                        <>
                          <button
                            type="button"
                            className="absolute top-2 right-2 bg-white px-3 py-1 rounded shadow text-sm"
                            onClick={() =>
                              setHostelImgIndex({
                                ...hostelImgIndex,
                                [selectedRoom.id]:
                                  (currentIndex + 1) %
                                  imgs.length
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
                  );
                })()}
              </div>

              <div>
                <p className="font-semibold mb-2">
                  Room Image
                </p>

                <div className="relative w-full h-56 bg-slate-100 rounded-xl border overflow-hidden">
                  <img
                    src={
                      selectedRoom.room_image
                        ? `${BASE_URL}/${selectedRoom.room_image}`
                        : 'https://via.placeholder.com/700x300?text=No+Room+Image'
                    }
                    className="w-full h-full object-cover"
                    alt="Room"
                  />
                </div>
              </div>
            </div>
          )}

          <button className="btn-primary w-full">
            Allocate Room
          </button>
        </form>
      </Modal>
    </div>
  );
}