class Country < ApplicationRecord
  has_many :employees, dependent: :restrict_with_error

  validates :name, presence: true
  validates :iso_code, presence: true, uniqueness: true
  validates :currency_code, presence: true

  before_validation do
    self.iso_code = iso_code.to_s.strip.upcase
    self.currency_code = currency_code.to_s.strip.upcase
  end
end