require "rails_helper"

RSpec.describe Employee, type: :model do
  let!(:country) do
    Country.create!(
      name: "India",
      iso_code: "IN",
      currency_code: "INR"
    )
  end

  let!(:department) do
    Department.create!(name: "Engineering")
  end

  subject(:employee) do
    described_class.new(
      employee_code: "EMP001",
      full_name: "Rahul Sharma",
      email: "rahul@example.com",
      job_title: "Software Engineer",
      salary: 100000,
      joining_date: Date.new(2024, 1, 1),
      employment_status: "active",
      country: country,
      department: department
    )
  end

  it "is valid with valid attributes" do
    expect(employee).to be_valid
  end

  it "requires employee code" do
    employee.employee_code = nil
    expect(employee).not_to be_valid
  end

  it "requires full name" do
    employee.full_name = nil
    expect(employee).not_to be_valid
  end

  it "requires job title" do
    employee.job_title = nil
    expect(employee).not_to be_valid
  end

  it "requires a valid email" do
    employee.email = "invalid-email"
    expect(employee).not_to be_valid
  end

  it "normalizes email to lowercase" do
    employee.email = "RAHUL@EXAMPLE.COM"
    employee.valid?

    expect(employee.email).to eq("rahul@example.com")
  end

  it "does not allow negative salary" do
    employee.salary = -100
    expect(employee).not_to be_valid
  end

  it "does not allow duplicate employee codes" do
    employee.save!

    duplicate = described_class.new(
      employee.attributes.except("id", "created_at", "updated_at")
    )

    expect(duplicate).not_to be_valid
  end

  it "does not allow duplicate emails" do
    employee.save!

    duplicate = described_class.new(
      employee.attributes.except("id", "created_at", "updated_at")
    )
    duplicate.employee_code = "EMP002"

    expect(duplicate).not_to be_valid
  end

  it "supports the configured employment statuses" do
    expect(described_class.employment_statuses.keys).to contain_exactly(
      "active", "inactive", "on_leave"
    )
  end
end
