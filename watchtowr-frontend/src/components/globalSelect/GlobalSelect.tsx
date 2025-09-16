import { CSSProperties, ReactNode } from "react";
import { useField } from "formik";
import Select, { GroupBase, OptionsOrGroups } from "react-select";
import { Box, FormLabel, Text } from "@chakra-ui/react";

interface SelectProps {
  name?: string;
  id?: string;
  placeholder?: string;
  label?: string;
  options?: OptionsOrGroups<
    { value: string; label: string },
    GroupBase<{ value: string; label: string }>
  >;
  disabled?: boolean;
  style?: CSSProperties;
  onChange?: (event: { value: string; label: string } | null) => void;
  className?: ReactNode;
  value?: { value: string; label: string } | null;
  required?: boolean;
  isClearable?: boolean;
  isSearchable?: boolean;
  defaultValue?: { value: string; label: string } | null;
}

export function GlobalSelect({
  name = "",
  id,
  placeholder = "Please select",
  label,
  options,
  disabled,
  onChange,
  value,
  required,
  isClearable,
  isSearchable,
  defaultValue,
}: SelectProps) {
  const [field, meta] = useField(name);
  const isInvalid = meta.error && meta.touched;

  const chakraStyles = {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    control: (base: any, state: { isFocused: boolean }) => ({
      ...base,
      borderColor: isInvalid
        ? "red.500"
        : state.isFocused
        ? "blue.500"
        : "gray.300",
      boxShadow: state.isFocused ? "0 0 0 1px #3182ce" : "none",
      "&:hover": { borderColor: state.isFocused ? "blue.500" : "gray.400" },
    }),
  };

  return (
    <Box
      // isInvalid={isInvalid}
      // isDisabled={disabled}
      mb={4}
    >
      {label && (
        <FormLabel htmlFor={id || name}>
          {label} {required && <span style={{ color: "red" }}>*</span>}
        </FormLabel>
      )}

      <Select
        {...field}
        id={id}
        name={name}
        options={options}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        isDisabled={disabled}
        isClearable={isClearable}
        isSearchable={isSearchable}
        styles={chakraStyles}
        defaultValue={defaultValue}
      />

      {isInvalid && <Text>{meta.error}</Text>}
    </Box>
  );
}
