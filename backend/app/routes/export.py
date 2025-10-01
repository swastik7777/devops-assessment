from flask import Blueprint, jsonify, request, send_file
from io import BytesIO
import pandas as pd
from app.models.project import Project
from app.models.questionnaire import UserAnswer, Questionnaire, Module
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db

export_bp = Blueprint('export', __name__)

@export_bp.route('/export/answers', methods=['GET'])
@jwt_required()
def export_user_answers():
    """Export user answers as an Excel file, grouped by modules with a summary sheet."""
    project_id = request.args.get("project_id", type=int)
    if not project_id:
        return jsonify({"error": "Project ID is required"}), 400

    # Fetch project details
    project = Project.query.get(project_id)
    if not project:
        return jsonify({"error": "Project not found"}), 404

    # Fetch user answers
    user_answers = (
        db.session.query(UserAnswer, Questionnaire, Module)
        .join(Questionnaire, UserAnswer.question_id == Questionnaire.id)
        .join(Module, Questionnaire.module_id == Module.id)
        .filter(UserAnswer.project_id == project_id)
        .all()
    )

    if not user_answers:
        return jsonify({"error": "No answers found for this project."}), 404

    # Organizing data
    module_data = {}
    module_stats = {}  # To track question counts

    for answer, question, module in user_answers:
        module_name = module.name
        if module_name not in module_data:
            module_data[module_name] = []
            module_stats[module_name] = {"total_questions": 0, "answered": 0}

        module_stats[module_name]["total_questions"] += 1
        if answer.users_answer:  # If answered, increment count
            module_stats[module_name]["answered"] += 1

        module_data[module_name].append({
            "Question No": question.sequence or len(module_data[module_name]) + 1,
            "Question": question.question,
            "Answer": answer.users_answer if answer.users_answer else "Not Answered"
        })

    # Create an Excel file
    output = BytesIO()
    with pd.ExcelWriter(output, engine="xlsxwriter") as writer:
        # **📌 First Sheet: Summary**
        summary_data = []
        for module_name, stats in module_stats.items():
            completion_rate = (stats["answered"] / stats["total_questions"]) * 100 if stats["total_questions"] > 0 else 0
            summary_data.append([module_name, stats["total_questions"], stats["answered"], f"{completion_rate:.2f}%"])

        summary_df = pd.DataFrame(summary_data, columns=["Module", "Total Questions", "Answered", "Completion Rate"])
        summary_df.loc[-1] = ["Project Name", project.name, "", ""]  # Insert Project Name at top
        summary_df.index = summary_df.index + 1
        summary_df.sort_index(inplace=True)
        summary_df.to_excel(writer, sheet_name="Summary", index=False)

        # **📌 Create Sheets for Each Module**
        for module_name, questions in module_data.items():
            module_df = pd.DataFrame(questions)
            module_df.to_excel(writer, sheet_name=module_name[:31], index=False)  # Excel sheet names max 31 chars

        writer.close()

    output.seek(0)

    return send_file(output, download_name=f"user_answers_project_{project_id}.xlsx", as_attachment=True, mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    """Export user answers to an Excel file with separate sheets for each module"""
    user_id = get_jwt_identity()
    project_id = request.args.get("project_id", type=int)

    if not project_id:
        return jsonify({"error": "Project ID is required"}), 400

    # Check if project exists
    project = Project.query.get(project_id)
    if not project:
        return jsonify({"error": "Project not found."}), 404

    # Fetch user answers for the given project
    query = UserAnswer.query.join(Questionnaire).join(Module).filter(
        UserAnswer.user_id == user_id,
        UserAnswer.project_id == project_id
    )
    user_answers = query.all()

    if not user_answers:
        return jsonify({"error": "No answers found for this project."}), 404

    # Organize data by module
    module_data = {}
    for answer in user_answers:
        module_name = answer.question.module_ref.name  # Get module name
        if module_name not in module_data:
            module_data[module_name] = []

        module_data[module_name].append({
            "Question No": answer.question.sequence if answer.question.sequence else "-",
            "Question": answer.question.question,
            "Answer": answer.users_answer if answer.users_answer else "",
        })

    # Create an in-memory Excel file
    output = BytesIO()
    with pd.ExcelWriter(output, engine="openpyxl") as writer:
        for module_name, questions in module_data.items():
            df = pd.DataFrame(questions)

            # Write data to a sheet
            df.to_excel(writer, index=False, sheet_name=module_name, startrow=1)

            # Get the workbook and sheet
            workbook = writer.book
            sheet = writer.sheets[module_name]
            # Add module title at the top row
            sheet.cell(row=1, column=1, value=module_name).font = workbook.active['A1'].font.copy(bold=True)

    output.seek(0)

    return send_file(output, download_name=f"user_answers_project_{project_id}.xlsx", as_attachment=True, mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")