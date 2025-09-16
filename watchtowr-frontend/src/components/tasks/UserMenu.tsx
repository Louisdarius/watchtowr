import { Button, Menu, MenuButton, MenuList, MenuItem } from "@chakra-ui/react";
import { ChevronDownIcon } from "@chakra-ui/icons";

interface UserMenuProps {
  userName: string;
  onOpenViewUser: () => void;
  onOpenChangePassword: () => void;
  onOpenUpdateUser: () => void;
  onOpenRemoveUser: () => void;
  onOpenSignOut: () => void;
}

export const UserMenu = ({
  userName,
  onOpenViewUser,
  onOpenChangePassword,
  onOpenUpdateUser,
  onOpenRemoveUser,
  onOpenSignOut,
}: UserMenuProps) => {
  const displayName =
    userName?.length > 15 ? `${userName?.substring(0, 15)}...` : userName;

  return (
    <Menu>
      <MenuButton size="sm" as={Button} rightIcon={<ChevronDownIcon />}>
        {displayName}
      </MenuButton>
      <MenuList
        zIndex="popover"
        top="100%"
        mt={2}
        bg="white"
        boxShadow="md"
        borderRadius="md"
        width="auto"
      >
        <MenuItem onClick={onOpenViewUser}>View Profile</MenuItem>
        <MenuItem onClick={onOpenChangePassword}>Change Password</MenuItem>
        <MenuItem onClick={onOpenUpdateUser}>Edit User</MenuItem>
        <MenuItem
          onClick={onOpenRemoveUser}
          color="fg.error"
          _hover={{ bg: "bg.error", color: "fg.error" }}
        >
          Delete User
        </MenuItem>
        <MenuItem onClick={onOpenSignOut}>Sign Out</MenuItem>
      </MenuList>
    </Menu>
  );
};
