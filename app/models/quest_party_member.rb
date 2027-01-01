# Someone watching the Guide's screen share who joined the ACID QUEST journey from their own phone
# (/q/:code): a nickname and a pixel character (look), their tap at the current fork (vote, as
# "<fork id>:<road>"), and when they were last there. No account: the browser holds the token.
# Rows go when the journey ends, or a day after the last visit (QuestSession#prune_party!).
class QuestPartyMember < ApplicationRecord
  moderates_language :nickname

  # How many choices each part of a look has (app/javascript/quest/look.js keeps the same lists)
  LOOK_PARTS = { "s" => 6, "h" => 9, "y" => 28, "o" => 10, "a" => 12, "e" => 8,
                 "w" => 15, "x" => 10, "l" => 6, "i" => 6, "t" => 25, "u" => 10 }.freeze
  NICKNAME_MAX = 12
  AWAY = 2.minutes # a phone quiet this long drops out of the line on the map
  KEEP = 1.day
  SEEN_WRITE_EVERY = 20.seconds

  belongs_to :quest_session

  validates :nickname, presence: true, length: { maximum: NICKNAME_MAX }
  validates :token, presence: true, uniqueness: true

  before_validation { self.nickname = nickname.to_s.squish.first(NICKNAME_MAX) }

  scope :here, -> { where(removed_at: nil).where("last_seen_at > ?", AWAY.ago) }

  # A look as the game draws it: whole numbers in range, anything else dropped
  def self.tidy_look(raw)
    raw = raw.to_unsafe_h if raw.respond_to?(:to_unsafe_h)
    raw = {} unless raw.is_a?(Hash)
    LOOK_PARTS.to_h { |part, count| [part, raw[part].to_i.clamp(0, count - 1)] }
  end

  def seen!(now = Time.current)
    update_column(:last_seen_at, now) if last_seen_at < now - SEEN_WRITE_EVERY
  end

  # Their tap at this fork (the road's place), if they tapped one
  def vote_at(fork_id)
    id, road = vote.to_s.split(":", 2)
    road.to_i if fork_id.present? && id == fork_id.to_s && road
  end

  def as_party_json
    { id: id, nickname: nickname, look: look, joined_at: created_at.iso8601 }
  end
end
