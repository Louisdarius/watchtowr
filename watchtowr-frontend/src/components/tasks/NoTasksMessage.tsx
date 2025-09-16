import { Box, Text } from "@chakra-ui/react";

export const NoTasksMessage: React.FC = () => {
  return (
    <Box
      gridColumn="1 / -1"
      display="flex"
      justifyContent="center"
      alignItems="center"
      height="200px"
    >
      <Text>No task available</Text>
    </Box>
  );
};
