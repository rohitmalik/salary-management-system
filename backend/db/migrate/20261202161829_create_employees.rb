class CreateEmployees < ActiveRecord::Migration[8.0]
  def change
    create_table :employees do |t|
      t.string :employee_code, null: false
      t.string :full_name, null: false
      t.string :email, null: false
      t.string :job_title, null: false

      t.references :country, null: false, foreign_key: true
      t.references :department, null: false, foreign_key: true

      t.decimal :salary, precision: 15, scale: 2, null: false
      t.date :joining_date, null: false

      t.string :employment_status, null: false, default: "active"

      t.timestamps
    end

    # Unique indexes
    add_index :employees, :employee_code, unique: true
    add_index :employees, :email, unique: true

    # Query optimization indexes
    add_index :employees, [:country_id, :job_title]
    add_index :employees, [:country_id, :employment_status]

    # Database constraints
    add_check_constraint :employees,
                         "salary >= 0",
                         name: "employees_salary_non_negative"

    add_check_constraint :employees,
                         "employment_status IN ('active', 'inactive', 'on_leave')",
                         name: "employees_valid_status"
  end
end
