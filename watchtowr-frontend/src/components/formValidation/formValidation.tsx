import * as yup from "yup";

export const addOrUpdateTaskForm = yup.object().shape({
  title: yup.string().required("Title is required"),
  description: yup.string().required("Description is required"),
  due_date: yup.string().required("Due Date is required"),
});

/**
 * login form validation
 */
export const loginForm = yup.object().shape({
  email: yup
    .string()
    .email("Invalid email address")
    .required("Email is required"),
  password: yup.string().required("Password is required"),
});

/**
 * register form validation
 */
export const registerForm = yup.object().shape({
  name: yup.string().required(" Name is required"),
  email: yup
    .string()
    .email("Invalid email address")
    .required("Email is required"),
  password: yup.string().required("Password is required"),
});

export const renameUserForm = yup.object().shape({
  name: yup.string().required(" Name is required"),
});

/**
 * reset password form validation
 */
export const resetActiveUserPasswordform = yup.object().shape({
  currentPassword: yup.string().required("Current password is required"),
  password: yup
    .string()
    .required("New password is required")
    .min(12, "Password must be at least 12 characters long!")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{12,}$/,
      {
        message:
          "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character!",
      }
    ),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password"), undefined], "Passwords must match")
    .required("Confirm password is required"),
});
