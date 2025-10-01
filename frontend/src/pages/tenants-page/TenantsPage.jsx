import React, { useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { closeDrawer, openDrawer } from "../../app/slices/drawerSlice";
import ReusableTable from "../../components/table/ReusableTable ";
import Drawer from "../../components/drawer/Drawer";
import Modal from "../../components/modal/Modal";
import SubmitButton from "../../components/form-fields/SubmitButton";
import { TenantSchemaValidation } from "../../shared/schemas";
import AddUpdateModal from "../../components/add-update-modal/AddUpdateModal";
import {
  getAllTenants,
  addNewTenant,
  removeTenant,
} from "../../app/slices/tenantSlice";
import { updateTenant } from "../../app/api";

const TenantsPage = () => {
  const dispatch = useDispatch();
  const tenantsList = useSelector((state) => state.tenant.tenantsList);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteID] = useState(null);
  const [tenantId, setTenantId] = useState("");

  const [initailFormValues, setInitailFormValues] = useState({
    name: "",
    domain: "",
  });
  const [editTenant, setEditTenant] = useState(false);

  const handleUpdate = useCallback(
    (row) => {
      setEditTenant(true);
      setInitailFormValues({
        name: row.name,
        domain: row.domain,
      });
      setTenantId(row.id);
      dispatch(openDrawer());
    },
    [dispatch]
  );

  const handleDelete = useCallback((row) => {
    setIsModalOpen(true);
    setDeleteID(row.id);
  }, []);

  const handleConfirm = useCallback(async () => {
    try {
      if (!deleteId) return;

      await dispatch(removeTenant({ id: deleteId }));

      // Reset modal state
      setIsModalOpen(false);
      setDeleteID(null);
      dispatch(getAllTenants());
    } catch (error) {
      console.error("Error deleting Tenant:", error);
      // Optionally, show error toast or message
    }
  }, [deleteId, dispatch]);

  const onClose = useCallback(() => {
    setDeleteID(null);
    setIsModalOpen(false);
  }, []);

  // Initial data fetch
  useEffect(() => {
    dispatch(getAllTenants());
  }, []);

  const [columns] = useState([
    {
      Header: "Name",
      accessor: "name",
      Cell: ({ value }) => <span className="font-medium">{value}</span>,
    },
    {
      Header: "Domain",
      accessor: "domain",
      Cell: ({ value }) => (
        <span className="text-gray-600">{value || "No description"}</span>
      ),
    },
    {
      Header: "Actions",
      accessor: "actions",
      Cell: ({ row }) => (
        <div className="flex space-x-2">
          <button
            onClick={() => {
              handleUpdate(row.original);
            }}
            className="px-4 py-1 text-sm bg-gray-800 text-white rounded hover:bg-blue-600 transition-colors"
          >
            Update
          </button>
          <button
            onClick={() => handleDelete(row.original)}
            className="px-4 py-1 text-sm bg-gray-800 text-white rounded hover:bg-red-600 transition-colors"
          >
            Delete
          </button>
        </div>
      ),
    },
  ]);

  const submitData = async (values) => {
    const tenant = editTenant
      ? await dispatch(
          updateTenant({
            data: {
              name: values?.name,
              domain: values?.domain,
            },
            id: tenantId,
          })
        )
      : await dispatch(
          addNewTenant({
            name: values?.name,
            domain: values?.domain,
          })
        );
    if (tenant) {
      await dispatch(closeDrawer());
      await dispatch(getAllTenants());
    }
  };

  const handleClick = () => {
    dispatch(openDrawer());
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-white">All Tenants</h1>
        <div>
          <SubmitButton
            className="px-4"
            text="+ Add Tenant"
            handleClick={handleClick}
          />
        </div>
      </div>

      <ReusableTable columns={columns} data={tenantsList} className="w-full" />

      <Drawer>
        <AddUpdateModal
          initailFormValues={initailFormValues}
          formValidationSchema={TenantSchemaValidation}
          submitData={submitData}
          modalHeading={editTenant ? "Update Tenant" : "Add Tenant"}
        />
      </Drawer>

      <Modal
        isOpen={isModalOpen}
        onClose={onClose}
        title="Delete User"
        body="Are you sure you want to delete this tenant?"
        onConfirm={handleConfirm}
      />
    </div>
  );
};

export default TenantsPage;
