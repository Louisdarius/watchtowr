import { Box, Flex, Grid, Avatar, Text, useDisclosure } from "@chakra-ui/react";
import { useMutation } from "@apollo/client";
import { useCallback, useEffect, useState } from "react";
import { ChangeActiveUserPassword, Task, User } from "../../types/types";
import TaskCard from "./TaskCard";
import { useQuery, useSubscription } from "@apollo/client";
import { GetUserTasks } from "@/graphql/queries";
import { TaskCreated, TaskDeleted, TaskUpdated } from "@/graphql/subscriptions";
import Pagination from "../pagination/Pagination";
import Sidebar from "../sidebar/Sidebar";
import { FilterControls } from "./FilterControls";
import { UserProfileModal } from "./UserProfileModal";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux-toolkit/store";
import {
  RemoveMyProfile,
  ResetActiveUserPassword,
  UpdateMyProfile,
} from "@/graphql/mutations";
import { logout } from "@/redux-toolkit/reducers/authSlice";
import { NoTasksMessage } from "./NoTasksMessage";
import { UserMenu } from "./UserMenu";

interface TaskWithPigination {
  tasks: Task[];
  itemsPerPage: number;
  page: number;
  total: number;
}

const TaskList = () => {
  const user = useSelector((state: RootState) => state.authSlice.user);
  const accessToken = useSelector(
    (state: RootState) => state.authSlice.accessToken
  );

  const dispatch = useDispatch();
  const [tasks, setTasks] = useState<TaskWithPigination>({
    tasks: [],
    itemsPerPage: 5,
    page: 1,
    total: 0,
  });

  const [filters, setFilters] = useState({
    status: "all",
    priority: "all",
    search: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [errorUpdateUser, setErrorUpdateUser] = useState<string>("");
  const [errorChangePassword, setErrorChangePassword] = useState<string>("");
  const [errorRemoveUser, setErrorRemoveUser] = useState<string>("");

  // Only refetch data if currentPage or filters change
  const { error, data, refetch } = useQuery(GetUserTasks, {
    variables: {
      pageNumber: currentPage,
      itemsPerPage: itemsPerPage,
      status: filters.status,
      priority: filters.priority,
      filter: filters.search,
    },
    fetchPolicy: "no-cache",
  });

  const {
    isOpen: isOpenViewUser,
    onOpen: onOpenViewUser,
    onClose: onCloseViewUser,
  } = useDisclosure();

  const {
    isOpen: isOpenSignOut,
    onOpen: onOpenSignOut,
    onClose: onCloseSignOut,
  } = useDisclosure();

  const {
    isOpen: isOpenRemoveUser,
    onOpen: onOpenRemoveUser,
    onClose: onCloseRemoveUser,
  } = useDisclosure();

  const {
    isOpen: isOpenChangePassword,
    onOpen: onOpenChangePassword,
    onClose: onCloseChangePassword,
  } = useDisclosure();

  const {
    isOpen: isOpenUpdateUser,
    onOpen: onOpenUpdateUser,
    onClose: onCloseUpdateUser,
  } = useDisclosure();

  const handleSignOut = useCallback(() => {
    dispatch(logout(false));
    onCloseSignOut();
    onCloseRemoveUser();
  }, [dispatch, onCloseSignOut, onCloseRemoveUser]);

  const [
    updateMyProfile,
    { data: UpdateMyProfileData, error: UpdateMyProfileError },
  ] = useMutation(UpdateMyProfile);

  const handleUpdateUser = async (values: User) => {
    await updateMyProfile({
      variables: { name: values.name },
    });
  };

  const [
    resetActiveUserPassword,
    { data: ResetActiveUserPasswordData, error: ResetActiveUserPasswordError },
  ] = useMutation(ResetActiveUserPassword);

  const handleChangePassword = async (values: ChangeActiveUserPassword) => {
    await resetActiveUserPassword({
      variables: {
        ...values,
        email: user.email,
        accessToken: accessToken,
      },
    });
  };

  const [
    removeMyProfile,
    { data: RemoveMyProfileData, error: RemoveMyProfileError },
  ] = useMutation(RemoveMyProfile);

  const handleRemoveUser = async () => {
    await removeMyProfile({
      variables: {},
    });
  };

  useEffect(() => {
    if (UpdateMyProfileError) setErrorUpdateUser(UpdateMyProfileError.message);
    if (UpdateMyProfileData) onCloseUpdateUser();

    if (ResetActiveUserPasswordError)
      setErrorChangePassword(ResetActiveUserPasswordError.message);
    if (ResetActiveUserPasswordData) onCloseChangePassword();

    if (RemoveMyProfileError) setErrorRemoveUser(RemoveMyProfileError.message);
    if (RemoveMyProfileData) {
      handleSignOut();
    }
  }, [
    UpdateMyProfileError,
    UpdateMyProfileData,
    ResetActiveUserPasswordData,
    ResetActiveUserPasswordError,
    onCloseUpdateUser,
    onCloseChangePassword,
    RemoveMyProfileError,
    RemoveMyProfileData,
    handleSignOut,
  ]);

  useEffect(() => {
    if (data?.userTasks?.tasks) {
      setTasks(data.userTasks);
    }
  }, [data]);

  // Subscription for new task creation
  useSubscription(TaskCreated, {
    onData: (res) => {
      if (
        res.data?.data?.taskCreated &&
        res.data?.data?.taskCreated.user_id === user.id
      ) {
        refetch({
          pageNumber: currentPage,
          itemsPerPage: itemsPerPage,
          status: filters.status,
          priority: filters.priority,
          filter: filters.search,
        });
      }
    },
  });

  // Subscription for deleting task
  useSubscription(TaskDeleted, {
    onData: (res) => {
      if (
        res.data?.data?.taskDeleted &&
        res.data?.data?.taskDeleted.user_id === user.id
      ) {
        refetch({
          pageNumber: currentPage,
          itemsPerPage: itemsPerPage,
          status: filters.status,
          priority: filters.priority,
          filter: filters.search,
        });
      }
    },
  });

  // Subscription for updating a task
  useSubscription(TaskUpdated, {
    onData: (res) => {
      if (
        res.data?.data?.taskUpdated &&
        res.data?.data?.taskUpdated.user_id === user.id
      ) {
        refetch({
          pageNumber: currentPage,
          itemsPerPage: itemsPerPage,
          status: filters.status,
          priority: filters.priority,
          filter: filters.search,
        });
      }
    },
  });

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1); // Reset to page 1 on filter change
  }, []);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page !== currentPage) {
      setCurrentPage(page);
    }
  };

  useEffect(() => {
    const delayRefetch = setTimeout(() => {
      refetch({
        pageNumber: currentPage,
        itemsPerPage: itemsPerPage,
        status: filters.status,
        priority: filters.priority,
        filter: filters.search,
      });
    }, 500); // Debounce refetch by 500ms

    return () => clearTimeout(delayRefetch);
  }, [currentPage, filters, itemsPerPage, refetch]);

  const totalTasks = data?.userTasks?.total || 0;
  const totalPages = Math.ceil(totalTasks / itemsPerPage);

  // if (loading) return <Skeleton height="400px" />;
  if (error) return <Text color="red.500">Error fetching tasks...</Text>;

  return (
    <>
      <Sidebar name="Task Management" user={user} />
      <>
        <UserProfileModal
          onCloseViewUser={onCloseViewUser}
          isOpenViewUser={isOpenViewUser}
          onOpenViewUser={onOpenViewUser}
          isOpenSignOut={isOpenSignOut}
          onOpenSignOut={onOpenSignOut}
          onCloseSignOut={onCloseSignOut}
          handleSignOut={handleSignOut}
          isOpenRemoveUser={isOpenRemoveUser}
          onOpenRemoveUser={onOpenRemoveUser}
          onCloseRemoveUser={onCloseRemoveUser}
          handleRemoveUser={handleRemoveUser}
          user={user}
          isOpenUpdateUser={isOpenUpdateUser}
          onOpenUpdateUser={onOpenUpdateUser}
          onCloseUpdateUser={onCloseUpdateUser}
          handleUpdateUser={handleUpdateUser}
          isOpenChangePassword={isOpenChangePassword}
          onOpenChangePassword={onOpenChangePassword}
          onCloseChangePassword={onCloseChangePassword}
          handleChangePassword={handleChangePassword}
          errorUpdateUser={errorUpdateUser}
          setErrorUpdateUser={setErrorUpdateUser}
          errorChangePassword={errorChangePassword}
          setErrorChangePassword={setErrorChangePassword}
          errorRemoveUser={errorRemoveUser}
        />
      </>
      <Box flex="1" p={4} bg="gray.200">
        <Flex justify="space-between" align="center" mb={6}>
          <FilterControls
            filters={filters}
            onFilterChange={handleFilterChange}
          />
          <Flex align="center" position="relative">
            <Avatar
              size="sm"
              mr={2}
              name={user.name}
              src="https://placehold.co/600x400/png"
            />
            <UserMenu
              userName={user.name}
              onOpenViewUser={onOpenViewUser}
              onOpenChangePassword={onOpenChangePassword}
              onOpenUpdateUser={onOpenUpdateUser}
              onOpenRemoveUser={onOpenRemoveUser}
              onOpenSignOut={onOpenSignOut}
            />
          </Flex>
        </Flex>
        <Grid templateColumns="repeat(auto-fill, minmax(300px, 1fr))" gap={4}>
          {tasks.tasks.length > 0 ? (
            tasks.tasks.map((task) => <TaskCard key={task.id} task={task} />)
          ) : (
            <NoTasksMessage />
          )}
        </Grid>
        <Flex justify="flex-end" mt={10}>
          <Box textAlign="right">
            <Pagination
              ITEMS_PER_PAGE={itemsPerPage}
              currentPage={currentPage}
              totalPages={totalPages}
              handlePageChange={handlePageChange}
              totalItems={tasks.total}
            />
          </Box>
        </Flex>
      </Box>
    </>
  );
};

export default TaskList;
