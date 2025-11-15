'use client';

import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import HeaderBar from '../../components/headerbar';
import TabelData from './components/tabelData';
import FormDialogRelation from './components/formDialog';
import ToastNotifier from '../../components/toastNotifier';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const RelationsPage = () => {
  const [data, setData] = useState([]);
  const [userOptions, setUserOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [form, setForm] = useState({
    IDRELATION: '',
    IDUSER: '',
    RELATION_NAME: '',
    DESCRIPTION: '',
  });
  const [errors, setErrors] = useState({});
  const toastRef = useRef(null);

  useEffect(() => {
    fetchData();
    fetchUser();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/relations`);
      setData(res.data.data);
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal mengambil data';
      toastRef.current?.showToast('01', msg);
    } finally {
      setLoading(false);
    }
  };

  const fetchUser = async () => {
    try {
      const res = await axios.get(`${API_URL}/users`);
      const userOps = res.data.data.map((item) => ({
        label: item.USERNAME,
        value: item.IDUSER,
      }));
      setUserOptions(userOps);
    } catch (err) {
      console.error('Gagal ambil user:', err);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.RELATION_NAME.trim()) newErrors.RELATION_NAME = 'Relation wajib diisi';
    if (!form.DESCRIPTION.trim()) newErrors.DESCRIPTION = 'Deskripsi wajib diisi';
    if (!form.IDUSER) newErrors.IDUSER = 'User wajib dipilih';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    const editing = !!form.IDRELATION;
    const url = editing
      ? `${API_URL}/relations/${form.IDRELATION}`
      : `${API_URL}/relations`;

    try {
      if (editing) {
        await axios.put(url, form);
        toastRef.current?.showToast('00', 'Relation berhasil diperbarui');
      } else {
        await axios.post(url, form);
        toastRef.current?.showToast('00', 'Relation berhasil ditambahkan');
      }

      fetchData();
      setDialogVisible(false);
      resetForm();
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal menyimpan data';
      toastRef.current?.showToast('01', msg);
    }
  };

  const resetForm = () => {
    setForm({
      IDRELATION: '',
      IDUSER: '',
      RELATION_NAME: '',
      DESCRIPTION: '',
    });
  };

  const handleEdit = (row) => {
    setForm({
      IDRELATION: row.IDRELATION,
      IDUSER: row.IDUSER,
      RELATION_NAME: row.RELATION_NAME,
      DESCRIPTION: row.DESCRIPTION,
    });
    setDialogVisible(true);
  };

  const handleDelete = (row) => {
    confirmDialog({
      message: `Yakin hapus relation '${row.RELATION_NAME}'?`,
      header: 'Konfirmasi Hapus',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Ya',
      rejectLabel: 'Batal',

      accept: async () => {
        try {
          await axios.delete(`${API_URL}/relations/${row.IDRELATION}`);
          fetchData();
          toastRef.current?.showToast('00', 'Relation berhasil dihapus');
        } catch (err) {
          const msg = err.response?.data?.message || 'Gagal menghapus data';
          toastRef.current?.showToast('01', msg);
        }
      },
    });
  };

  return (
    <div className="card">
      <ToastNotifier ref={toastRef} />
      <ConfirmDialog />

      <h3 className="text-xl font-semibold mb-3">Master Data Relations</h3>

      <HeaderBar
        title=""
        placeholder="Cari relation"
        onSearch={(keyword) => {
          if (!keyword) return fetchData();
          const filtered = data.filter((item) =>
            item.RELATION_NAME.toLowerCase().includes(keyword.toLowerCase())
          );
          setData(filtered);
        }}
        onAddClick={() => {
          resetForm();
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

      <FormDialogRelation
        visible={dialogVisible}
        onHide={() => {
          setDialogVisible(false);
          resetForm();
        }}
        onSubmit={handleSubmit}
        form={form}
        setForm={setForm}
        errors={errors}
        userOptions={userOptions}
      />
    </div>
  );
};

export default RelationsPage;
