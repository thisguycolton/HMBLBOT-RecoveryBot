# A section's view: the one-app router's root when the section is turned on (SpaPage), or the
# section's own entrypoint markup (the block) when it isn't
module SpaHelper
  def spa_root_or(section, &legacy)
    respond_to?(:spa_section?) && spa_section?(section) ? render("spa/root") : capture(&legacy)
  end
end
