'use client';

import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import HeaderBar from '../../components/headerbar';
import TabelData from './components/tabelData';
import FormDialogUser from './components/formDialog';
import ToastNotifier from '../../components/toastNotifier';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const UsersPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [form, setForm] = useState({
    IDUSER: '',
    USERNAME: '',
    EMAIL: '',
    PASSWORD: '',
  });
  const [errors, setErrors] = useState({});
  const toastRef = useRef(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/users`);
      setData(res.data.data);
    } catch (err) {
      console.error('Gagal ambil data:', err);
      toastRef.current?.showToast('01', 'Gagal mengambil data');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.USERNAME.trim()) newErrors.USERNAME = 'Nama wajib diisi';
    if (!form.EMAIL.trim()) newErrors.EMAIL = 'Email wajib diisi';
    if (!form.PASSWORD && !form.IDUSER) newErrors.PASSWORD = 'Password wajib diisi';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    const isEdit = !!form.IDUSER;
    const url = isEdit
      ? `${API_URL}/users/${form.IDUSER}`
      : `${API_URL}/users`;

    try {
      if (isEdit) {
        await axios.put(url, form);
        toastRef.current?.showToast('00', 'User berhasil diperbarui');
      } else {
        await axios.post(url, form);
        toastRef.current?.showToast('00', 'User berhasil ditambahkan');
      }

      fetchData();
      setDialogVisible(false);
      setForm({
        IDUSER: '',
        USERNAME: '',
        EMAIL: '',
        PASSWORD: '',
      });
    } catch (err) {
      console.error('Gagal simpan data:', err);
      toastRef.current?.showToast('01', 'Gagal menyimpan data');
    }
  };

  const handleEdit = (row) => {
    setForm({
      IDUSER: row.IDUSER,
      USERNAME: row.USERNAME,
      EMAIL: row.EMAIL,
      PASSWORD: row.PASSWORD,
    });
    setDialogVisible(true);
  };
  

  const handleDelete = (row) => {
    confirmDialog({
      message: `Yakin hapus user '${row.USERNAME}'?`,
      header: 'Konfirmasi Hapus',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Ya',
      rejectLabel: 'Batal',
      accept: async () => {
        try {
          await axios.delete(`${API_URL}/users/${row.IDUSER}`);
          fetchData();
          toastRef.current?.showToast('00', 'User berhasil dihapus');
        } catch (err) {
          console.error('Gagal hapus data:', err);
          toastRef.current?.showToast('01', 'Gagal menghapus data');
        }
      },
    });
  };

  return (
    <div className="card">
      <ToastNotifier ref={toastRef} />
      <ConfirmDialog />

      <h3 className="text-xl font-semibold mb-3">Master Data Users</h3>

      <HeaderBar
        title=""
        placeholder="Cari user"
        onSearch={(keyword) => {
          if (!keyword) return fetchData();
          const filtered = data.filter((item) =>
            item.USERNAME.toLowerCase().includes(keyword.toLowerCase())
          );
          setData(filtered);
        }}
        onAddClick={() => {
          setForm({
            IDUSER: '',
            USERNAME: '',
            EMAIL: '',
            PASSWORD: '',
          });
          setDialogVisible(true);
        }}
      />

      <TabelData
        data={data}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onRefresh={fetchData}
      />

      <FormDialogUser
        visible={dialogVisible}
        onHide={() => {
          setDialogVisible(false);
          setForm({
            IDUSER: '',
            USERNAME: '',
            EMAIL: '',
            PASSWORD: '',
          });
        }}
        onSubmit={handleSubmit}
        form={form}
        setForm={setForm}
        errors={errors}
      />
    </div>
  );
};

export default UsersPage;