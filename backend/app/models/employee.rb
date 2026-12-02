class Employee < ApplicationRecord
  belongs_to :country
  belongs_to :department

  enum :employment_status, {
    active: "active",
    inactive: "inactive",
    on_leave: "on_leave"
  }

  before_validation :normalize_attributes

  validates :employee_code, presence: true, uniqueness: true
  validates :full_name, presence: true
  validates :email,
            presence: true,
            uniqueness: { case_sensitive: false },
            format: { with: URI::MailTo::EMAIL_REGEXP }

  validates :job_title, presence: true
  validates :salary, numericality: { greater_than_or_equal_to: 0 }
  validates :joining_date, presence: true

  private

  def normalize_attributes
    self.employee_code = employee_code.to_s.strip.upcase
    self.email = email.to_s.strip.downcase
    self.full_name = full_name.to_s.strip
    self.job_title = job_title.to_s.strip
  end
end