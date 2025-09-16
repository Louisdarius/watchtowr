import { ChakraAlertDescription } from "@/components/alertDescription/AlertDescription";
import {
  loginForm,
  registerForm,
} from "@/components/formValidation/formValidation";
import Cookies from "js-cookie";
import { ChakraInput } from "@/components/input/Input";
import { ChakraModal } from "@/components/modal/Modal";
import { actionMessageError, STATIC_CONTENT } from "@/constants/defaultValues";
import { CreateUser, SignIn } from "@/graphql/mutations";
import { useMutation } from "@apollo/client";
import { Box, Button, Flex, useDisclosure } from "@chakra-ui/react";
import { Form, Formik } from "formik";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login, userInfo } from "@/redux-toolkit/reducers/authSlice";
import { ChakraSpinner } from "@/components/spinner/Spinner";
import { RootState } from "@/redux-toolkit/store";
import { showIsLoading } from "@/redux-toolkit/reducers/loadingSlice";

interface AuthValues {
  email: string;
  password: string;
  name?: string;
}

const Unauthenticated = () => {
  const isLoading = useSelector(
    (state: RootState) => state.loadingSlice.isLoading
  );
  const dispatch = useDispatch();

  const {
    isOpen: isOpenSignIn,
    onOpen: onOpenSignIn,
    onClose: onCloseSignIn,
  } = useDisclosure();
  const [errorSignIn, setErrorSignIn] = useState<string>("");

  const {
    isOpen: isOpenCreateUser,
    onOpen: onOpenCreateUser,
    onClose: onCloseCreateUser,
  } = useDisclosure();
  const [errorCreateUser, setErrorCreateUser] = useState<string>("");

  const [signIn] = useMutation(SignIn);
  const [createUser] = useMutation(CreateUser);

  const handleSignIn = async (values: AuthValues) => {
    dispatch(showIsLoading(true));

    try {
      const response = await signIn({ variables: values });
      dispatch(showIsLoading(false));

      const { accessToken, refreshToken, user } = response.data.signIn;
      setTokens(accessToken, refreshToken, user);
    } catch (err) {
      setErrorSignIn("Invalid credential");
      console.error("Error creating task:", err);
      dispatch(showIsLoading(false));
    }
  };

  const handleCreateUser = async (values: AuthValues) => {
    try {
      const response = await createUser({ variables: values });

      const { accessToken, refreshToken, user } = response.data.createUser;

      setTokens(accessToken, refreshToken, user);
    } catch (err) {
      setErrorCreateUser(actionMessageError);
      console.error("Error creating task:", err);
    }
  };

  interface User {
    id: string;
    email: string;
    name?: string;
  }

  const setTokens = (accessToken: string, refreshToken: string, user: User) => {
    // // Set tokens in cookies
    Cookies.set(STATIC_CONTENT.WATCHTORW_ACCESS_TOKEN, accessToken, {
      secure: true,
      sameSite: "Strict",
    });
    Cookies.set(STATIC_CONTENT.WATCHTORW_REFRESH_TOKEN, refreshToken, {
      secure: true,
      sameSite: "Strict",
    });

    dispatch(login(true));
    dispatch(userInfo(user));

    setErrorSignIn("");
    onCloseSignIn();
  };

  return (
    <>
      {isOpenSignIn && (
        <Formik
          validationSchema={loginForm}
          initialValues={{
            email: "",
            password: "",
          }}
          onSubmit={handleSignIn}
        >
          {({ handleChange, handleSubmit, errors }) => (
            <ChakraModal
              header="Sign In"
              isOpen={isOpenSignIn}
              onOpen={onOpenSignIn}
              onClose={onCloseSignIn}
              onClickMessage="Sign in"
              onClick={handleSubmit}
            >
              <Form>
                {errorSignIn && (
                  <ChakraAlertDescription
                    message={errorSignIn}
                    status="error"
                  />
                )}

                <ChakraSpinner isLoading={isLoading} />

                <Box marginBottom={4}>
                  <ChakraInput
                    label="Email"
                    type="email"
                    required
                    name="email"
                    id="email"
                    placeholder="Email..."
                    error={errors.email}
                    onChange={handleChange}
                    onChangeCapture={() => errorSignIn && setErrorSignIn("")}
                  />
                </Box>

                <Box marginBottom={4}>
                  <ChakraInput
                    label="Password"
                    required
                    name="password"
                    id="password"
                    placeholder="Password..."
                    error={errors.password}
                    isPasswordField
                    onChange={handleChange}
                    onChangeCapture={() => errorSignIn && setErrorSignIn("")}
                  />
                </Box>
              </Form>
            </ChakraModal>
          )}
        </Formik>
      )}

      {isOpenCreateUser && (
        <Formik
          validationSchema={registerForm}
          initialValues={{
            name: "",
            email: "",
            password: "",
          }}
          onSubmit={handleCreateUser}
        >
          {({ handleChange, handleSubmit, errors }) => (
            <ChakraModal
              header="Register"
              isOpen={isOpenCreateUser}
              onOpen={onOpenCreateUser}
              onClose={onCloseCreateUser}
              onClickMessage="Register"
              onClick={handleSubmit}
            >
              <Form>
                {errorCreateUser && (
                  <ChakraAlertDescription
                    message={errorCreateUser}
                    status="error"
                  />
                )}

                <ChakraSpinner isLoading={isLoading} />

                <Box marginBottom={4}>
                  <ChakraInput
                    label="Name"
                    required
                    name="name"
                    id="name"
                    placeholder="Name..."
                    error={errors.email}
                    onChange={handleChange}
                    onChangeCapture={() =>
                      errorCreateUser && setErrorCreateUser("")
                    }
                  />
                </Box>

                <Box marginBottom={4}>
                  <ChakraInput
                    label="Email"
                    type="email"
                    required
                    name="email"
                    id="email"
                    placeholder="Email..."
                    error={errors.email}
                    onChange={handleChange}
                    onChangeCapture={() =>
                      errorCreateUser && setErrorCreateUser("")
                    }
                  />
                </Box>

                <Box marginBottom={4}>
                  <ChakraInput
                    label="Password"
                    required
                    name="password"
                    id="password"
                    placeholder="Password..."
                    error={errors.password}
                    isPasswordField
                    onChange={handleChange}
                    onChangeCapture={() =>
                      errorCreateUser && setErrorCreateUser("")
                    }
                  />
                </Box>
              </Form>
            </ChakraModal>
          )}
        </Formik>
      )}

      <Box
        marginTop={20}
        p={4}
        boxShadow="lg"
        borderRadius="md"
        bg="white"
        textAlign="center"
      >
        <Flex justify="center" gap={4}>
          <Button onClick={onOpenSignIn} colorScheme="blue" boxShadow="md">
            Sign in
          </Button>
          <Button onClick={onOpenCreateUser} colorScheme="teal" boxShadow="md">
            Create User
          </Button>
        </Flex>
      </Box>
    </>
  );
};

export default Unauthenticated;
