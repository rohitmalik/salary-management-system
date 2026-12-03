
require "rails_helper"

RSpec.describe "Analytics API", type: :request do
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

  before do
    [
      ["EMP001", "Rahul", "rahul@test.com", "Developer", 100000],
      ["EMP002", "Amit", "amit@test.com", "Developer", 120000],
      ["EMP003", "Priya", "priya@test.com", "HR Manager", 80000]
    ].each do |code, name, email, title, salary|
      Employee.create!(
        employee_code: code,
        full_name: name,
        email: email,
        job_title: title,
        salary: salary,
        joining_date: Date.new(2024, 1, 1),
        employment_status: "active",
        country: country,
        department: department
      )
    end
  end

  describe "GET /api/v1/analytics/countries/:country_id" do
    it "returns salary statistics for a country" do
      get "/api/v1/analytics/countries/#{country.id}"

      expect(response).to have_http_status(:ok)

      result = response.parsed_body

      expect(result["employee_count"]).to eq(3)
      expect(result.dig("salary", "minimum")).to eq("80000.0")
      expect(result.dig("salary", "maximum")).to eq("120000.0")
      expect(result.dig("salary", "average")).to eq("100000.0")
    end
  end

  describe "GET /api/v1/analytics/job_titles" do
    it "returns average salary grouped by job title" do
      get "/api/v1/analytics/job_titles",
          params: { country_id: country.id }

      expect(response).to have_http_status(:ok)

      developer = response.parsed_body["data"].find do |item|
        item["job_title"] == "Developer"
      end

      expect(developer["employee_count"]).to eq(2)
      expect(developer["average_salary"]).to eq("110000.0")
    end

    it "requires a country_id" do
      get "/api/v1/analytics/job_titles"

      expect(response).to have_http_status(:unprocessable_content)
    end
  end

  describe "GET /api/v1/analytics/overview" do
    it "returns organization statistics" do
      get "/api/v1/analytics/overview"

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["total_employees"]).to eq(3)
    end
  end
end
