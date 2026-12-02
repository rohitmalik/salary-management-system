FactoryBot.define do
  factory :employee do
    employee_code { "MyString" }
    full_name { "MyString" }
    email { "MyString" }
    job_title { "MyString" }
    country { nil }
    department { nil }
    salary { "9.99" }
    joining_date { "2026-12-02" }
    employment_status { "MyString" }
  end
end
