import { DatePicker } from "antd";
import { FormControl, FormLabel, FormErrorMessage } from "@chakra-ui/react";
import { Dayjs } from "dayjs";

interface DatePickerProps {
  name?: string;
  id?: string;
  label?: string;
  onChange?: (date: Dayjs, dateString: string | string[]) => void;
  disabled?: boolean;
  defaultPickerValue?: Dayjs;
  className?: string;
  error?: string;
  required?: boolean;
}

const dateFormat = "DD/MM/YYYY";

export const SingleDatePicker = ({
  className,
  label,
  id = "singleDate",
  error,
  name = "",
  disabled,
  onChange,
  defaultPickerValue,
  required,
}: DatePickerProps) => {
  return (
    <FormControl isInvalid={!!error} className={className}>
      {label && (
        <FormLabel htmlFor={id || name}>
          {label} {required && <span style={{ color: "red" }}>*</span>}
        </FormLabel>
      )}
      <DatePicker
        disabled={disabled}
        id={id}
        name={name}
        onChange={onChange}
        format={dateFormat}
        defaultValue={defaultPickerValue}
        style={{ width: "100%" }}
        getPopupContainer={(trigger) => trigger.parentElement!} // 👈 FIXED Z-INDEX ISSUE
      />
      {error && <FormErrorMessage>{error}</FormErrorMessage>}
    </FormControl>
  );
};
