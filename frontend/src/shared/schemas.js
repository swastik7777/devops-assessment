import * as Yup from "yup";
import { ROLE_OPTIONS } from "./constants";

export const UserRoleSchema = Yup.object({
  role: Yup.string()
    .oneOf(
      ROLE_OPTIONS.map((option) => option.value),
      "Invalid role"
    )
    .required("Role is required"),
});

export const createActivityFormSchema = Yup.object({
  name: Yup.string().required("Activity title is required"),
  description: Yup.string(),
  defaultPoints: Yup.number()
    .transform((value) => (isNaN(value) ? undefined : Math.floor(value)))
    .min(0, "Points cannot be negative")
    .typeError("Default points must be a number")
    .required("Default points are required it can be 0"),
});

export const AddUpdateBadgeSchema = Yup.object({
  name: Yup.string().required("Badge name is required"),
  criteria: Yup.string(),
  requiredPoints: Yup.number()
    .transform((value) => (isNaN(value) ? undefined : Math.floor(value)))
    .min(0, "Points cannot be negative")
    .typeError("Points must be a number"),
  icon: Yup.mixed().required("Icon is required"),
});

export const UserLoginSchema = Yup.object({
  username: Yup.string()
    .required("Username is required")
    .email("Invalid username"),
  password: Yup.string().required("Password is required"),
});

// export const SubmitActivityFormSchema = Yup.object({
//   activity: Yup.object().nullable().required("Activity is required"),
//   subactivity: Yup.object().nullable(),
//   description: Yup.string().required("Description is required"),
// });

export const SubmitActivityFormSchema = Yup.object({
  activity: Yup.object().nullable().required("Activity is required"),

  // subactivity: Yup.object().nullable(),
  subactivity: Yup.object()
    .nullable()
    .when("activity", {
      is: (activity) =>
        activity && activity.subactivities && activity.subactivities.length > 0,
      then: (schema) => schema.required("Sub-category is required"),
      otherwise: (schema) => schema.nullable(),
    }),

  description: Yup.string().required("Description is required"),

  isFile: Yup.boolean().required("Please specify if you're uploading a file"),

  link: Yup.string()
    .url("Please enter a valid URL")
    .when("isFile", {
      is: false,
      then: (schema) =>
        schema.required("URL is required or upload a file instead"),
      otherwise: (schema) => schema.optional(),
    }),

  file: Yup.mixed()
    .nullable()
    .when("isFile", {
      is: true,
      then: (schema) =>
        schema
          .required("File is required if no URL is provided")
          .test("fileType", "Only image files are allowed", (value) => {
            if (!value) return true; // Let required handle null/undefined
            return (
              value &&
              [
                "image/jpeg",
                "image/png",
                "image/gif",
                "image/webp",
                "image/svg+xml",
              ].includes(value.type)
            );
          })
          .test("fileSize", "File size must be less than 5MB", (value) => {
            if (!value) return true; // Let required handle null/undefined
            return value && value.size <= 5 * 1024 * 1024; // 5MB in bytes
          }),
      otherwise: (schema) => schema.notRequired(),
    }),

  // Custom validation to ensure either link or file is provided, but not both
}).test(
  "file-or-link",
  "Either a file or a link must be provided, but not both",
  (values) => {
    const { link, file } = values;
    if (!link && !file) return false; // At least one must be provided
    if (link && file) return false; // Only one is allowed
    return true; // Validation passes
  }
);

export const UserActivityFeedbackSchema = Yup.object({
  points: Yup.number()
    .required("Points are required")
    .transform((value) => (isNaN(value) ? undefined : Math.floor(value)))
    .min(0, "Points cannot be negative")
    .typeError("Points must be a number"),
  remark: Yup.string()
    .required("Remark is required")
    .max(500, "Remark cannot exceed 500 characters"),
});

export const TenantSchemaValidation = Yup.object({
  name: Yup.string().required("Tenant Name is required"),
  domain: Yup.string().required("Domain is required"),
});

export const CustomerSchemaValidation = Yup.object({
  first_name: Yup.string().required("Name is required"),
  last_name: Yup.string().required("Domain is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  tenant: Yup.string().required(),
});

export const ProjectSchemaValidation = Yup.object({
  name: Yup.string().required("Name is required"),
  description: Yup.string(),
  customer: Yup.string(),
});
