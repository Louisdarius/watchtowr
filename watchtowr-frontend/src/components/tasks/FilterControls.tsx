import { Box, Flex } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { PriorityEnum, TaskStatusEnum } from "../../types/types";
import { Form, Formik } from "formik";
import { SearchInput } from "../searchbar/SearchBar";
import { GlobalSelect } from "../globalSelect/GlobalSelect";

export const FilterControls = ({
  filters,
  onFilterChange,
}: {
  filters: { status: string; priority: string; search: string };
  onFilterChange: (key: string, value: string) => void;
}) => {
  const [localFilters, setLocalFilters] = useState(filters);

  // Debounce search input (Waits 500ms after user stops typing)
  useEffect(() => {
    const handler = setTimeout(() => {
      onFilterChange("search", localFilters.search);
    }, 500);

    return () => clearTimeout(handler);
  }, [localFilters.search, onFilterChange]);

  const statuses = [
    { value: "all", label: "All Statuses" },
    { value: TaskStatusEnum.todo, label: "Todo" },
    { value: TaskStatusEnum.inProgress, label: "In Progress" },
    { value: TaskStatusEnum.done, label: "Done" },
  ];

  const priorities = [
    { value: "all", label: "All Priorities" },
    { value: PriorityEnum.low, label: "Low" },
    { value: PriorityEnum.medium, label: "Medium" },
    { value: PriorityEnum.hign, label: "High" },
  ];

  return (
    <Formik initialValues={filters} enableReinitialize onSubmit={() => {}}>
      {({ values, setFieldValue }) => (
        <Form>
          <Flex>
            <Box marginRight={5}>
              <SearchInput
                searchValue={localFilters.search}
                handleInputChange={(e) => {
                  setLocalFilters((prev) => ({
                    ...prev,
                    search: e.target.value,
                  }));
                  setFieldValue("search", e.target.value);
                }}
                clearSearch={() => {
                  setLocalFilters((prev) => ({ ...prev, search: "" }));
                  setFieldValue("search", "");
                }}
                showClearBtn={localFilters.search.length > 0}
              />
            </Box>

            <Box marginRight={5} width={180}>
              <GlobalSelect
                name="status"
                options={statuses}
                value={statuses.find((s) => s.value === values.status)}
                onChange={(selected) => {
                  const newValue = selected?.value || "all";
                  setFieldValue("status", newValue);
                  onFilterChange("status", newValue);
                }}
              />
            </Box>

            <Box width={180}>
              <GlobalSelect
                name="priority"
                options={priorities}
                value={priorities.find((p) => p.value === values.priority)}
                onChange={(selected) => {
                  const newValue = selected?.value || "all";
                  setFieldValue("priority", newValue);
                  onFilterChange("priority", newValue);
                }}
              />
            </Box>
          </Flex>
        </Form>
      )}
    </Formik>
  );
};
