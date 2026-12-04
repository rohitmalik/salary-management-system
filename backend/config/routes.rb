Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      resources :employees

      get "countries", to: "master_data#countries"
      get "departments", to: "master_data#departments"

      get "analytics/overview", to: "analytics#overview"
      get "analytics/countries/:country_id",
          to: "analytics#country_statistics"
      get "analytics/job_titles",
          to: "analytics#job_title_statistics"
    end
  end
end
