class GameController < ApplicationController
  layout "reader"
  def game
  end

  # /q/:code: someone watching the Guide's screen share joins the party from their phone
  def join
    @code = params[:code].to_s.upcase.gsub(/[^A-Z0-9]/, "").first(8)
  end

  # Zoomed-out map of a generated quest world, for tuning generation
  def world
  end
end
