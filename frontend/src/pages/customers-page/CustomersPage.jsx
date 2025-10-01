import React, { useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { closeDrawer, openDrawer } from "../../app/slices/drawerSlice";
import ReusableTable from "../../components/table/ReusableTable ";
import Drawer from "../../components/drawer/Drawer";
import Modal from "../../components/modal/Modal";
import SessionService from "../../utils/SessionService";
import SubmitButton from "../../components/form-fields/SubmitButton";
import { getAllCustomers } from "../../app/slices/customerSlice";
import { CustomerSchemaValidation } from "../../shared/schemas";
import AddUpdateModal from "../../components/add-update-modal/AddUpdateModal";
import { getAllTenants } from "../../app/slices/tenantSlice";
import {
  addNewCustomer,
  updateCustomerDetails,
  removeCustomer,
} from "../../app/slices/customerSlice";

const CustomersPage = () => {
  const dispatch = useDispatch();
  const customersList = useSelector((state) => state.customer.customersList);
  const isHeaderDrawerOpen = useSelector((state) => state.drawer.isHeaderOpen);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteID] = useState(null);
  const [editCustomer, setEditCustomer] = useState(false);
  const tenantsList = useSelector((state) => state.tenant.tenantsList);
  const [initailFormValues, setInitailFormValues] = useState({
    first_name: "",
    last_name: "",
    email: "",
    tenant: ["dropdown"],
  });
  const [customerId, setCustomerId] = useState("");

  const user = SessionService.getUserData();

  const handleUpdate = useCallback(
    (row) => {
      setEditCustomer(true);
      setCustomerId(row.id);
      setInitailFormValues({
        first_name: row.first_name,
        last_name: row.last_name,
        email: row.email,
        tenant: ["dropdown", row.tenant_id],
      });
      dispatch(openDrawer());
    },
    [dispatch]
  );

  const handleDelete = useCallback((row) => {
    setIsModalOpen(true);
    setDeleteID(row.id);
  }, []);

  // Use useCallback to memoize the API calls function
  const getAPICalls = useCallback(async () => {
    try {
      await Promise.all([dispatch(getAllUsersData()), dispatch(getBadges())]);
    } catch (error) {
      console.error("Error fetching Users:", error);
    }
  }, [dispatch]);

  const handleConfirm = useCallback(async () => {
    try {
      if (!deleteId) return;

      await dispatch(removeCustomer({ id: deleteId }));

      dispatch(getAllCustomers());

      // Reset modal state
      setIsModalOpen(false);
      setDeleteID(null);
    } catch (error) {
      console.error("Error deleting User:", error);
      // Optionally, show error toast or message
    }
  }, [deleteId, dispatch, getAPICalls]);

  const onClose = useCallback(() => {
    setDeleteID(null);
    setIsModalOpen(false);
  }, []);

  // Initial data fetch
  useEffect(() => {
    dispatch(getAllTenants());
    dispatch(getAllCustomers());
  }, []);

  const [columns] = useState([
    {
      Header: "Name",
      accessor: "first_name",
      Cell: ({ value }) => <span className="font-medium">{value}</span>,
    },
    {
      Header: "Email",
      accessor: "email",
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
    const customer = editCustomer
      ? await dispatch(
          updateCustomerDetails({
            data: {
              first_name: values?.first_name,
              last_name: values?.last_name,
              email: values?.email,
              tenant_id: values?.tenant,
              role: "USER",
            },
            id: customerId,
          })
        )
      : await dispatch(
          addNewCustomer({
            first_name: values?.first_name,
            last_name: values?.last_name,
            email: values?.email,
            tenant_id: values?.tenant,
            role: "USER",
          })
        );
    if (customer) {
      await dispatch(closeDrawer());
      await dispatch(getAllCustomers());
      setInitailFormValues({
        first_name: "",
        last_name: "",
        email: "",
        tenant: ["dropdown"],
      });
    }
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-white">Customers</h1>
        <div>
          <SubmitButton
            className="px-4"
            text="+ Add Customer"
            handleClick={() => dispatch(openDrawer())}
          />
        </div>
      </div>

      <ReusableTable
        columns={columns}
        data={customersList.data ?? []}
        className="w-full"
      />

      <Drawer>
        <AddUpdateModal
          initailFormValues={initailFormValues}
          formValidationSchema={CustomerSchemaValidation}
          submitData={submitData}
          modalHeading={editCustomer ? "Update Customer" : "Add Customer"}
          options={tenantsList}
        />
      </Drawer>

      <Modal
        isOpen={isModalOpen}
        onClose={onClose}
        title="Delete User"
        body="Are you sure you want to delete this user?"
        onConfirm={handleConfirm}
      />
    </div>
  );
};

export default CustomersPage;
