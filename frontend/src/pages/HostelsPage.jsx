import { useEffect, useState } from 'react';
import api from '../api/axios';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

import { BASE_URL } from '../config';
const empty = {
  name: '',
  type: 'Boys',
  total_floors: 1,
  warden_name: '',
  warden_contact: '',
  address: '',
  hostel_image: ''
};

const getImages = (images) => {
  if (!images) return [];
  return images
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
};

export default function HostelsPage() {
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState(empty);
  const [images, setImages] = useState([]);
  const [imgIndex, setImgIndex] = useState({});

  const load = () => {
    api.get('/hostels.php')
      .then((r) => setList(r.data.data || []));
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();

    let oldImages = getImages(f.hostel_image);
    let newImages = [];

    if (images.length > 0) {
      for (const img of images) {
        const fd = new FormData();
        fd.append('image', img);

        const upload = await api.post(
          '/upload_image.php',
          fd,
          {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          }
        );

        if (upload.data.success) {
          newImages.push(upload.data.path);
        }
      }
    }

    const imagePath = [...oldImages, ...newImages].join(',');

    const payload = {
      ...f,
      hostel_image: imagePath
    };

    const url = f.id
      ? `/hostels.php?id=${f.id}`
      : '/hostels.php';

    const method = f.id ? 'put' : 'post';

    const { data } = await api[method](url, payload);

    if (data.success) {
      toast.success('Saved');
      setOpen(false);
      setF(empty);
      setImages([]);
      load();
    } else {
      toast.error('Failed');
    }
  };

  const del = async (id) => {
    if (!window.confirm('Delete?')) return;

    await api.delete(`/hostels.php?id=${id}`);
    toast.success('Deleted');
    load();
  };

  const removeAllImages = () => {
    setF({
      ...f,
      hostel_image: ''
    });
    setImages([]);
  };

  return (
    <div className="space-y-4 fade-in">

      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="text-2xl font-bold dark:text-white">
          Hostels
        </h1>

        <button
          className="btn-primary"
          onClick={() => {
            setF(empty);
            setImages([]);
            setOpen(true);
          }}
        >
          + Add Hostel
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {list.map((h) => {
          const hostelImages = getImages(h.hostel_image);
          const current = imgIndex[h.id] || 0;
          const currentImage = hostelImages[current];

          return (
            <div
              key={h.id}
              className="card overflow-hidden"
            >
              <div className="relative mb-3 w-full h-56 bg-slate-100 rounded-xl border overflow-hidden">
                {currentImage ? (
                  <img
                    src={`${BASE_URL}/${currentImage}`}
                    alt="Hostel"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    No Image
                  </div>
                )}

                {hostelImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="absolute top-2 right-2 bg-white px-3 py-1 rounded shadow text-sm"
                      onClick={() =>
                        setImgIndex({
                          ...imgIndex,
                          [h.id]: (current + 1) % hostelImages.length
                        })
                      }
                    >
                      Change
                    </button>

                    <span className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                      {current + 1}/{hostelImages.length}
                    </span>
                  </>
                )}
              </div>

              <div className="flex justify-between gap-2">
                <h3 className="font-bold dark:text-white break-words">
                  {h.name}
                </h3>

                <span className="text-xs px-2 py-1 rounded bg-brand-50 text-brand-700 h-fit">
                  {h.type}
                </span>
              </div>

              <p className="text-sm text-slate-500 mt-2">
                Warden: {h.warden_name} • {h.warden_contact}
              </p>

              <p className="text-sm text-slate-500">
                Floors: {h.total_floors}
              </p>

              <p className="text-sm text-slate-500">
                {h.address}
              </p>

              <div className="mt-3 space-x-2">
                <button
                  onClick={() => {
                    setF(h);
                    setImages([]);
                    setOpen(true);
                  }}
                  className="text-brand-600"
                >
                  Edit
                </button>

                <button
                  onClick={() => del(h.id)}
                  className="text-rose-600"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={f.id ? 'Edit Hostel' : 'Add Hostel'}
      >
        <form onSubmit={submit} className="space-y-2">

          <input
            className="input"
            placeholder="Name"
            value={f.name}
            onChange={(e) =>
              setF({
                ...f,
                name: e.target.value
              })
            }
            required
          />

          <select
            className="input"
            value={f.type}
            onChange={(e) =>
              setF({
                ...f,
                type: e.target.value
              })
            }
          >
            <option>Boys</option>
            <option>Girls</option>
          </select>

          <input
            className="input"
            type="number"
            placeholder="Floors"
            value={f.total_floors}
            onChange={(e) =>
              setF({
                ...f,
                total_floors: +e.target.value
              })
            }
            required
          />

          <input
            className="input"
            placeholder="Warden Name"
            value={f.warden_name}
            onChange={(e) =>
              setF({
                ...f,
                warden_name: e.target.value
              })
            }
            required
          />

          <input
            className="input"
            placeholder="Warden Contact"
            value={f.warden_contact}
            onChange={(e) =>
              setF({
                ...f,
                warden_contact: e.target.value
              })
            }
            required
          />

          <textarea
            className="input"
            placeholder="Address"
            value={f.address}
            onChange={(e) =>
              setF({
                ...f,
                address: e.target.value
              })
            }
            required
          />

          {f.hostel_image && (
            <div className="space-y-2">
              <p className="text-sm font-medium">
                Existing Hostel Images
              </p>

              <div className="grid grid-cols-3 gap-2">
                {getImages(f.hostel_image).map((img, i) => (
                  <img
                    key={i}
                    src={`${BASE_URL}/${img}`}
                    alt="Hostel"
                    className="w-full h-24 object-cover bg-slate-100 rounded border"
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={removeAllImages}
                className="text-rose-600 text-sm"
              >
                Remove all existing images
              </button>
            </div>
          )}

          <div>
            <label className="text-sm font-medium">
              Add Hostel Images
            </label>

            <input
              type="file"
              accept="image/*"
              multiple
              className="input"
              onChange={(e) =>
                setImages(Array.from(e.target.files || []))
              }
            />

            <p className="text-xs text-slate-500 mt-1">
              You can select multiple images.
            </p>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {images.map((img, i) => (
                <img
                  key={i}
                  src={URL.createObjectURL(img)}
                  alt="Preview"
                  className="w-full h-24 object-cover bg-slate-100 rounded border"
                />
              ))}
            </div>
          )}

          <button className="btn-primary w-full">
            Save
          </button>
        </form>
      </Modal>
    </div>
  );
}