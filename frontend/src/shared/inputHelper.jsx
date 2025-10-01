import React from "react";
import DropdownContainer from "../components/form-fields/DropdownContainer";
import InputContainer from "../components/form-fields/InputContainer";

export const INPUT = ({ question, formik }) => {
  // formik.setFieldValue(question.id, "");

  switch (question.field_type) {
    case "Dropdown":
      return (
        <DropdownContainer
          id={question.id}
          options={question.options.map((option) => ({
            value: option,
            label: option,
          }))}
          value={formik.values[question.id]}
          onChange={(selected) =>
            formik.setFieldValue(question.id, selected.value)
          }
          className="w-4/12"
        />
      );
      break;
    case "Choice":
      return (
        <div className="flex gap-4">
          {question.options.map((option, index) => (
            <label key={index} className="flex items-center gap-2 text-white">
              <input
                type="radio"
                name={question.id}
                value={option}
                checked={formik.values[question.id] === option}
                onChange={(event) =>
                  formik.setFieldValue(question.id, event.target.value)
                }
                className="bg-transparent"
              />
              {option}
            </label>
          ))}
        </div>
      );
      break;

    case "Multiple Choice":
      return (
        <div className="flex flex-wrap gap-4">
          {question.options.map((option, index) => (
            <label key={index} className="flex items-center gap-2 text-white">
              <input
                name={question.id}
                type="checkbox"
                value={option}
                className="bg-transparent rounded"
                checked={formik.values[question.id]?.includes(option)}
                onChange={(event) => {
                  const checked = event.target.checked;
                  const value = event.target.value;
                  const currentValues = formik.values[question.id] || [];
                  if (checked) {
                    formik.setFieldValue(question.id, [
                      ...currentValues,
                      value,
                    ]);
                  } else {
                    formik.setFieldValue(
                      question.id,
                      currentValues.filter((v) => v !== value)
                    );
                  }
                }}
              />
              {option}
            </label>
          ))}
        </div>
      );
      break;

    case "Text":
      return (
        <InputContainer
          type="text"
          placeholder="Enter your answer"
          value={formik.value}
          onChange={(event) =>
            formik.setFieldValue(question.id, event.target.value)
          }
          className="border p-2 rounded text-white !w-4/12"
        />
      );
      break;

    default:
      return null;
  }
};
