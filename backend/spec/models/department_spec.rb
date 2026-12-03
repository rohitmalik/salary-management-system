require "rails_helper"

RSpec.describe Department, type: :model do
  subject(:department) do
    described_class.new(name: "Engineering")
  end

  it "is valid with a name" do
    expect(department).to be_valid
  end

  it "requires a name" do
    department.name = nil
    expect(department).not_to be_valid
  end

  it "does not allow duplicate names" do
    department.save!

    duplicate = described_class.new(name: "Engineering")

    expect(duplicate).not_to be_valid
  end

  it "has an employees association" do
    expect(described_class.reflect_on_association(:employees)).not_to be_nil
  end
end
