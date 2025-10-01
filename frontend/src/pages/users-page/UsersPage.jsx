import React, { useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { closeDrawer, openDrawer } from "../../app/slices/drawerSlice";
import ReusableTable from "../../components/table/ReusableTable ";
import Drawer from "../../components/drawer/Drawer";
import Modal from "../../components/modal/Modal";
import { getAllUsersData, removeUser } from "../../app/slices/userSlice";
import UpdateUserForm from "../../components/user/UpdateUserForm";
import AssignBadge from "../../components/user/AssignBadge";
import { getBadges } from "../../app/slices/badgesSlice";
import { compareStrings, sum } from "../../utils/functions";
import SessionService from "../../utils/SessionService";
import { USER_ROLE } from "../../shared/constants";
import SubmitButton from "../../components/form-fields/SubmitButton";

const UsersPage = () => {
  const dispatch = useDispatch();
  const allUsers = useSelector((state) => state.user.allUsersData);
  const isHeaderDrawerOpen = useSelector((state) => state.drawer.isHeaderOpen);
  //   const data = allUsers;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteID] = useState(null);
  const [updateRow, setUpdateRow] = useState(null);
  const [assignBadge, setAssignBadge] = useState(false);
  const [assignBadgeTo, setAssignBadgeTo] = useState();
  const sumOfPercentage = (arr) => {
    const newArr = arr.map((item) => item.percentage);
    return sum(newArr);
  };

  const data = [
    {
      email: "dhruvishab@gmail.com",
      id: 1,
      name: "Dhruvisha Bansal",
    },
    {
      email: "amit.sharma@example.com",
      id: 2,
      name: "Amit Sharma",
    },
    {
      email: "sneha.verma@example.com",
      id: 3,
      name: "Sneha Verma",
    },
    {
      email: "rohan.patel@example.com",
      id: 4,
      name: "Rohan Patel",
    },
    {
      email: "priya.kapoor@example.com",
      id: 5,
      name: "Priya Kapoor",
    },
    {
      email: "arjun.mehra@example.com",
      id: 6,
      name: "Arjun Mehra",
    },
    {
      email: "meera.iyer@example.com",
      id: 7,
      name: "Meera Iyer",
    },
    {
      email: "vishal.singh@example.com",
      id: 8,
      name: "Vishal Singh",
    },
    {
      email: "ananya.das@example.com",
      id: 9,
      name: "Ananya Das",
    },
    {
      email: "rajiv.nair@example.com",
      id: 10,
      name: "Rajiv Nair",
    },
  ];

  const user = SessionService.getUserData();
  //   const userRole = user.role;

  const handleUpdate = useCallback(
    (row) => {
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
      await Promise.all([dispatch(getAllUsersData()), dispatch(getBadges())]);
    } catch (error) {
      console.error("Error fetching Users:", error);
    }
  }, [dispatch]);

  const handleConfirm = useCallback(async () => {
    try {
      if (!deleteId) return;

      await dispatch(removeUser({ id: deleteId }));

      // Refresh data after deletion
      await getAPICalls();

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

  const handleAssignBadge = useCallback(
    (row) => {
      setAssignBadgeTo(row.id);
      setAssignBadge(true);
      dispatch(openDrawer());
    },
    [dispatch]
  );
  // Initial data fetch
  useEffect(() => {
    // getAPICalls();
  }, []);

  const [columns, setColumns] = useState([
    {
      Header: "Name",
      accessor: "name",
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

  //   useEffect(() => {
  //     if (!compareStrings(userRole, USER_ROLE.MANAGER)) {
  //       setColumns((prevColumns) => [
  //         ...prevColumns,
  //         {
  //           Header: "Actions",
  //           accessor: "actions",
  //           Cell: ({ row }) => (
  //             <div className="flex space-x-2">
  //               <button
  //                 onClick={() => {
  //                   handleUpdate(row.original);
  //                 }}
  //                 className="px-4 py-1 text-sm bg-gray-800 text-white rounded hover:bg-blue-600 transition-colors"
  //               >
  //                 Update
  //               </button>
  //               <button
  //                 onClick={() => handleDelete(row.original)}
  //                 className="px-4 py-1 text-sm bg-gray-800 text-white rounded hover:bg-red-600 transition-colors"
  //               >
  //                 Delete
  //               </button>
  //             </div>
  //           ),
  //         },
  //       ]);
  //     }
  //     updateColumns();
  //   }, [userRole]);

  //   const updateColumns = () => {
  //     setColumns((prevColumns) =>
  //       prevColumns.filter(
  //         (value, index, self) =>
  //           index === self.findIndex((t) => t.accessor === value.accessor)
  //       )
  //     );
  //   };

  return (
    <div className="container mx-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-white">All Users</h1>
        <div>
          <SubmitButton className="px-4" text="+ Add User" />
        </div>
      </div>

      <ReusableTable columns={columns} data={data} className="w-full" />
      {!isHeaderDrawerOpen ? (
        assignBadge ? (
          <Drawer
            onClose={() => {
              setAssignBadgeTo("");
              setAssignBadge(false);
              dispatch(closeDrawer());
            }}
          >
            <AssignBadge
              assignBadgeTo={assignBadgeTo}
              setAssignBadge={setAssignBadge}
              setAssignBadgeTo={setAssignBadgeTo}
            />
          </Drawer>
        ) : (
          <Drawer>
            <UpdateUserForm initialUser={updateRow} />
          </Drawer>
        )
      ) : (
        <></>
      )}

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

export default UsersPage;
