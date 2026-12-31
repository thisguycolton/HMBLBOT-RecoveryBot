# The terms of use (/terms), a React page: app/javascript/components/site/TermsPage.jsx
class TermsController < ApplicationController
  include SpaPage
  layout "reader"
  allow_search_engines

  def show
    @page_title = "Terms of use | RecoveryBot"
    @props = {}
  end
end
