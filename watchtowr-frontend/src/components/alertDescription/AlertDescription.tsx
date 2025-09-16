import { Alert, AlertIcon, Box, Stack } from "@chakra-ui/react";

interface AlertDescriptionTaskProps {
  status: "error" | "success" | "warning" | "info";
  message: string;
}
export function ChakraAlertDescription({
  status = "info",
  message,
}: AlertDescriptionTaskProps) {
  return (
    <Box marginTop={2}>
      <Stack spacing={3}>
        <Alert status={status}>
          <AlertIcon />
          {message}
        </Alert>
      </Stack>
    </Box>
  );
}
