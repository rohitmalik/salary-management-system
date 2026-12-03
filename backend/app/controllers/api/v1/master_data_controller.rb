
module Api
  module V1
    class MasterDataController < ApplicationController
      def countries
        render json: Country.order(:name).select(
          :id, :name, :iso_code, :currency_code
        )
      end

      def departments
        render json: Department.order(:name).select(:id, :name)
      end
    end
  end
end
