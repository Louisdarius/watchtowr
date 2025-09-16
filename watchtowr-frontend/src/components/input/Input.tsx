import {
  Input,
  FormControl,
  FormLabel,
  FormErrorMessage,
  InputGroup,
  InputRightElement,
  Button,
} from "@chakra-ui/react";
import { useField } from "formik";
import { useState } from "react";

interface InputProps {
  type?: string;
  name: string;
  id?: string;
  placeholder?: string;
  label?: string;
  size?: string;
  disabled?: boolean;
  className?: string;
  min?: number;
  required?: boolean;
  max?: number;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  autoCapitalize?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  autoCorrect?: string;
  value?: string | number;
  error?: string;
  style?: React.CSSProperties;
  isPasswordField?: boolean;
  onChangeCapture?: (e: React.FormEvent<HTMLInputElement>) => void;
}

export function ChakraInput({
  type = "text",
  name,
  id,
  placeholder = "Text...",
  label,
  size,
  disabled,
  className,
  min,
  required,
  max,
  isPasswordField,
  onBlur,
  autoCapitalize,
  onChange,
  autoCorrect,
  style,
  onChangeCapture,
}: InputProps) {
  const [field, meta] = useField(name);
  const isInvalid = Boolean(meta.error && meta.touched);
  const [show, setShow] = useState(false);
  const handleClick = () => setShow(!show);

  return (
    <FormControl isInvalid={isInvalid} className={className}>
      {label && (
        <FormLabel htmlFor={id || name}>
          {label} {required && <span style={{ color: "red" }}>*</span>}
        </FormLabel>
      )}

      <InputGroup size="md">
        <Input
          bg="white"
          {...field}
          id={id}
          type={show ? "password" : `${type}`}
          //   type={type}
          name={name}
          placeholder={placeholder}
          size={size}
          disabled={disabled}
          min={min}
          max={max}
          onBlur={onBlur}
          autoCapitalize={autoCapitalize}
          onChange={onChange}
          autoCorrect={autoCorrect}
          onChangeCapture={onChangeCapture}
          sx={style}
        />
        (
        <InputRightElement width="4.5rem">
          {isPasswordField && (
            <Button h="1.75rem" size="sm" onClick={handleClick}>
              {show ? "Show" : "Hide"}
            </Button>
          )}
        </InputRightElement>
        )
      </InputGroup>

      {isInvalid && <FormErrorMessage>{meta.error}</FormErrorMessage>}
    </FormControl>
  );
}
