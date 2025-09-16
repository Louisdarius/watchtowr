import { Box, Spinner } from "@chakra-ui/react";

export function ChakraSpinner({ isLoading }: { isLoading: boolean }) {
  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      height="10px"
      minHeight="10px"
    >
      {isLoading && (
        <Spinner
          thickness="2px"
          speed="0.65s"
          emptyColor="gray.200"
          color="blue.500"
          size="md"
        />
      )}
    </Box>
  );
}
