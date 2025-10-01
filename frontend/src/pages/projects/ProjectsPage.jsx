import React, { useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { closeDrawer, openDrawer } from "../../app/slices/drawerSlice";
import ReusableTable from "../../components/table/ReusableTable ";
import Drawer from "../../components/drawer/Drawer";
import Modal from "../../components/modal/Modal";
import SessionService from "../../utils/SessionService";
import { USER_ROLE } from "../../shared/constants";
import SubmitButton from "../../components/form-fields/SubmitButton";
import { useNavigate } from "react-router-dom";
import DropdownContainer from "../../components/form-fields/DropdownContainer";
import AddUpdateModal from "../../components/add-update-modal/AddUpdateModal";
import { ProjectSchemaValidation } from "../../shared/schemas";
import {
  getAllProjects,
  addNewProject,
  updateProjectDetails,
  removeProject,
} from "../../app/slices/projectSlice";
import { getAllCustomers } from "../../app/slices/customerSlice";

const ProjectsPage = () => {
  const dispatch = useDispatch();
  const projectsList = useSelector((state) => state.project.projectsList);
  const customersList = useSelector((state) => state.customer.customersList);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteID] = useState(null);
  const [updateRow, setUpdateRow] = useState(null);
  const [customer, selectedCustomer] = useState("");
  const user = SessionService.getUserData();
  const userRole = user.role;
  const [initailFormValues, setInitailFormValues] = useState({});
  const [editProject, setEditProject] = useState(false);

  const navigate = useNavigate();

  const handleUpdate = useCallback(
    (row) => {
      setEditProject(true);
      setInitailFormValues(
        userRole === USER_ROLE.ADMIN
          ? {
              name: row.name,
              description: row.description,
              customer: ["dropdown", row.owner_id],
            }
          : {
              name: "",
              description: "",
            }
      );
      setUpdateRow(row);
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
      await Promise.all([dispatch(getAllUsersData())]);
    } catch (error) {
      console.error("Error fetching Users:", error);
    }
  }, [dispatch]);

  const handleConfirm = useCallback(async () => {
    try {
      if (!deleteId) return;

      await dispatch(removeProject({ id: deleteId }));

      // Refresh data after deletion

      await dispatch(getAllProjects());

      // Reset modal state
      setIsModalOpen(false);
      setDeleteID(null);
    } catch (error) {
      console.error("Error deleting Project:", error);
      // Optionally, show error toast or message
    }
  }, [deleteId, dispatch, getAPICalls]);

  const onClose = useCallback(() => {
    setDeleteID(null);
    setIsModalOpen(false);
  }, []);

  // Initial data fetch
  useEffect(() => {
    const fetchData = async () => {
      dispatch(getAllCustomers());
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (customersList?.data?.length > 0) {
      selectedCustomer(customersList.data[0].id);
      dispatch(getAllProjects(customersList.data[0].id)).unwrap();
    }
  }, [customersList]);

  const submitData = async (values) => {
    let projectData = {
      name: values.name,
      description: values.description,
    };
    if (userRole === USER_ROLE.ADMIN) {
      projectData["owner_id"] = values.customer;
    }
    const customer = editProject
      ? await dispatch(
          updateProjectDetails({
            data: projectData,
            id: updateRow.id,
          })
        )
      : await dispatch(addNewProject(projectData));
    if (customer) {
      await dispatch(closeDrawer());
      await dispatch(getAllProjects());
      setInitailFormValues({
        name: "",
        description: "",
        customer: ["dropdown"],
      });
    }
  };

  const [columns, setColumns] = useState([
    {
      Header: "Name",
      accessor: "name",
      Cell: ({ row }) => (
        <span
          className="font-medium"
          onClick={() => {
            navigate(`/projects/${row.original.id}`);
          }}
        >
          {row.original.name}
        </span>
      ),
    },
    {
      Header: "Status",
      accessor: "status",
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

  useEffect(() => {
    setInitailFormValues(
      userRole === USER_ROLE.ADMIN
        ? {
            name: "",
            description: "",
            customer: ["dropdown"],
          }
        : {
            name: "",
            description: "",
          }
    );
  }, [userRole]);

  return (
    <div className="container mx-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="text-2xl font-bold text-white">Projects</div>
        <div className="flex">
          {customersList?.data?.length > 0 && userRole === USER_ROLE.ADMIN && (
            <DropdownContainer
              options={customersList.data?.map((option) => ({
                value: option.id,
                label: option.first_name,
              }))}
              onChange={(selectedOption) => {
                selectedCustomer(selectedOption?.value || "");
                dispatch(getAllProjects(selectedOption.value));
              }}
              value={customer}
              name="customer"
              className="w-40 flex-1 bg-gray-800 text-gray-200 border-gray-700 focus:border-blue-500 focus:ring-blue-500 "
            />
          )}
          <SubmitButton
            className="px-4 ml-2 flex-1"
            text="+ Add Project"
            handleClick={() => dispatch(openDrawer())}
          />
        </div>
      </div>

      <ReusableTable columns={columns} data={projectsList} className="w-full" />
      <Drawer>
        {customersList?.data?.length > 0 && (
          <AddUpdateModal
            initailFormValues={initailFormValues}
            formValidationSchema={ProjectSchemaValidation}
            submitData={submitData}
            modalHeading={editProject ? "Update Project" : "Add Project"}
            options={customersList.data?.map((option) => ({
              id: option.id,
              name: option.first_name,
            }))}
          />
        )}
      </Drawer>

      <Modal
        isOpen={isModalOpen}
        onClose={onClose}
        title="Delete User"
        body="Are you sure you want to delete this project?"
        onConfirm={handleConfirm}
      />
    </div>
  );
};

export default ProjectsPage;
