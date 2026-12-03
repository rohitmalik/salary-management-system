
require "benchmark"

BATCH_SIZE = 1_000
TOTAL_EMPLOYEES = 10_000

# ------------------------------------------------
# 1. Master data
# ------------------------------------------------

countries = [
  { name: "India", iso_code: "IN", currency_code: "INR" },
  { name: "United States", iso_code: "US", currency_code: "USD" },
  { name: "United Kingdom", iso_code: "GB", currency_code: "GBP" },
  { name: "Canada", iso_code: "CA", currency_code: "CAD" },
  { name: "Australia", iso_code: "AU", currency_code: "AUD" },
  { name: "Germany", iso_code: "DE", currency_code: "EUR" },
  { name: "Singapore", iso_code: "SG", currency_code: "SGD" },
  { name: "United Arab Emirates", iso_code: "AE", currency_code: "AED" }
]

countries.each do |attributes|
  Country.find_or_create_by!(iso_code: attributes[:iso_code]) do |country|
    country.assign_attributes(attributes)
  end
end

department_names = %w[
  Engineering
  Human\ Resources
  Finance
  Sales
  Marketing
  Operations
  Product
  Customer\ Support
]

department_names.each do |name|
  Department.find_or_create_by!(name: name)
end

country_ids = Country.order(:id).pluck(:id)
department_ids = Department.order(:id).pluck(:id)

# ------------------------------------------------
# 2. Read names from source files
# ------------------------------------------------

first_names = File.readlines(
  Rails.root.join("db/seeds/first_names.txt"),
  chomp: true
).map(&:strip).reject(&:blank?)

last_names = File.readlines(
  Rails.root.join("db/seeds/last_names.txt"),
  chomp: true
).map(&:strip).reject(&:blank?)

raise "First names file is empty" if first_names.empty?
raise "Last names file is empty" if last_names.empty?

job_titles = [
  "Software Engineer",
  "Senior Software Engineer",
  "Engineering Manager",
  "HR Manager",
  "Product Manager",
  "Data Analyst",
  "QA Engineer",
  "Business Analyst",
  "DevOps Engineer",
  "Sales Executive"
]

# ------------------------------------------------
# 3. Generate deterministic employee records
# ------------------------------------------------

def employee_record(index, first_names, last_names,
                    country_ids, department_ids, job_titles)

  first_name = first_names[index % first_names.length]
  last_name = last_names[(index / first_names.length) % last_names.length]

  {
    employee_code: format("SEED%06d", index + 1),
    full_name: "#{first_name} #{last_name}",
    email: "employee#{index + 1}@salary-demo.example.com",
    job_title: job_titles[index % job_titles.length],
    country_id: country_ids[index % country_ids.length],
    department_id: department_ids[index % department_ids.length],
    salary: 50_000 + ((index * 1_337) % 200_000),
    joining_date: Date.new(2020, 1, 1) + (index % 2_190),
    employment_status: "active",
    created_at: Time.current,
    updated_at: Time.current
  }
end

# ------------------------------------------------
# 4. Bulk insert in batches
# ------------------------------------------------

inserted_count = 0

duration = Benchmark.realtime do
  Employee.transaction do
    (0...TOTAL_EMPLOYEES).step(BATCH_SIZE) do |offset|
      batch_end = [offset + BATCH_SIZE, TOTAL_EMPLOYEES].min

      records = (offset...batch_end).map do |index|
        employee_record(
          index,
          first_names,
          last_names,
          country_ids,
          department_ids,
          job_titles
        )
      end

      result = Employee.insert_all(
        records,
        unique_by: :index_employees_on_employee_code
      )

      inserted_count += result.rows.length
    end
  end
end

puts "===================================="
puts "Salary Management Seed Report"
puts "===================================="
puts "Requested employees: #{TOTAL_EMPLOYEES}"
puts "New employees inserted: #{inserted_count}"
puts "Existing seeded records skipped: #{TOTAL_EMPLOYEES - inserted_count}"
puts "Total employees in database: #{Employee.count}"
puts "Execution time: #{duration.round(2)} seconds"
puts "===================================="

