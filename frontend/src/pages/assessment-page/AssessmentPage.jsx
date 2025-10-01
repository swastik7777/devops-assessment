import React, { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getAllModules,
  addModuleAnswers,
  getProjectModules,
  exportAnswers,
} from "../../app/slices/assessmentSlice";
import { INPUT } from "../../shared/inputHelper";
import { useFormik } from "formik";
import SubmitButton from "../../components/form-fields/SubmitButton";
import { useLocation } from "react-router-dom";
import { isApiSuccessful } from "../../utils/apiUtils";
import Alert from "../../utils/Alert";
import { DEFAULT_MESSAGES, ALERT_ICONS } from "../../shared/constants";

export const AssessmentPage = () => {
  const moduleData = useSelector((state) => state.assessment.modules);
  const answersList = useSelector((state) => state.assessment.answersList);
  const dispatch = useDispatch();
  const [selectedModule, setSelectedModule] = useState("");
  const [assessmentQuestions, setAssessmentQuestions] = useState([]);
  const [formValues, setFormValues] = useState({});
  const location = useLocation();
  const projectId = location.pathname.split("/")[2];

  const MODULE_DATA = [
    { name: "Source Version Control", answered_count: 5, total_questions: 20 },
    {
      name: "Infrastructure as Code (IaC)",
      answered_count: 10,
      total_questions: 16,
    },
    {
      name: "Configuration Management",
      answered_count: 0,
      total_questions: 20,
    },
    { name: "Continuous Integration", answered_count: 0, total_questions: 30 },
    { name: "Continious Deployment", answered_count: 10, total_questions: 12 },
    { name: "Continious Deliver", answered_count: 10, total_questions: 20 },
    { name: "Cloud", answered_count: 1, total_questions: 7 },
    {
      name: "Containerization And Environment",
      answered_count: 10,
      total_questions: 18,
    },
    {
      name: "Security and Compliance",
      answered_count: 10,
      total_questions: 27,
    },
    {
      name: "Monitoring & Observability",
      answered_count: 10,
      total_questions: 15,
    },
    { name: "Incident Management", answered_count: 0, total_questions: 13 },
    { name: "Log management", answered_count: 0, total_questions: 11 },
    {
      name: "Performance & Cost Optimization",
      answered_count: 10,
      total_questions: 18,
    },
    {
      name: "Reliability & Sustainalibility",
      answered_count: 0,
      total_questions: 16,
    },
    { name: "Big Data", answered_count: 10, total_questions: 11 },
    { name: "Disaster Recovery (DR)", answered_count: 10, total_questions: 19 },
    { name: "AI / ML", answered_count: 0, total_questions: 16 },
    {
      name: "CRM Helpdesk - customer support & Service Desk",
      answered_count: 0,
      total_questions: 10,
    },
  ];

  const formik = useFormik({
    initialValues: formValues,
    onSubmit: (values) => {
      let data = {};
      Object.keys(values).forEach((answer) => {
        if (values[answer]) {
          data[answer] = values[answer];
        }
      });
      dispatch(addModuleAnswers({ data: data, id: projectId })).then((res) => {
        if (isApiSuccessful(res)) {
          updateModule(selectedModule);
          dispatch(getAllModules(projectId));
        }
      });
    },
  });
  // Fetch API data
  const getAPICalls = useCallback(async () => {
    try {
      await dispatch(getAllModules(projectId));
    } catch (error) {
      console.error("Error fetching modules:", error);
    }
  }, [dispatch]);

  const updateModules = (module) => {
    setSelectedModule(module);
    setAssessmentQuestions(module.questions);
    module.questions.forEach((assessment) => {
      formik.setFieldValue(assessment.id, assessment.user_answer);
    });
  };

  const updateModule = (module) => {
    dispatch(getProjectModules({ projectId: projectId, moduleId: module.id }));
    formik.resetForm();
  };

  /**
   * Handler to export answers in excel
   */
  const handleExportAnswers = () => {
    dispatch(exportAnswers(projectId)).then((res) => {
      if (isApiSuccessful(res)) {
        const blob = new Blob([res.payload], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `answers.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        Alert(DEFAULT_MESSAGES.MODULE_ANSWERS_EXPORTED, ALERT_ICONS.SUCCESS);
      }
    });
  };

  useEffect(() => {
    getAPICalls();
  }, []);

  useEffect(() => {
    if (moduleData.length > 0 && !selectedModule.id) {
      updateModule(moduleData[0]);
    }
  }, [moduleData]);

  useEffect(() => {
    if (answersList?.length > 0) {
      updateModules(answersList[0]);
    }
  }, [answersList]);

  return (
    <div className="grid grid-cols-12 gap-4 p-4 h-[calc(100vh-7rem)]">
      {/* Sidebar / Modules */}
      <div className="col-span-2 bg-[#222A38] rounded-lg p-4  flex flex-col h-full overflow-auto">
        <div className="text-xl font-semibold text-white mb-6">Modules</div>
        <div className="">
          {moduleData.map((module) => {
            return (
              <div
                key={module.id}
                className={`grid grid-cols-12 gap-2 cursor-pointer ${
                  module.name === selectedModule.name
                    ? "text-green-500"
                    : "text-gray-500 hover:text-gray-200"
                }`}
              >
                <div
                  onClick={() => {
                    updateModule(module);
                  }}
                  className={`text-sm mb-3 col-span-9 `}
                >
                  {module.name}
                </div>
                <div className={`col-span-3 text-sm mb-3`}>
                  ({module.answered_count}/{module.total_questions})
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content / Assessments */}
      <div className="col-span-10 bg-[#222A38] rounded-lg p-4 px-0 flex flex-col h-full">
        <form onSubmit={formik.handleSubmit}>
          <div className="flex justify-between items-center mb-4 pl-4 pr-2">
            <div className="text-xl font-semibold text-white">
              Assessment -{" "}
              <span className="font-medium">{selectedModule.name}</span>
            </div>
            <div>
              <SubmitButton
                type="submit"
                className="px-4 py-2 text-sm mr-2 !w-fit !text-green-500 !bg-[#1A2231]"
                text="Save as draft"
              />
              <SubmitButton
                type="submit"
                className="px-4 text-sm py-2 mr-2 !w-fit !text-green-500 !bg-[#1A2231]"
                text="Submit"
              />
              <SubmitButton
                type="button"
                handleClick={() => {
                  handleExportAnswers();
                }}
                className="px-4 text-sm py-2  !w-fit !text-green-500 !bg-[#1A2231]"
                text="Export"
              />
            </div>
          </div>
          <div className="flex flex-col h-[calc(100vh-14rem)] pl-4">
            <div className="questions-container h-full overflow-auto">
              <ol className="list-disc px-4">
                {assessmentQuestions.map((assessment) => {
                  return (
                    <div key={`assesment-${assessment.id}`}>
                      <li className="text-white my-4">{assessment.question}</li>
                      <INPUT question={assessment} formik={formik} />
                    </div>
                  );
                })}
              </ol>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
