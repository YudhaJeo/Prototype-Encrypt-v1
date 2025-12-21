'use client';

import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';

const FormDialogRelation = ({
  visible,
  onHide,
  onSubmit,
  form,
  setForm,
  errors,
  userOptions,
}) => {
  const inputClass = (field) =>
    errors[field] ? 'p-invalid w-full mt-2' : 'w-full mt-2';

  return (
    <Dialog
      header={form.id ? 'Edit Relation' : 'Tambah Relation'}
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
          <label>User</label>
          <Dropdown
            className={inputClass('IDUSER')}
            options={userOptions}
            value={form.IDUSER}
            onChange={(e) => setForm({ ...form, IDUSER: e.value })}
            placeholder="Pilih user"
            filter
          />
          {errors.IDUSER && (
            <small className="text-red-500">{errors.IDUSER}</small>
          )}
        </div>

        <div className="mt-2">
          <label>Relation</label>
          <InputText
            className={inputClass('RELATION_NAME')}
            value={form.RELATION_NAME || ''}
            onChange={(e) =>
              setForm({ ...form, RELATION_NAME: e.target.value })
            }
            placeholder="Masukkan relation"
          />
          {errors.RELATION_NAME && (
            <small className="text-red-500">{errors.RELATION_NAME}</small>
          )}
        </div>

        <div className="mt-2">
          <label>Description</label>
          <InputText
            className={inputClass('DESCRIPTION')}
            value={form.DESCRIPTION || ''}
            onChange={(e) =>
              setForm({ ...form, DESCRIPTION: e.target.value })
            }
            placeholder="Masukkan deskripsi"
          />
          {errors.DESCRIPTION && (
            <small className="text-red-500">{errors.DESCRIPTION}</small>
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

export default FormDialogRelation;