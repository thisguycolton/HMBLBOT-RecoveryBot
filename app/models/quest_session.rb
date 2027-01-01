class QuestSession < ApplicationRecord
  moderates_language :name
  belongs_to :quest_player
  belongs_to :topic_set, optional: true
  has_one :quest_inventory, dependent: :destroy
  has_many :quest_log_entries, dependent: :destroy
  has_many :quest_stories, dependent: :destroy
  has_many :quest_party_members, dependent: :delete_all

  validates :join_code, presence: true, uniqueness: true
  validates :status, inclusion: { in: %w[active completed] }

  after_create :initialize_inventory

  PARTY_MAX = 40 # people who can join one journey
  GUIDE_AWAY = 30.seconds # the Guide's game stopped asking: joiners are told to wait

  # The Guide's side of party play (the party jsonb): joining open or closed, the fork on screen
  # ({ id, words }), whether name tags show, and when the Guide's game last asked
  def party_open? = party["open"] != false
  def guide_here?(now = Time.current) = party["seen_at"].present? && Time.zone.parse(party["seen_at"]) > now - GUIDE_AWAY
  def current_fork = party["fork"].is_a?(Hash) ? party["fork"] : nil

  # Taps at the fork on screen, counted per road (never who tapped what)
  def vote_counts
    fork = current_fork
    return {} unless fork

    quest_party_members.here.where("vote LIKE ?", "#{QuestPartyMember.sanitize_sql_like(fork["id"].to_s)}:%").pluck(:vote)
      .each_with_object(Hash.new(0)) { |v, counts| counts[v.split(":", 2).last] += 1 }
  end

  # Gone a day, or the journey's over: nobody's nickname or look is kept
  def prune_party!
    scope = quest_party_members
    scope = scope.where("last_seen_at < ?", QuestPartyMember::KEEP.ago) if status == "active"
    scope.delete_all
  end

  def initialize_inventory
    self.game_state ||= {
      inventory: {
        items: {},
        slots: Array.new(9, nil)
      }
    }
    self.save
  end
end
