# Site admins try the one-app router (SpaPage) in production before it's turned on for
# everyone: /spa/try turns every built section on for this browser (the hb-spa cookie), and
# /spa/try?off=1 turns it back off. Nobody else can set it.
class SpaTriesController < ApplicationController
  before_action :authenticate_user!

  def show
    return redirect_to(root_path, alert: "That's for site admins.") unless current_user.suite_admin?

    if params[:off].present?
      cookies.delete(SpaPage::TRY_COOKIE)
      redirect_to "/people", notice: "The one-app router is off for this browser."
    else
      cookies[SpaPage::TRY_COOKIE] = { value: "all", expires: 1.year, httponly: true, same_site: :lax }
      redirect_to "/people", notice: "The one-app router is on for this browser: #{SpaPage::BUILT.to_sentence}. Turn it off at /spa/try?off=1."
    end
  end
end
