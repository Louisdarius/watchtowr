import { PriorityEnum, SidebarTask, TaskStatusEnum } from "@/types/types";
import { Dayjs } from "dayjs";
import {
  Box,
  Heading,
  Button,
  VStack,
  StatGroup,
  useDisclosure,
} from "@chakra-ui/react";
import { Form, Formik } from "formik";
import { ChakraModal } from "../modal/Modal";
import { ChakraTextarea } from "../textarea/Textarea";
import { ChakraInput } from "../input/Input";
import { GlobalSelect } from "../globalSelect/GlobalSelect";
import { CreateTask } from "@/graphql/mutations";
import { useMutation, useQuery, useSubscription } from "@apollo/client";
import { addOrUpdateTaskForm } from "../formValidation/formValidation";
import { SingleDatePicker } from "../datePicker/datePicker";
import { useCallback, useEffect, useMemo, useState } from "react";
import { TaskStat } from "./TaskStat";
import { actionMessageError } from "@/constants/defaultValues";
import { ChakraAlertDescription } from "../alertDescription/AlertDescription";
import { UserTotalTasks } from "@/graphql/queries";
import { TaskCreated, TaskDeleted, TaskUpdated } from "@/graphql/subscriptions";

const Sidebar = ({ name, user }: SidebarTask) => {
  const [tasktotal, setTaskTotal] = useState({
    total: 0,
    todo: 0,
    completed: 0,
    inProgress: 0,
  });
  const { loading, data, refetch } = useQuery(UserTotalTasks, {
    variables: {},
    fetchPolicy: "no-cache",
  });

  // Subscription for deleting task
  useSubscription(TaskDeleted, {
    onData: (res) => {
      if (
        res.data?.data?.taskDeleted &&
        res.data?.data?.taskDeleted.user_id === user.id
      ) {
        refetch();
      }
    },
  });

  // Subscription for new task creation
  useSubscription(TaskCreated, {
    onData: (res) => {
      if (
        res.data?.data?.taskCreated &&
        res.data?.data?.taskCreated.user_id === user.id
      ) {
        refetch();
      }
    },
  });

  // Subscription for new task updated
  useSubscription(TaskUpdated, {
    onData: (res) => {
      if (
        res.data?.data?.taskUpdated &&
        res.data?.data?.taskUpdated.user_id === user.id
      ) {
        refetch();
      }
    },
  });

  useEffect(() => {
    let isSubscribed = true;
    if (!loading && data && isSubscribed) {
      setTaskTotal(data.userTotalTasks);
    }
    return () => {
      isSubscribed = false;
    };
  }, [data, loading]);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [errorCreateTask, setErrorCreateTask] = useState<string>("");

  const statuses = useMemo(
    () => [
      { value: TaskStatusEnum.todo, label: "Todo" },
      { value: TaskStatusEnum.inProgress, label: "In Progress" },
      { value: TaskStatusEnum.done, label: "Done" },
    ],
    []
  );

  const priorities = useMemo(
    () => [
      { value: PriorityEnum.low, label: "Low" },
      { value: PriorityEnum.medium, label: "Medium" },
      { value: PriorityEnum.hign, label: "High" },
    ],
    []
  );

  const [createTask] = useMutation(CreateTask);

  const handleCreateTask = useCallback(
    async (values: {
      title: string;
      description: string;
      priority: PriorityEnum;
      status: TaskStatusEnum;
      user_id: number;
      due_date: Date | null;
    }) => {
      try {
        await createTask({ variables: values });
        setErrorCreateTask("");
        onClose();
      } catch (err) {
        setErrorCreateTask(actionMessageError);
        console.error("Error creating task:", err);
      }
    },
    [createTask, onClose]
  );

  return (
    <>
      {isOpen && (
        <Formik
          validationSchema={addOrUpdateTaskForm}
          initialValues={{
            title: "",
            description: "",
            priority: PriorityEnum.low,
            status: TaskStatusEnum.todo,
            due_date: null,
            user_id: user.id,
          }}
          onSubmit={handleCreateTask}
        >
          {({ handleChange, handleSubmit, setFieldValue, values, errors }) => (
            <ChakraModal
              header="Add Task"
              isOpen={isOpen}
              onOpen={onOpen}
              onClose={onClose}
              onClickMessage="Create"
              onClick={handleSubmit}
            >
              <Form>
                {errorCreateTask && (
                  <ChakraAlertDescription
                    message={errorCreateTask}
                    status="error"
                  />
                )}

                <GlobalSelect
                  name="status"
                  id="status"
                  label="Status"
                  options={statuses}
                  required
                  onChange={(selected) =>
                    selected && setFieldValue("status", selected.value)
                  }
                  value={statuses.find(
                    (status) => status.value === values.status
                  )}
                />

                <GlobalSelect
                  name="priority"
                  id="priority"
                  label="Priority"
                  options={priorities}
                  required
                  onChange={(selected) =>
                    selected && setFieldValue("priority", selected.value)
                  }
                  value={priorities.find(
                    (priority) => priority.value === values.priority
                  )}
                />

                <Box marginBottom={4}>
                  <ChakraInput
                    label="Title"
                    required
                    name="title"
                    id="title"
                    placeholder="Title..."
                    error={errors.title}
                    onChange={handleChange}
                    onChangeCapture={() =>
                      errorCreateTask && setErrorCreateTask("")
                    }
                  />
                </Box>

                <Box marginBottom={4}>
                  <SingleDatePicker
                    id="due_date"
                    name="due_date"
                    label="Due Date"
                    required
                    error={
                      typeof errors.due_date === "string"
                        ? errors.due_date
                        : undefined
                    }
                    onChange={(date: Dayjs) => {
                      setFieldValue("due_date", date?.toDate() || null);
                      if (errorCreateTask) setErrorCreateTask("");
                    }}
                  />
                </Box>

                <ChakraTextarea
                  required
                  name="description"
                  id="description"
                  label="Description"
                  placeholder="Description..."
                  onChangeCapture={() =>
                    errorCreateTask && setErrorCreateTask("")
                  }
                />
              </Form>
            </ChakraModal>
          )}
        </Formik>
      )}

      <Box w="250px" p={4} bg="white" boxShadow="md">
        <Heading size="md" mb={4} fontWeight="bold">
          {name || "_"}
        </Heading>
        <VStack align="stretch">
          <StatGroup mt={4}>
            <TaskStat
              label="Total Tasks"
              value={tasktotal.total}
              color="blue"
            />
            <TaskStat label="Todo" value={tasktotal.todo} color="violet" />
          </StatGroup>
          <StatGroup mt={4}>
            <TaskStat
              label="In Progress"
              value={tasktotal.inProgress}
              color="orange"
            />
            <TaskStat
              label="Completed"
              value={tasktotal.completed}
              color="green"
            />
          </StatGroup>

          <Button onClick={onOpen} colorScheme="red" width="full" mt={6}>
            Add a new task
          </Button>
        </VStack>
      </Box>
    </>
  );
};

export default Sidebar;
