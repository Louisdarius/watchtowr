import {
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Icon,
  Box,
} from "@chakra-ui/react";
import { FaSearch, FaTimes } from "react-icons/fa";

interface SearchInputProps {
  searchValue: string;
  placeholder?: string;
  handleInputChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  showClearBtn: boolean;
  clearSearch: () => void;
}

export function SearchInput({
  searchValue,
  placeholder = "Search ...",
  handleInputChange,
  showClearBtn,
  clearSearch,
}: SearchInputProps) {
  return (
    <Box width="-moz-fit-content">
      <InputGroup>
        {/* Search Icon */}
        <InputLeftElement pointerEvents="none">
          <Icon as={FaSearch} color="gray.400" />
        </InputLeftElement>

        {/* Input Field */}
        <Input
          type="text"
          placeholder={placeholder}
          value={searchValue}
          onChange={handleInputChange}
          borderRadius="5px"
          height="38px"
          pl="40px"
          bg="white"
          focusBorderColor="none"
          _focus={{ boxShadow: "none", borderColor: "gray.300" }}
        />

        {/* Clear Button */}
        <InputRightElement width="3rem">
          {showClearBtn && (
            <Icon
              as={FaTimes}
              cursor="pointer"
              color="gray.500"
              onClick={clearSearch}
            />
          )}
        </InputRightElement>
      </InputGroup>
    </Box>
  );
}
