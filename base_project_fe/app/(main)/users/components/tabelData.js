'use client';

import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button'; 

const TabelData = ({ data, loading, onEdit, onDelete }) => {

  return (
    <DataTable 
      value={data} 
      paginator 
      rows={50} 
      rowsPerPageOptions={[5, 10, 25, 50, 75, 100, 250, 500, 1000, 2000]} 
      loading={loading} 
      size="small"
      scrollable
      scrollHeight="400px"
      sortField="updated_at" 
      sortOrder={-1}
    >
      <Column field="IDUSER" header="ID User" />
      <Column field="USERNAME" header="Username" />
      <Column field="EMAIL" header="Email" />
      <Column field="PASSWORD" header="Password" />
      <Column
        header="Aksi"
        body={(row) => (
          <div className="flex gap-2">
            <Button
              icon="pi pi-pencil"
              size="small"
              severity="warning"
              onClick={() => onEdit(row)}
              tooltip="Edit"
            />
            <Button
              icon="pi pi-trash"
              size="small"
              severity="danger"
              onClick={() => onDelete(row)}
              tooltip="Hapus"
            />
          </div>
        )}
      
      />
    </DataTable>
  );
};

export default TabelData;