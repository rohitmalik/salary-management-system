
module Api
  module V1
    class AnalyticsController < ApplicationController
      # GET /api/v1/analytics/countries/:country_id
      def country_statistics
        country = Country.find(params[:country_id])

        statistics = Employee
          .where(country_id: country.id)
          .pick(
            Arel.sql(
              "COUNT(*), MIN(salary), MAX(salary), AVG(salary)"
            )
          )

        count, minimum, maximum, average = statistics

        render json: {
          country: {
            id: country.id,
            name: country.name,
            currency_code: country.currency_code
          },
          employee_count: count,
          salary: {
            minimum: minimum,
            maximum: maximum,
            average: average&.round(2)
          }
        }
      end

      # GET /api/v1/analytics/job_titles?country_id=1
      def job_title_statistics
        return render json: {
          error: "country_id is required"
        }, status: :unprocessable_content if params[:country_id].blank?

        country = Country.find(params[:country_id])

        statistics = Employee
          .where(country_id: country.id)
          .group(:job_title)
          .order(:job_title)
          .pluck(
            :job_title,
            Arel.sql("COUNT(*), AVG(salary), MIN(salary), MAX(salary)")
          )

        render json: {
          country: country.name,
          currency_code: country.currency_code,
          data: statistics.map do |title, count, average, minimum, maximum|
            {
              job_title: title,
              employee_count: count,
              average_salary: average&.round(2),
              minimum_salary: minimum,
              maximum_salary: maximum
            }
          end
        }
      end

      # GET /api/v1/analytics/overview
      def overview
        country_statistics = Employee
          .joins(:country)
          .group("countries.id", "countries.name", "countries.currency_code")
          .order("countries.name")
          .pluck(
            "countries.id",
            "countries.name",
            "countries.currency_code",
            Arel.sql("COUNT(*), AVG(employees.salary)")
          )

        render json: {
          total_employees: Employee.count,
          total_countries: Country.joins(:employees).distinct.count,
          total_departments: Department.joins(:employees).distinct.count,
          countries: country_statistics.map do |id, name, currency, count, average|
            {
              country_id: id,
              country: name,
              currency_code: currency,
              employee_count: count,
              average_salary: average&.round(2)
            }
          end
        }
      end
    end
  end
end
