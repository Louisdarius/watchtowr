import { Task, TaskStatusEnum } from "@/types/types";
import {
  Box,
  Text,
  Badge,
  IconButton,
  Flex,
  useDisclosure,
} from "@chakra-ui/react";
import { FaIndent, FaRegEdit, FaTrash } from "react-icons/fa";
import { useCallback, useState } from "react";
import { useMutation } from "@apollo/client";
import { RemoveTask, UpdateTask } from "@/graphql/mutations";
import { actionMessageError } from "@/constants/defaultValues";
import { TaskModal } from "./TaskModal";
import { FormatDueDate } from "../dateFormat/DateFormat";

const priorityColors = {
  LOW: "green",
  MEDIUM: "orange",
  HIGH: "red",
};

type TaskCardProps = {
  task: Task;
};

const TaskCard: React.FC<TaskCardProps> = ({ task }) => {
  const [errorDeleteTask, setErrorDeleteTask] = useState<string>("");
  const [errorUpdateTask, setErrorUpdateTask] = useState<string>("");
  const {
    isOpen: isOpenRemoveTask,
    onOpen: onOpenRemoveTask,
    onClose: onCloseRemoveTask,
  } = useDisclosure();

  const {
    isOpen: isOpenViewTask,
    onOpen: onOpenViewTask,
    onClose: onCloseViewTask,
  } = useDisclosure();

  const {
    isOpen: isOpenUpdateTask,
    onOpen: onOpenUpdateTask,
    onClose: onCloseUpdateTask,
  } = useDisclosure();

  const [updateTask] = useMutation(UpdateTask);

  const handleUpdateTask = useCallback(
    async (values: Task) => {
      try {
        await updateTask({ variables: values });
        setErrorUpdateTask("");
        onCloseUpdateTask();
      } catch (err) {
        setErrorUpdateTask(actionMessageError);
        console.error("Error creating task:", err);
      }
    },
    [updateTask, onCloseUpdateTask]
  );

  const [removeTask] = useMutation(RemoveTask);

  const handleRemoveTask = useCallback(
    async (id: number) => {
      try {
        await removeTask({ variables: { id } });
        setErrorDeleteTask("");
        onCloseRemoveTask();
      } catch (err) {
        setErrorDeleteTask(actionMessageError);
        console.error("Error creating task:", err);
      }
    },
    [removeTask, onCloseRemoveTask]
  );

  return (
    <Box
      p={4}
      boxShadow="md"
      borderRadius="lg"
      bg="white"
      height={250}
      display="flex"
      flexDirection="column"
    >
      <>
        <TaskModal
          task={task}
          isOpenRemoveTask={isOpenRemoveTask}
          onCloseRemoveTask={onCloseRemoveTask}
          onOpenRemoveTask={onOpenRemoveTask}
          handleRemoveTask={handleRemoveTask}
          errorDeleteTask={errorDeleteTask}
          isOpenViewTask={isOpenViewTask}
          onOpenViewTask={onOpenViewTask}
          onCloseViewTask={onCloseViewTask}
          isOpenUpdateTask={isOpenUpdateTask}
          onOpenUpdateTask={onOpenUpdateTask}
          onCloseUpdateTask={onCloseUpdateTask}
          errorUpdateTask={errorUpdateTask}
          handleUpdateTask={handleUpdateTask}
          setErrorUpdateTask={setErrorUpdateTask}
        />
      </>

      <Flex justify="space-between" align="center" mb={2}>
        <Text fontWeight="bold">
          {task.title.toString().length > 20
            ? `${task.title.substring(0, 20)}...`
            : task.title}
        </Text>
        <Badge colorScheme={priorityColors[task.priority]}>
          {task.priority} {task.id}
        </Badge>
      </Flex>
      <Text fontSize="sm" color="gray.600" mb={4}>
        {task.description.toString().length > 100
          ? `${task.description.substring(0, 100)}...`
          : task.description}
      </Text>
      <Flex justify="space-between" align="center" mt="auto">
        <Text fontSize="xs" color="gray.500">
          {task.status === TaskStatusEnum.done
            ? TaskStatusEnum.done
            : FormatDueDate(task.due_date)}
        </Text>
        <Flex gap={2}>
          <IconButton
            onClick={onOpenViewTask}
            aria-label="View"
            size="sm"
            color="green.300"
            bg="gray"
          >
            <FaIndent />
          </IconButton>
          <IconButton
            onClick={onOpenUpdateTask}
            aria-label="Edit"
            size="sm"
            color="blue.800"
            bg="gray"
          >
            <FaRegEdit />
          </IconButton>
          <IconButton
            onClick={onOpenRemoveTask}
            aria-label="Remove"
            size="sm"
            color="red"
            bg="gray"
          >
            <FaTrash />
          </IconButton>
        </Flex>
      </Flex>
    </Box>
  );
};

export default TaskCard;
