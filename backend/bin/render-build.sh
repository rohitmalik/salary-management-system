#!/usr/bin/env bash

set -o errexit

export RAILS_ENV=production

bundle install

bin/rails db:migrate
bin/rails db:seed
