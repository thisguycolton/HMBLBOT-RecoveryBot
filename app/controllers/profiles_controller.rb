# The profile page (/users/edit), a React page: app/javascript/entrypoints/profile.jsx
class ProfilesController < ApplicationController
  include SpaPage
  layout "reader"
  before_action :authenticate_user!

  def show
    @page_title = "Your profile | RecoveryBot"
  end
end
