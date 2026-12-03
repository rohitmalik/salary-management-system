require "rails_helper"

RSpec.describe Country, type: :model do
  subject(:country) do
    described_class.new(
      name: "India",
      iso_code: "in",
      currency_code: "inr"
    )
  end

  it "is valid with valid attributes" do
    expect(country).to be_valid
  end

  it "requires a name" do
    country.name = nil
    expect(country).not_to be_valid
  end

  it "requires an ISO code" do
    country.iso_code = nil
    expect(country).not_to be_valid
  end

  it "requires a currency code" do
    country.currency_code = nil
    expect(country).not_to be_valid
  end

  it "normalizes codes to uppercase" do
    country.valid?

    expect(country.iso_code).to eq("IN")
    expect(country.currency_code).to eq("INR")
  end

  it "does not allow duplicate ISO codes" do
    country.save!

    duplicate = described_class.new(
      name: "India Duplicate",
      iso_code: "IN",
      currency_code: "INR"
    )

    expect(duplicate).not_to be_valid
  end
end
