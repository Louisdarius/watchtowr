import { Box, Text } from "@chakra-ui/react";
import { ChangeActiveUserPassword, User } from "../../types/types";
import { Form, Formik } from "formik";
import { ChakraModal } from "../modal/Modal";
import { ChakraAlertDialog } from "../alertDialog/AlertDialog";
import { ChakraAlertDescription } from "../alertDescription/AlertDescription";
import { ChakraInput } from "../input/Input";
import {
  renameUserForm,
  resetActiveUserPasswordform,
} from "../formValidation/formValidation";

interface UserProfileModalProps {
  user: User;
  isOpenViewUser: boolean;
  onCloseViewUser: () => void;
  onOpenViewUser: () => void;
  isOpenSignOut: boolean;
  onOpenSignOut: () => void;
  onCloseSignOut: () => void;
  handleSignOut: () => void;
  isOpenRemoveUser: boolean;
  onOpenRemoveUser: () => void;
  onCloseRemoveUser: () => void;
  handleRemoveUser: () => void;
  isOpenUpdateUser: boolean;
  onOpenUpdateUser: () => void;
  onCloseUpdateUser: () => void;
  handleUpdateUser: (values: User) => void;
  isOpenChangePassword: boolean;
  onOpenChangePassword: () => void;
  onCloseChangePassword: () => void;
  handleChangePassword: (values: ChangeActiveUserPassword) => void;
  errorUpdateUser: string;
  setErrorUpdateUser: (value: string) => void;
  errorChangePassword: string;
  setErrorChangePassword: (value: string) => void;
  errorRemoveUser: string;
}

export const UserProfileModal = ({
  user,
  isOpenViewUser,
  onCloseViewUser,
  onOpenViewUser,
  isOpenSignOut,
  onOpenSignOut,
  onCloseSignOut,
  handleSignOut,
  isOpenRemoveUser,
  onOpenRemoveUser,
  onCloseRemoveUser,
  handleRemoveUser,
  isOpenUpdateUser,
  onOpenUpdateUser,
  onCloseUpdateUser,
  handleUpdateUser,
  isOpenChangePassword,
  onOpenChangePassword,
  onCloseChangePassword,
  handleChangePassword,
  errorUpdateUser,
  setErrorUpdateUser,
  errorChangePassword,
  setErrorChangePassword,
  errorRemoveUser,
}: UserProfileModalProps) => {
  return (
    <>
      {isOpenViewUser && (
        <ChakraModal
          header="User Profile"
          isOpen={isOpenViewUser}
          onOpen={onOpenViewUser}
          onClose={onCloseViewUser}
          onClickMessage="Close"
          onClick={onCloseViewUser}
        >
          <Box>
            <Text>Name: {user.name}</Text>
            <Text>Email: {user.email} </Text>
            <Text>Status: {user.status} </Text>
            <Text>Role: {user.role} </Text>
          </Box>
        </ChakraModal>
      )}

      {isOpenRemoveUser && (
        <ChakraAlertDialog
          isOpen={isOpenRemoveUser}
          onOpen={onOpenRemoveUser}
          onClose={onCloseRemoveUser}
          header={`Delete User`}
          onClick={handleRemoveUser}
        >
          <Text>Are you sure? You can't undo this action afterwards.</Text>

          {errorRemoveUser && (
            <ChakraAlertDescription message={errorRemoveUser} status="error" />
          )}
        </ChakraAlertDialog>
      )}

      {isOpenSignOut && (
        <ChakraAlertDialog
          isOpen={isOpenSignOut}
          onOpen={onOpenSignOut}
          onClose={onCloseSignOut}
          header={`Sign Out`}
          onClick={handleSignOut}
        >
          <Text>Are you sure you want to sign out?.</Text>
        </ChakraAlertDialog>
      )}

      {isOpenUpdateUser && (
        <Formik
          form
          validationSchema={renameUserForm}
          initialValues={{
            ...user,
          }}
          onSubmit={handleUpdateUser}
          enableReinitialize
        >
          {({ handleChange, handleBlur, handleSubmit }) => (
            <ChakraModal
              header="Edit user"
              isOpen={isOpenUpdateUser}
              onOpen={onOpenUpdateUser}
              onClose={onCloseUpdateUser}
              onClickMessage="Update"
              onClick={handleSubmit}
            >
              <Form>
                {errorUpdateUser && (
                  <ChakraAlertDescription
                    message={errorUpdateUser}
                    status="error"
                  />
                )}

                <Box marginBottom={4}>
                  <ChakraInput
                    label="Name"
                    required
                    name="name"
                    id="name"
                    onBlur={handleBlur("name")}
                    onChange={handleChange("name")}
                    onChangeCapture={() =>
                      errorUpdateUser && setErrorUpdateUser("")
                    }
                  />
                </Box>
              </Form>
            </ChakraModal>
          )}
        </Formik>
      )}

      {isOpenChangePassword && (
        <Formik
          form
          validationSchema={resetActiveUserPasswordform}
          initialValues={{
            password: "",
            confirmPassword: "",
            currentPassword: "",
          }}
          onSubmit={handleChangePassword}
          enableReinitialize
        >
          {({ handleChange, handleSubmit, errors }) => (
            <ChakraModal
              header="Change Password"
              isOpen={isOpenChangePassword}
              onOpen={onOpenChangePassword}
              onClose={onCloseChangePassword}
              onClickMessage="Change Password"
              onClick={handleSubmit}
            >
              <Form>
                {errorChangePassword && (
                  <ChakraAlertDescription
                    message={errorChangePassword}
                    status="error"
                  />
                )}

                <Box marginBottom={4}>
                  <ChakraInput
                    label="Current Password"
                    // type="password"
                    required
                    name="currentPassword"
                    id="currentPassword"
                    placeholder="Current Password..."
                    error={errors.currentPassword}
                    isPasswordField
                    onChange={handleChange}
                    onChangeCapture={() =>
                      errorChangePassword && setErrorChangePassword("")
                    }
                  />
                </Box>
                <Box marginBottom={4}>
                  <ChakraInput
                    label="New Password"
                    required
                    name="password"
                    id="password"
                    placeholder="Password..."
                    error={errors.password}
                    isPasswordField
                    onChange={handleChange}
                    onChangeCapture={() =>
                      errorChangePassword && setErrorChangePassword("")
                    }
                  />
                </Box>
                <Box marginBottom={4}>
                  <ChakraInput
                    label="Confirm Password"
                    required
                    name="confirmPassword"
                    id="password"
                    placeholder="Confirm Password..."
                    error={errors.confirmPassword}
                    isPasswordField
                    onChange={handleChange}
                    onChangeCapture={() =>
                      errorChangePassword && setErrorChangePassword("")
                    }
                  />
                </Box>
              </Form>
            </ChakraModal>
          )}
        </Formik>
      )}
    </>
  );
};
