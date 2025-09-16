import { Flex } from "@chakra-ui/react";
import TaskList from "@/components/tasks/TaskList";
// import { useState } from "react";

const Layout = () => {
  return (
    <Flex>
      <TaskList />
    </Flex>
  );
};

export default Layout;
