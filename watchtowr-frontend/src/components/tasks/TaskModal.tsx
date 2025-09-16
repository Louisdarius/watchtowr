import { Box, Text } from "@chakra-ui/react";
import { ChakraModal } from "../modal/Modal";
import { Form, Formik } from "formik";
import { GlobalSelect } from "../globalSelect/GlobalSelect";
import { ChakraInput } from "../input/Input";
import { ChakraTextarea } from "../textarea/Textarea";
import { addOrUpdateTaskForm } from "../formValidation/formValidation";
import dayjs, { Dayjs } from "dayjs";
import { SingleDatePicker } from "../datePicker/datePicker";
import { ChakraAlertDialog } from "../alertDialog/AlertDialog";
import { ChakraAlertDescription } from "../alertDescription/AlertDescription";
import { PriorityEnum, Task, TaskStatusEnum } from "@/types/types";

interface UserProfileModalProps {
  task: Task;
  isOpenRemoveTask: boolean;
  onCloseRemoveTask: () => void;
  onOpenRemoveTask: () => void;
  handleRemoveTask: (id: number) => void;
  errorDeleteTask: string;
  isOpenViewTask: boolean;
  onOpenViewTask: () => void;
  onCloseViewTask: () => void;
  isOpenUpdateTask: boolean;
  onOpenUpdateTask: () => void;
  onCloseUpdateTask: () => void;
  errorUpdateTask: string;
  handleUpdateTask: (value: Task) => void;
  setErrorUpdateTask: (value: string) => void;
}
export const TaskModal = ({
  task,
  isOpenRemoveTask,
  onCloseRemoveTask,
  onOpenRemoveTask,
  handleRemoveTask,
  errorDeleteTask,
  isOpenViewTask,
  onOpenViewTask,
  onCloseViewTask,
  isOpenUpdateTask,
  onOpenUpdateTask,
  onCloseUpdateTask,
  errorUpdateTask,
  handleUpdateTask,
  setErrorUpdateTask,
}: UserProfileModalProps) => {
  const statuses = [
    { value: TaskStatusEnum.todo, label: "Todo" },
    { value: TaskStatusEnum.inProgress, label: "In Progress" },
    { value: TaskStatusEnum.done, label: "Done" },
  ];

  const priorities = [
    { value: PriorityEnum.low, label: "Low" },
    { value: PriorityEnum.medium, label: "Medium" },
    { value: PriorityEnum.hign, label: "High" },
  ];
  return (
    <>
      {isOpenRemoveTask && (
        <ChakraAlertDialog
          isOpen={isOpenRemoveTask}
          onOpen={onOpenRemoveTask}
          onClose={onCloseRemoveTask}
          header={`Delete ${task.title} Task`}
          onClick={() => handleRemoveTask(task.id)}
        >
          <Text>Are you sure? You can't undo this action afterwards.</Text>

          {errorDeleteTask && (
            <ChakraAlertDescription message={errorDeleteTask} status="error" />
          )}
        </ChakraAlertDialog>
      )}

      {isOpenViewTask && (
        <ChakraModal
          header={task.title}
          isOpen={isOpenViewTask}
          onOpen={onOpenViewTask}
          onClose={onCloseViewTask}
          onClickMessage="Close"
          onClick={onCloseViewTask}
        >
          <Text>{task.description}</Text>
        </ChakraModal>
      )}

      {isOpenUpdateTask && (
        <Formik
          form
          validationSchema={addOrUpdateTaskForm}
          initialValues={{
            ...task,
          }}
          onSubmit={handleUpdateTask}
          enableReinitialize
        >
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            setFieldValue,
            values,
            errors,
          }) => (
            <ChakraModal
              header="Edit Task"
              isOpen={isOpenUpdateTask}
              onOpen={onOpenUpdateTask}
              onClose={onCloseUpdateTask}
              onClickMessage="Update"
              onClick={handleSubmit}
            >
              <Form>
                {errorUpdateTask && (
                  <ChakraAlertDescription
                    message={errorUpdateTask}
                    status="error"
                  />
                )}
                <GlobalSelect
                  name="status"
                  id="status"
                  label="Status"
                  options={statuses}
                  required
                  onChange={(
                    selected: { value: string; label: string } | null
                  ) => selected && setFieldValue(`status`, selected.value)}
                  value={statuses.find(
                    (status: { value: string }) =>
                      status.value === values.status
                  )}
                />

                <GlobalSelect
                  name="priority"
                  id="priority"
                  label="Priority"
                  options={priorities}
                  required
                  onChange={(
                    selected: { value: string; label: string } | null
                  ) => selected && setFieldValue(`priority`, selected.value)}
                  value={priorities.find(
                    (priority: { value: string }) =>
                      priority.value === values.priority
                  )}
                />

                <Box marginBottom={4}>
                  <ChakraInput
                    label="Tile"
                    required
                    name="title"
                    id="title"
                    error={errors.description}
                    onBlur={handleBlur("title")}
                    onChange={handleChange("title")}
                    onChangeCapture={() =>
                      errorUpdateTask && setErrorUpdateTask("")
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
                    defaultPickerValue={dayjs(values.due_date, "YYYY-MM-DD")}
                    onChange={(date: Dayjs) => {
                      setFieldValue("due_date", date?.toDate() || null);
                      if (errorUpdateTask) setErrorUpdateTask("");
                    }}
                  />
                </Box>

                <ChakraTextarea
                  name="description"
                  id="description"
                  label="description"
                  onChangeCapture={() =>
                    errorUpdateTask && setErrorUpdateTask("")
                  }
                />
              </Form>
            </ChakraModal>
          )}
        </Formik>
      )}
    </>
  );
};
