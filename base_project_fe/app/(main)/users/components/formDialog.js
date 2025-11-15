'use client';

import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';

const FormDialogUser = ({
  visible,
  onHide,
  onSubmit,
  form,
  setForm,
  errors,
}) => {
  const inputClass = (field) =>
    errors[field] ? 'p-invalid w-full mt-2' : 'w-full mt-2';

  return (
    <Dialog
      header={form.id ? 'Edit User' : 'Tambah User'}
      visible={visible}
      onHide={onHide}
      style={{ width: '50vw' }}
    >
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <div className="mt-2">
          <label>Username</label>
          <InputText
            className={inputClass('USERNAME')}
            value={form.USERNAME || ''}
            onChange={(e) =>
              setForm({ ...form, USERNAME: e.target.value })
            }
            placeholder="Masukkan username"
          />
          {errors.USERNAME && (
            <small className="text-red-500">{errors.USERNAME}</small>
          )}
        </div>

        <div className="mt-2">
          <label>Email</label>
          <InputText
            className={inputClass('EMAIL')}
            value={form.EMAIL || ''}
            onChange={(e) =>
              setForm({ ...form, EMAIL: e.target.value })
            }
            placeholder="Masukkan email"
          />
          {errors.EMAIL && (
            <small className="text-red-500">{errors.EMAIL}</small>
          )}
        </div>

        <div className="mt-2">
          <label>Password</label>
          <Password
            className={inputClass('PASSWORD')}
            value={form.PASSWORD || ''}
            onChange={(e) =>
              setForm({ ...form, PASSWORD: e.target.value })
            }
            placeholder={
              form.id
                ? 'Kosongkan jika tidak ingin mengubah password'
                : 'Masukkan password'
            }
          />
          {errors.PASSWORD && (
            <small className="text-red-500">{errors.PASSWORD}</small>
          )}
        </div>

        <div className="text-right pt-3">
          <Button
            type="submit"
            label="Simpan"
            className="p-button-outlined"
            icon="pi pi-save"
          />
        </div>
      </form>
    </Dialog>
  );
};

export default FormDialogUser;