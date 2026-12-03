allowed_origins = ENV.fetch(
  "CORS_ORIGINS",
  "http://localhost:3000"
).split(",").map(&:strip)

Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins(*allowed_origins)

    resource "/api/*",
      headers: :any,
      methods: %i[get post put patch delete options head]
  end
end
