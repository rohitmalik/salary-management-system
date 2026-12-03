require "rails_helper"

RSpec.describe "Employees API", type: :request do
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

  let(:valid_attributes) do
    {
      employee_code: "EMP001",
      full_name: "Rahul Sharma",
      email: "rahul@example.com",
      job_title: "Software Engineer",
      country_id: country.id,
      department_id: department.id,
      salary: 100000,
      joining_date: "2024-01-01",
      employment_status: "active"
    }
  end

  def create_employee(attributes = {})
    Employee.create!(
      {
        employee_code: "EMP001",
        full_name: "Rahul Sharma",
        email: "rahul@example.com",
        job_title: "Software Engineer",
        country: country,
        department: department,
        salary: 100000,
        joining_date: Date.new(2024, 1, 1),
        employment_status: "active"
      }.merge(attributes)
    )
  end

  describe "GET /api/v1/employees" do
    it "returns employees and pagination metadata" do
      create_employee

      get "/api/v1/employees", params: { page: 1, per_page: 10 }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["data"].length).to eq(1)
      expect(response.parsed_body.dig("meta", "total_count")).to eq(1)
    end

    it "searches employees by name" do
      create_employee

      get "/api/v1/employees", params: { search: "Rahul" }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["data"].first["full_name"])
        .to eq("Rahul Sharma")
    end
  end

  describe "POST /api/v1/employees" do
    it "creates an employee" do
      expect {
        post "/api/v1/employees",
             params: { employee: valid_attributes }
      }.to change(Employee, :count).by(1)

      expect(response).to have_http_status(:created)
    end

    it "rejects invalid employee data" do
      invalid_attributes = valid_attributes.merge(email: "")

      expect {
        post "/api/v1/employees",
             params: { employee: invalid_attributes }
      }.not_to change(Employee, :count)

      expect(response).to have_http_status(:unprocessable_content)
    end
  end

  describe "GET /api/v1/employees/:id" do
    it "returns an employee" do
      employee = create_employee

      get "/api/v1/employees/#{employee.id}"

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["employee_code"]).to eq("EMP001")
    end
  end

  describe "PATCH /api/v1/employees/:id" do
    it "updates employee salary" do
      employee = create_employee

      patch "/api/v1/employees/#{employee.id}",
            params: { employee: { salary: 125000 } }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["salary"]).to eq("125000.0")
    end
  end

  describe "DELETE /api/v1/employees/:id" do
    it "deletes an employee" do
      employee = create_employee

      expect {
        delete "/api/v1/employees/#{employee.id}"
      }.to change(Employee, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end
  end
end
