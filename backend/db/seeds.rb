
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

departments = [
  "Engineering",
  "Human Resources",
  "Finance",
  "Sales",
  "Marketing",
  "Operations",
  "Product",
  "Customer Support"
]

departments.each do |name|
  Department.find_or_create_by!(name: name)
end

puts "Countries: #{Country.count}"
puts "Departments: #{Department.count}"
