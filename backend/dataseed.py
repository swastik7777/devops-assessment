import argparse
import pandas as pd
import re
from app.extensions import db
from app import app
from app.models.questionnaire import Module, Questionnaire
from app.models.tenant import Tenant
from app.models.user import User
from sqlalchemy import text
from werkzeug.security import generate_password_hash
from app.utils.helper import generate_random_password 

TENANTS = [
    {"name": "Opcito", "domain": "opcito.com"},
    {"name": "Tenant B", "domain": "tenant-b.com"},
    {"name": "Tenant C", "domain": "tenant-c.com"}
]

def create_admin_user(email):
    """Create a default admin user if none exists"""
    # Check if admin user already exists
    # admin_exists = User.query.filter_by(role="ADMIN", is_deleted=False, is_active=True).first()
    
    # if admin_exists:
    #     print("✅ Admin user already exists, skipping creation.")
    #     return
    
    # Create default admin user
    password = generate_random_password()
    hashed_password = generate_password_hash(password)
    
    admin_user = User(
        first_name="Admin",
        last_name="User", 
        email=email,
        password=hashed_password,
        role="ADMIN",
        is_active=True,
        is_deleted=False
    )
    
    db.session.add(admin_user)
    db.session.commit()
    
    print("✅ Admin user created successfully!")
    print(f"📧 Email: {email}")
    print(f"🔑 Password: {password}")
    print("⚠️  Please change the password after first login!")

def seed_tenants():
    """Insert or update sample tenants into the database."""
    for tenant in TENANTS:
        existing_tenant = Tenant.query.filter_by(name=tenant["name"]).first()
        if existing_tenant:
            # ✅ Update existing tenant if name matches
            existing_tenant.domain = tenant["domain"]
        else:
            # ✅ Insert new tenant if not found
            new_tenant = Tenant(name=tenant["name"], domain=tenant["domain"])
            db.session.add(new_tenant)

    db.session.commit()
    print("✅ Tenant data seeded or updated successfully!")

def truncate_questionnaire():
    """Truncate the questionnaire table before re-populating"""
    db.session.execute(text("DELETE FROM questionnaire"))
    db.session.commit()
    print("🗑️  Questionnaire table truncated!")

def truncate_tenants():
    """Truncate the questionnaire table before re-populating"""
    db.session.execute(text("DELETE FROM tenant"))
    db.session.commit()
    print("🗑️  Tenant table truncated!")

def seed_data_from_excel(file_path, repopulate=False, sheet_name=None):
    """Seed data from an Excel file into the database."""
    
    if repopulate:
        truncate_questionnaire()  # Truncate before inserting new data
        # truncate_tenants()

    # Read Excel file with optional sheet name
    if sheet_name:
        try:
            df = pd.read_excel(file_path, sheet_name=sheet_name)
            print(f"✅ Successfully loaded sheet: {sheet_name}")
        except ValueError as e:
            print(f"❌ Sheet '{sheet_name}' not found. Available sheets:")
            xl_file = pd.ExcelFile(file_path)
            print(f"Available sheets: {xl_file.sheet_names}")
            raise e
    else:
        df = pd.read_excel(file_path)
        print("✅ Loaded default sheet")

    # Check available columns
    available_columns = df.columns.tolist()
    print(f"Available columns: {available_columns}")
    
    # Determine which columns to use
    has_module = 'Module' in available_columns
    has_question = 'Question' in available_columns
    has_submodule = 'Submodule' in available_columns
    has_field_type = 'Field Type' in available_columns
    has_field_values = 'Options' in available_columns
    has_sequence = 'Sequence' in available_columns
    
    if not has_module:
        raise ValueError("Required column 'Module' not found in Excel file")
    if not has_field_type:
        raise ValueError("Required column 'Field Type' not found in Excel file")
    if not has_question and not has_submodule:
        raise ValueError("Neither 'Question' nor 'Submodule' column found in Excel file")

    current_module = None
    module_question_counts = {}  # Track sequence numbers for each module

    with app.app_context():

        for _, row in df.iterrows():
            module_name = row['Module']
            
            # Skip empty rows - check if essential fields are empty
            # if pd.isna(module_name) or pd.isna(row['Field Type']):
            #     continue
                
            # Use Question column if available, otherwise use Submodule
            if has_question and pd.notna(row['Question']):
                question_text = row['Question']
            elif has_submodule and pd.notna(row['Submodule']):
                question_text = row['Submodule']
            else:
                question_text = None
                
            field_type = row['Field Type']
            if pd.isna(field_type):
                field_type = "Text"
            
            # Handle field options
            if pd.notna(field_type) and str(field_type).strip() != "Text":
                if has_field_values and pd.notna(row['Options']):
                    options = str(row['Options']).strip().replace(" ", "").replace("\t", "")
                    field_options = re.split(r'[,\n]+', options)
                else:
                    field_options = ""
            elif field_type == "Text":
                field_options = ""
            
            # Handle sequence
            if has_sequence:
                sequence = row.get('Sequence')
            else:
                sequence = None

            if pd.notna(module_name):  # New module detected
                module = Module.query.filter_by(name=module_name).first()
                if not module:
                    module = Module(name=module_name)
                    db.session.add(module)
                    db.session.commit()
                current_module = module

                # Initialize sequence counter for this module if not already present
                if module.id not in module_question_counts:
                    module_question_counts[module.id] = 1

            if pd.notna(question_text):  # Add questions to the current module
                if pd.isna(sequence):  # If sequence is missing, auto-assign
                    sequence = module_question_counts[current_module.id]
                    module_question_counts[current_module.id] += 1  # Increment for next question

                question = Questionnaire(
                    question=question_text,
                    field_type=field_type,
                    module_id=current_module.id,
                    sequence=int(sequence),
                    options=field_options if field_options else None  # Set None if empty
                )
                db.session.add(question)

        db.session.commit()
    print("✅ Data successfully seeded from Excel.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Seed database from an Excel file")
    parser.add_argument("--file_path", type=str, help="Path to the Excel file")
    parser.add_argument("--sheet_name", type=str, help="Sheet name to read from (optional)")
    parser.add_argument("--repopulate", action="store_true", help="Truncate questionnaire table before inserting new data")
    parser.add_argument("--alter_admin", type=str, help="Alterations to be made to admin")
    parser.add_argument("--admin", type=str, help="Create admin user")

    args = parser.parse_args()

    with app.app_context():
        if args.admin:
            create_admin_user(args.admin)
        if args.file_path:
            seed_data_from_excel(args.file_path, args.repopulate, args.sheet_name)
        if args.alter_admin:
            user = User.query.filter_by(email=args.alter_admin).first()
            user.role = 'ADMIN'
            db.session.commit()
        seed_tenants()
