import { useEffect, useState } from 'react';
import api from '../api/axios';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

import { BASE_URL } from '../config';
const empty = {
  hostel_id: '',
  room_number: '',
  floor: 1,
  room_type: 'Double',
  capacity: 2,
  occupied: 0,
  status: 'Vacant',
  room_image: ''
};

const getRoomStatus = (room) => {
  const occupied = Number(room.occupied || 0);
  const capacity = Number(room.capacity || 0);

  if (occupied <= 0) return 'Vacant';
  if (occupied >= capacity) return 'Full';
  return 'Partial';
};

const getStatusClass = (status) => {
  if (status === 'Full') {
    return 'bg-red-100 text-red-700';
  }

  if (status === 'Partial') {
    return 'bg-yellow-100 text-yellow-700';
  }

  return 'bg-green-100 text-green-700';
};

const getCapacityFromType = (type) => {
  if (type === 'Single') return 1;
  if (type === 'Double') return 2;
  if (type === 'Triple') return 3;
  return 1;
};

export default function RoomsPage() {
  const [list, setList] = useState([]);
  const [hostels, setH] = useState([]);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState(empty);

  const load = () => {
    api
      .get('/rooms.php')
      .then((r) => setList(r.data.data || []));
  };

  useEffect(() => {
    load();

    api
      .get('/hostels.php')
      .then((r) => setH(r.data.data || []));
  }, []);

  const uploadImage = async (file) => {
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/upload.php', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (res.data.success) {
        setF((prev) => ({
          ...prev,
          room_image: res.data.path
        }));

        toast.success('Image uploaded');
      } else {
        toast.error('Upload failed');
      }
    } catch (err) {
      toast.error('Upload failed');
    }
  };

  const submit = async (e) => {
    e.preventDefault();

    const finalStatus = getRoomStatus(f);

    const payload = {
      ...f,
      status: finalStatus
    };

    const url = f.id
      ? `/rooms.php?id=${f.id}`
      : '/rooms.php';

    const method = f.id ? 'put' : 'post';

    try {
      const res = await api[method](url, payload);

      if (res.data.success) {
        toast.success('Saved successfully');
        setOpen(false);
        setF(empty);
        load();
      } else {
        toast.error('Failed to save');
      }
    } catch {
      toast.error('Something went wrong');
    }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this room?')) return;

    try {
      await api.delete(`/rooms.php?id=${id}`);
      toast.success('Deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="space-y-4 fade-in">
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="text-2xl font-bold dark:text-white">
          Rooms
        </h1>

        <button
          className="btn-primary"
          onClick={() => {
            setF(empty);
            setOpen(true);
          }}
        >
          + Add Room
        </button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th>Image</th>
              <th>Hostel</th>
              <th>Room</th>
              <th>Floor</th>
              <th>Room Type</th>
              <th>Capacity</th>
              <th>Occupied</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {list.map((r) => {
              const status = getRoomStatus(r);

              return (
                <tr key={r.id}>
                  <td>
                    {r.room_image ? (
                      <img
                        src={`${BASE_URL}/${r.room_image}`}
                        alt="room"
                        className="w-20 h-16 object-cover rounded"
                      />
                    ) : (
                      <span className="text-slate-400">
                        No Image
                      </span>
                    )}
                  </td>

                  <td>{r.hostel_name}</td>
                  <td>{r.room_number}</td>
                  <td>{r.floor}</td>
                  <td>{r.room_type}</td>
                  <td>{r.capacity}</td>
                  <td>{Number(r.occupied || 0)}</td>

                  <td>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusClass(
                        status
                      )}`}
                    >
                      {status}
                    </span>
                  </td>

                  <td className="space-x-2">
                    <button
                      onClick={() => {
                        setF({
                          ...r,
                          occupied: Number(r.occupied || 0),
                          status
                        });
                        setOpen(true);
                      }}
                      className="text-blue-600"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => del(r.id)}
                      className="text-red-600"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}

            {list.length === 0 && (
              <tr>
                <td
                  colSpan="9"
                  className="text-center text-slate-500 py-4"
                >
                  No rooms found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={f.id ? 'Edit Room' : 'Add Room'}
      >
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block mb-1 font-medium">
              Select Hostel
            </label>

            <select
              className="input w-full"
              value={f.hostel_id}
              onChange={(e) =>
                setF({
                  ...f,
                  hostel_id: +e.target.value
                })
              }
              required
            >
              <option value="">Choose Hostel</option>

              {hostels.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Room Number
            </label>

            <input
              className="input w-full"
              placeholder="Enter Room Number"
              value={f.room_number}
              onChange={(e) =>
                setF({
                  ...f,
                  room_number: e.target.value
                })
              }
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Floor Number
            </label>

            <input
              type="number"
              className="input w-full"
              placeholder="Enter Floor Number"
              value={f.floor}
              onChange={(e) =>
                setF({
                  ...f,
                  floor: +e.target.value
                })
              }
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Room Type
            </label>

            <select
              className="input w-full"
              value={f.room_type}
              onChange={(e) => {
                const roomType = e.target.value;
                const capacity =
                  getCapacityFromType(roomType);

                setF({
                  ...f,
                  room_type: roomType,
                  capacity
                });
              }}
            >
              <option value="Single">Single</option>
              <option value="Double">Double</option>
              <option value="Triple">Triple</option>
            </select>
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Room Capacity
            </label>

            <input
              type="number"
              className="input w-full"
              placeholder="Enter Room Capacity"
              value={f.capacity}
              onChange={(e) =>
                setF({
                  ...f,
                  capacity: +e.target.value
                })
              }
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Occupied Beds
            </label>

            <input
              type="number"
              className="input w-full"
              value={f.occupied || 0}
              onChange={(e) =>
                setF({
                  ...f,
                  occupied: +e.target.value
                })
              }
              min="0"
              max={f.capacity}
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Current Status
            </label>

            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusClass(
                getRoomStatus(f)
              )}`}
            >
              {getRoomStatus(f)}
            </span>
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Upload Room Image
            </label>

            <input
              type="file"
              accept="image/*"
              className="input w-full"
              onChange={(e) =>
                uploadImage(e.target.files[0])
              }
            />
          </div>

          {f.room_image && (
            <img
              src={`${BASE_URL}/${f.room_image}`}
              alt="preview"
              className="w-full h-44 object-cover rounded-lg"
            />
          )}

          <button className="btn-primary w-full">
            Save Room
          </button>
        </form>
      </Modal>
    </div>
  );
}