import React from "react";
import {
  FaAngleDoubleLeft,
  FaAngleDoubleRight,
  FaAngleLeft,
  FaAngleRight,
} from "react-icons/fa";
import { Button, Box, Text } from "@chakra-ui/react";

interface PaginationProps {
  ITEMS_PER_PAGE: number;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  handlePageChange: (value: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
  ITEMS_PER_PAGE,
  currentPage,
  totalPages,
  totalItems,
  handlePageChange,
}) => {
  const startIndex = ITEMS_PER_PAGE * (currentPage - 1) + 1;
  const endIndex = Math.min(ITEMS_PER_PAGE * currentPage, totalItems);

  const navButtons = [
    {
      label: <FaAngleDoubleLeft />,
      page: 1,
      disabled: currentPage === 1,
    },
    {
      label: <FaAngleLeft />,
      page: currentPage - 1,
      disabled: currentPage === 1,
    },
    {
      label: <FaAngleRight />,
      page: currentPage + 1,
      disabled: currentPage === totalPages,
    },
    {
      label: <FaAngleDoubleRight />,
      page: totalPages,
      disabled: currentPage === totalPages,
    },
  ];

  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="flex-end"
      gap={4}
      mt={4}
    >
      {/* Display range and total count */}
      <Text fontSize="sm">
        {startIndex} to {endIndex} of {totalItems}
      </Text>

      {/* Navigation buttons */}
      <Box display="flex" gap={2}>
        {navButtons.map(({ label, page, disabled }, index) => (
          <Button
            key={index}
            variant="outline"
            onClick={() => handlePageChange(page)}
            isDisabled={disabled}
            size="sm"
            p={2}
          >
            {label}
          </Button>
        ))}
      </Box>

      {/* Current page display */}
      <Text fontSize="sm">
        Page {currentPage} of {totalPages}
      </Text>
    </Box>
  );
};

export default Pagination;
