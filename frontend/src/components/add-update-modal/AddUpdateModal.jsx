import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import { useDispatch } from "react-redux";
import { ROLE_OPTIONS } from "../../shared/constants";
import { capitalizeFirstLetter } from "../../utils/functions";
import InputContainer from "../form-fields/InputContainer";
import DropdownContainer from "../form-fields/DropdownContainer";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const AddUpdateModal = ({
  initailFormValues,
  formValidationSchema,
  submitData,
  modalHeading,
  options,
}) => {
  const dispatch = useDispatch();
  //   const id = initialUser?.id;
  const formik = useFormik({
    initialValues: initailFormValues,
    validationSchema: formValidationSchema,
  });

  const [value, onChange] = useState(new Date());

  useEffect(() => {
    Object.keys(initailFormValues).map((input) => {
      formik.setFieldValue(
        input,
        initailFormValues[input]?.[0] === "dropdown"
          ? initailFormValues[input]?.[1]
          : initailFormValues[input]
      );
    });
  }, [initailFormValues]);

  return (
    <div className="max-w-md mx-auto p-6 ">
      <h2 className="text-2xl font-bold mb-6 text-gray-200 text-center">
        {modalHeading}
      </h2>
      <form onSubmit={formik.handleSubmit} className="space-y-6">
        <div>
          {Object.keys(initailFormValues).map((input) => {
            return initailFormValues[input]?.[0] === "dropdown" ? (
              <DropdownContainer
                key={input}
                options={options?.map((option) => ({
                  value: option.id,
                  label: option?.name,
                }))}
                onChange={(selectedOption) =>
                  formik.setFieldValue(input, selectedOption.value)
                }
                label={capitalizeFirstLetter(input)}
                value={formik.values[input]}
                name="customer"
                className="w-40 flex-1 bg-gray-800 text-gray-200 border-gray-700 mt-2 w-full focus:border-blue-500 focus:ring-blue-500 mb-5"
              />
            ) : (
              <InputContainer
                key={input} // Ensure unique keys for React mapping
                label={capitalizeFirstLetter(input).replace("_", " ")}
                name={input} // Set name dynamically
                value={formik.values[input]} // Use dynamic input key
                inputContainerClass="mb-5"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder={`Enter ${capitalizeFirstLetter(input).replace(
                  "_",
                  " "
                )}`} // Dynamic placeholder
                error={formik.touched[input] && formik.errors[input]} // Dynamic error handling
              />
            );
          })}
        </div>
        <button
          onClick={() => {
            submitData(formik.values);
          }}
          className={` ${
            !(formik.dirty && formik.isValid)
              ? "opacity-50 pointer-events-none"
              : ""
          } w-full bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 flex items-center justify-center space-x-2 font-medium focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-[#1e2430]`}
        >
          <span>Submit</span>
        </button>
      </form>
    </div>
  );
};

export default AddUpdateModal;
