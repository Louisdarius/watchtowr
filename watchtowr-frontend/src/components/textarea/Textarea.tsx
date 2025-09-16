import {
  Textarea,
  FormControl,
  FormLabel,
  FormErrorMessage,
} from "@chakra-ui/react";
import { useField } from "formik";

interface TextareaProps {
  name: string;
  id?: string;
  placeholder?: string;
  label?: string;
  disabled?: boolean;
  rows?: number;
  className?: string;
  style?: React.CSSProperties;
  playlistModalStyle?: string;
  required?: boolean;
  onChangeCapture?: (e: React.FormEvent<HTMLTextAreaElement>) => void;
}

export function ChakraTextarea({
  name,
  id,
  placeholder,
  label,
  disabled,
  rows = 2,
  className,
  style,
  playlistModalStyle,
  required,
  onChangeCapture,
}: TextareaProps) {
  const [field, meta] = useField(name);
  const isInvalid = Boolean(meta.error && meta.touched);

  return (
    <FormControl isInvalid={isInvalid} className={className}>
      {label && (
        <FormLabel htmlFor={id || name}>
          {label} {required && <span style={{ color: "red" }}>*</span>}
        </FormLabel>
      )}
      <Textarea
        {...field}
        id={id}
        name={name}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
        onChangeCapture={onChangeCapture}
        sx={style}
        className={playlistModalStyle}
      />
      {isInvalid && <FormErrorMessage>{meta.error}</FormErrorMessage>}
    </FormControl>
  );
}
